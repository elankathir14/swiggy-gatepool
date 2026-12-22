import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';

process.env.DB_FILE = ':memory:';
const { app } = await import('../server/app.js');
let server;
let base;

before(() => new Promise((resolve) => {
  server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}/api`; resolve(); });
}));
after(() => server.close());

async function call(path, method = 'GET', body) {
  const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  return { status: res.status, data: await res.json() };
}

test('rejects invalid pools and carts', async () => {
  assert.equal((await call('/pools', 'POST', { restaurantId: 'nope' })).status, 400);
  assert.equal((await call('/pools/1/cart', 'PUT', { items: [] })).status, 403);
  await call('/pools/1/join', 'POST');
  assert.equal((await call('/pools/1/cart', 'PUT', { items: [{ id: 'm1', qty: -1 }] })).status, 400);
  assert.equal((await call('/pools/1/cart', 'PUT', { items: [{ id: 'm4', qty: 1 }] })).status, 400);
  assert.equal((await call('/pools/1/pay', 'POST')).status, 400);
});

test('full student journey', async () => {
  await call('/demo/reset', 'POST');
  assert.equal((await call('/pools/1/join', 'POST')).data.joined, 4);
  const cart = await call('/pools/1/cart', 'PUT', { items: [{ id: 'm1', qty: 1 }] });
  assert.deepEqual([cart.data.mine.subtotal, cart.data.mine.fee, cart.data.mine.total], [140, 15, 155]);
  assert.equal((await call('/pools/1/advance', 'POST')).status, 409);
  assert.equal((await call('/pools/1/pay', 'POST')).data.mine.paid, true);
  assert.equal((await call('/pools/1/pay', 'POST')).status, 409);
  let pool;
  for (let i = 0; i < 5; i += 1) pool = (await call('/pools/1/advance', 'POST')).data;
  assert.equal(pool.status, 'Ready for pickup');
  assert.equal((await call('/pools/1/pickup', 'POST', { code: '0000' })).status, 400);
  const done = await call('/pools/1/pickup', 'POST', { code: pool.mine.pickupCode });
  assert.equal(done.data.status, 'Completed');
  assert.equal((await call('/me')).data.points, 20);
});
