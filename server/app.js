import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, seed, createPool, GATES } from './db.js';
import { provider } from './adapters/restaurantProvider.js';
import { feeFor, fillPrediction, minutesLeft, rankPools, SOLO_FEE } from './rules.js';

const ME = 1;
export const STAGES = ['Pool created', 'Pool filling', 'Order confirmed', 'Restaurant preparing', 'Delivery partner assigned', 'Arriving at hostel gate', 'Ready for pickup', 'Completed'];
const profile = { name: 'Demo Student', college: 'VSB Engineering College, Karur', hostel: 'Boys Hostel (demo)', gate: GATES[0] };

const fail = (status, message) => Object.assign(new Error(message), { status });
const membersOf = (poolId) => db.prepare('SELECT * FROM members WHERE pool_id = ?').all(poolId);

async function view(row) {
  const restaurants = await provider.listRestaurants();
  const members = membersOf(row.id);
  const me = members.find((m) => m.student_id === ME);
  const pool = {
    id: row.id,
    code: `GP-${String(row.id).padStart(3, '0')}`,
    restaurant: restaurants.find((r) => r.id === row.restaurant_id),
    gate: row.gate,
    windowStart: row.window_start,
    windowEnd: new Date(new Date(row.window_start).getTime() + 20 * 60000).toISOString(),
    closesAt: row.closes_at,
    max: row.max_participants,
    joined: members.length,
    paidCount: members.filter((m) => m.paid).length,
    stage: row.stage,
    status: STAGES[row.stage],
    mine: Boolean(me),
  };
  pool.slots = pool.max - pool.joined;
  pool.open = row.stage <= 1 && pool.slots > 0 && minutesLeft(pool) > 0;
  pool.estimatedFee = feeFor(pool.mine ? pool.joined : pool.joined + 1);
  pool.prediction = fillPrediction(pool);
  return pool;
}

const allPools = () => Promise.all(db.prepare('SELECT * FROM pools ORDER BY id').all().map(view));

function findPool(id) {
  const row = db.prepare('SELECT * FROM pools WHERE id = ?').get(Number(id));
  if (!row) throw fail(404, 'Pool not found');
  return row;
}

function myMembership(poolId) {
  const me = db.prepare('SELECT * FROM members WHERE pool_id = ? AND student_id = ?').get(Number(poolId), ME);
  if (!me) throw fail(403, 'Join this pool first');
  return me;
}

function assertAccepting(row) {
  if (row.stage > 1) throw fail(409, 'This pool is already confirmed');
  if (new Date(row.closes_at) <= new Date()) throw fail(409, 'Ordering has closed for this pool');
}

async function detail(id) {
  const row = findPool(id);
  const pool = await view(row);
  const menu = await provider.getMenu(row.restaurant_id);
  const members = membersOf(row.id);
  const combined = {};
  // Only paid orders are combined, and no names are attached to items.
  for (const m of members.filter((x) => x.paid)) {
    for (const line of JSON.parse(m.items)) combined[line.id] = (combined[line.id] || 0) + line.qty;
  }
  const me = members.find((m) => m.student_id === ME);
  let mine = null;
  if (me) {
    const lines = JSON.parse(me.items).map((l) => ({ ...menu.find((i) => i.id === l.id), qty: l.qty }));
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
    const fee = me.paid ? me.fee : pool.estimatedFee;
    mine = { lines, subtotal, fee, total: subtotal + fee, saving: SOLO_FEE - fee, paid: Boolean(me.paid), pickedUp: Boolean(me.picked_up), pickupCode: me.paid ? row.pickup_code : null };
  }
  return { ...pool, menu, mine, combined: Object.entries(combined).map(([itemId, qty]) => ({ name: menu.find((i) => i.id === itemId)?.name, qty })) };
}

export const app = express();
app.use(express.json({ limit: '20kb' }));

const route = (handler) => async (req, res, next) => {
  try {
    res.json(await handler(req));
  } catch (error) {
    next(error);
  }
};

