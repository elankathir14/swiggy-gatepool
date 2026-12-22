# GatePool

One Campus. Multiple Orders. One Smart Drop.

A student concept prototype for Swiggy Food for Thought 2.0. Pilot campus: VSB Engineering College, Karur. It is not affiliated with Swiggy. All restaurants, prices, students and metrics are fictional, and payments are simulated.

## Run it

Needs Node.js 22.13 or later. Check with `node -v`.

```bash
cd gatepool
npm install
npm run build
npm start
```

Open http://localhost:3001. Use "Reset demo" before recording, because it creates fresh pool times.

For development with auto reload: `npm run dev`, then open http://localhost:5173.

Settings are optional: copy `.env.example` to `.env`.

## Architecture

| Part | Location |
|---|---|
| React pages (Vite, Tailwind, React Router, Recharts) | `client/src` |
| REST API (Express) | `server/app.js` |
| SQLite database and seed data (`node:sqlite`) | `server/db.js` |
| Matching, fee and fill rules | `server/rules.js` |
| Restaurant data adapter | `server/adapters` |

The database has two tables: `pools` and `members` (one row per student per pool, with cart, payment and pickup state).

## API

Errors return `{ "error": "message" }`.

| Method and path | Body | Purpose |
|---|---|---|
| GET /api/meta | | Data source, gates, status names |
| GET /api/restaurants, /api/restaurants/:id | | Restaurants and menu |
| GET /api/pools, /api/pools/:id | | Pools; detail includes menu, your cart and combined order |
| POST /api/pools | restaurantId, gate, windowStart, closesAt, max | Create a pool |
| POST /api/pools/:id/join | | Join |
| PUT /api/pools/:id/cart | items: [{id, qty}] | Replace your cart |
| POST /api/pools/:id/pay | | Simulated payment |
| POST /api/pools/:id/advance | | Demo control for the next status |
| POST /api/pools/:id/pickup | code | Complete pickup |
| GET /api/recommendations | query: gate, time, budget | Rule-based suggestions |
| GET /api/me, /api/analytics | | Profile and demo metrics |
| POST /api/demo/reset | | Restore sample data |

## Rules (no AI model is connected)

- Delivery share: the smaller of Rs 40 and (Rs 60 / participants, rounded up). Illustrative only. It is fixed when the student pays.
- Match score: same gate 40, preferred time up to 30, pool fill up to 30.
- Fill chance: High at 60% full; Medium at 30% full with 30 minutes left; otherwise Low.

## Swiggy MCP

Not connected. No Swiggy MCP tools were available during the build, so no tool names or responses are assumed. To connect: inspect the real tool schemas, then implement `listRestaurants()` and `getMenu()` in `server/adapters/restaurantProvider.js`, and return the same shape as `demoData.js`.

## Limits

- One demo student, no login. Admin analytics is open to anyone. Run it locally only.
- The pool assumes one restaurant and one rider trip. Separate payments for one combined trip need Swiggy platform support.
- Not handled: refunds, cancellations, and unfilled pools after closing.

## Testing

```bash
npm test
```

Browser journey (needs Python and Playwright: `pip install playwright && playwright install chromium`). It resets the data of the server it runs against.

```bash
npm start
python tests/walkthrough.py
```

Manual check: open the dashboard, join GP-001, add food, review and confirm payment, close the pool, step through the statuses, enter the pickup code, then open Dashboard and Admin.
