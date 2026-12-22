import { DatabaseSync } from 'node:sqlite';

export const GATES = ['Boys Hostel Gate (demo)', 'Girls Hostel Gate (demo)', 'Main Gate (demo)'];

export const db = new DatabaseSync(process.env.DB_FILE || 'gatepool.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS pools (
    id INTEGER PRIMARY KEY, restaurant_id TEXT NOT NULL, gate TEXT NOT NULL,
    window_start TEXT NOT NULL, closes_at TEXT NOT NULL, max_participants INTEGER NOT NULL,
    stage INTEGER NOT NULL DEFAULT 1, pickup_code TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS members (
    pool_id INTEGER NOT NULL, student_id INTEGER NOT NULL, items TEXT NOT NULL DEFAULT '[]',
    paid INTEGER NOT NULL DEFAULT 0, subtotal INTEGER NOT NULL DEFAULT 0, fee INTEGER NOT NULL DEFAULT 0,
    picked_up INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (pool_id, student_id)
  );
`);

const inMinutes = (m) => new Date(Date.now() + m * 60000).toISOString();

export function createPool({ restaurantId, gate, windowStart, closesAt, max }) {
  const code = String(1000 + Math.floor(Math.random() * 9000));
  const result = db
    .prepare('INSERT INTO pools (restaurant_id, gate, window_start, closes_at, max_participants, pickup_code) VALUES (?,?,?,?,?,?)')
    .run(restaurantId, gate, windowStart, closesAt, max, code);
  return Number(result.lastInsertRowid);
}

// Seeded times are relative to now, so a freshly reset demo always has open pools.
export function seed() {
  db.exec('DELETE FROM members; DELETE FROM pools;');
  const samples = [
    ['r1', GATES[0], 75, 45, 6, 3],
    ['r2', GATES[1], 60, 25, 5, 2],
    ['r3', GATES[0], 120, 90, 8, 4],
    ['r4', GATES[2], 100, 70, 6, 1],
  ];
  const addMember = db.prepare('INSERT INTO members (pool_id, student_id, paid, subtotal, fee, items) VALUES (?,?,1,?,?,?)');
  const sampleItem = { r1: ['m2', 100], r2: ['m4', 70], r3: ['m7', 90], r4: ['m11', 70] };
  samples.forEach(([restaurantId, gate, start, close, max, joined], index) => {
    const id = createPool({ restaurantId, gate, windowStart: inMinutes(start), closesAt: inMinutes(close), max });
    const [itemId, price] = sampleItem[restaurantId];
    for (let i = 0; i < joined; i += 1) {
      addMember.run(id, 100 + index * 10 + i, price, Math.ceil(60 / joined), JSON.stringify([{ id: itemId, qty: 1 }]));
    }
  });
}

if (db.prepare('SELECT COUNT(*) AS n FROM pools').get().n === 0) seed();