app.get('/api/meta', route(async () => ({ provider: provider.info, gates: GATES, stages: STAGES, soloFee: SOLO_FEE })));
app.get('/api/restaurants', route(() => provider.listRestaurants()));
app.get('/api/restaurants/:id', route(async (req) => {
  const restaurant = (await provider.listRestaurants()).find((r) => r.id === req.params.id);
  if (!restaurant) throw fail(404, 'Restaurant not found');
  return { ...restaurant, menu: await provider.getMenu(restaurant.id) };
}));
app.get('/api/pools', route(allPools));
app.get('/api/pools/:id', route((req) => detail(req.params.id)));

app.post('/api/pools', route(async (req) => {
  const { restaurantId, gate, windowStart, closesAt, max } = req.body || {};
  if (!(await provider.listRestaurants()).some((r) => r.id === restaurantId)) throw fail(400, 'Choose a restaurant');
  if (!GATES.includes(gate)) throw fail(400, 'Choose a hostel gate');
  const start = new Date(windowStart);
  const close = new Date(closesAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(close.getTime())) throw fail(400, 'Choose valid times');
  if (close <= new Date()) throw fail(400, 'Order closing time must be in the future');
  if (close >= start) throw fail(400, 'Ordering must close before the delivery window starts');
  if (!Number.isInteger(max) || max < 2 || max > 10) throw fail(400, 'Participants must be between 2 and 10');
  const id = createPool({ restaurantId, gate, windowStart: start.toISOString(), closesAt: close.toISOString(), max });
  db.prepare('INSERT INTO members (pool_id, student_id) VALUES (?, ?)').run(id, ME);
  return detail(id);
}));

app.post('/api/pools/:id/join', route(async (req) => {
  const row = findPool(req.params.id);
  assertAccepting(row);
  const members = membersOf(row.id);
  if (!members.some((m) => m.student_id === ME)) {
    if (members.length >= row.max_participants) throw fail(409, 'This pool is full');
    db.prepare('INSERT INTO members (pool_id, student_id) VALUES (?, ?)').run(row.id, ME);
  }
  return detail(row.id);
}));

app.put('/api/pools/:id/cart', route(async (req) => {
  const row = findPool(req.params.id);
  assertAccepting(row);
  if (myMembership(row.id).paid) throw fail(409, 'You have already paid for this order');
  const items = req.body?.items;
  const menu = await provider.getMenu(row.restaurant_id);
  const valid = Array.isArray(items)
    && new Set(items.map((i) => i?.id)).size === items.length
    && items.every((i) => menu.some((m) => m.id === i?.id) && Number.isInteger(i.qty) && i.qty >= 1 && i.qty <= 10);
  if (!valid) throw fail(400, 'Cart contains an invalid item or quantity');
  db.prepare('UPDATE members SET items = ? WHERE pool_id = ? AND student_id = ?')
    .run(JSON.stringify(items.map(({ id, qty }) => ({ id, qty }))), row.id, ME);
  return detail(row.id);
}));

// Simulated payment: no card or UPI details are accepted or stored.
app.post('/api/pools/:id/pay', route(async (req) => {
  const row = findPool(req.params.id);
  assertAccepting(row);
  myMembership(row.id);
  const current = await detail(row.id);
  if (current.mine.paid) throw fail(409, 'Already paid');
  if (!current.mine.lines.length) throw fail(400, 'Add food before paying');
  db.prepare('UPDATE members SET paid = 1, subtotal = ?, fee = ? WHERE pool_id = ? AND student_id = ?')
    .run(current.mine.subtotal, current.mine.fee, row.id, ME);
  return detail(row.id);
}));

// Demo control that stands in for restaurant and delivery partner events.
app.post('/api/pools/:id/advance', route(async (req) => {
  const row = findPool(req.params.id);
  if (!myMembership(row.id).paid) throw fail(409, 'Pay for your order first');
  if (row.stage >= 6) throw fail(409, 'Use the pickup code to complete the order');
  if (row.stage <= 1) {
    if (membersOf(row.id).filter((m) => m.paid).length < 2) throw fail(409, 'A pool needs at least 2 paid students');
    db.prepare('DELETE FROM members WHERE pool_id = ? AND paid = 0').run(row.id);
    db.prepare('UPDATE pools SET stage = 2 WHERE id = ?').run(row.id);
  } else {
    db.prepare('UPDATE pools SET stage = stage + 1 WHERE id = ?').run(row.id);
  }
  return detail(row.id);
}));

app.post('/api/pools/:id/pickup', route(async (req) => {
  const row = findPool(req.params.id);
  myMembership(row.id);
  if (row.stage !== 6) throw fail(409, 'The order is not ready for pickup');
  if (String(req.body?.code) !== row.pickup_code) throw fail(400, 'Pickup code does not match');
  db.prepare('UPDATE members SET picked_up = 1 WHERE pool_id = ? AND student_id = ?').run(row.id, ME);
  db.prepare('UPDATE pools SET stage = 7 WHERE id = ?').run(row.id);
  return detail(row.id);
}));

app.get('/api/recommendations', route(async (req) => {
  const pools = await allPools();
  const budget = Number(req.query.budget) || 150;
  const restaurants = await provider.listRestaurants();
  const suggested = [];
  for (const r of restaurants) {
    const affordable = (await provider.getMenu(r.id)).filter((i) => i.price + feeFor(2) <= budget);
    if (affordable.length) suggested.push({ ...r, options: affordable.length, from: Math.min(...affordable.map((i) => i.price)) });
  }
  return {
    pools: rankPools(pools, { gate: req.query.gate || profile.gate, time: req.query.time }).slice(0, 3),
    restaurants: suggested.sort((a, b) => b.options - a.options),
    closingSoon: pools.filter((p) => p.open && minutesLeft(p) <= 30),
  };
}));

app.get('/api/me', route(async () => {
  const pools = (await allPools()).filter((p) => p.mine);
  const rows = db.prepare('SELECT * FROM members WHERE student_id = ?').all(ME);
  const orders = pools.map((p) => {
    const m = rows.find((x) => x.pool_id === p.id);
    return { ...p, paid: Boolean(m.paid), total: m.subtotal + m.fee, saving: m.paid ? SOLO_FEE - m.fee : 0 };
  }).reverse();
  return {
    ...profile,
    orders,
    savings: orders.reduce((s, o) => s + o.saving, 0),
    points: orders.filter((o) => o.stage === 7).length * 20,
  };
}));

app.get('/api/analytics', route(async () => {
  const pools = await allPools();
  const members = db.prepare('SELECT * FROM members').all();
  const paid = members.filter((m) => m.paid);
  const active = pools.filter((p) => p.stage < 7);
  const busy = pools.filter((p) => p.paidCount > 0).length;
  // Invented history used only to show how completion rate could be charted.
  const history = [['Mon', 5, 4], ['Tue', 6, 5], ['Wed', 8, 6], ['Thu', 7, 6], ['Fri', 11, 10], ['Sat', 13, 11]]
    .map(([day, created, completed]) => ({ day, created, completed }));
  const completed = history.reduce((s, d) => s + d.completed, 0) + pools.filter((p) => p.stage === 7).length;
  const created = history.reduce((s, d) => s + d.created, 0) + pools.length;
  return {
    students: new Set(members.map((m) => m.student_id)).size,
    activePools: active.length,
    orders: paid.length,
    average: pools.length ? +(members.length / pools.length).toFixed(1) : 0,
    ordersPerTrip: busy ? +(paid.length / busy).toFixed(1) : 0,
    tripsAvoided: Math.max(paid.length - busy, 0),
    completionRate: Math.round((completed / created) * 100),
    byPool: pools.map((p) => ({ pool: p.code, joined: p.joined, capacity: p.max })),
    history,
  };
}));

app.post('/api/demo/reset', route(async () => {
  seed();
  return { ok: true };
}));

app.use('/api', (_req, _res, next) => next(fail(404, 'Unknown API route')));

const dist = fileURLToPath(new URL('../dist', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res, next) => (req.method === 'GET' ? res.sendFile('index.html', { root: dist }) : next()));
}

app.use((error, _req, res, _next) => {
  const status = error.status || 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? 'Something went wrong on the server' : error.message });
});
