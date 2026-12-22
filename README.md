# 🍔 Swiggy GatePool

### One Campus. Multiple Orders. One Smart Drop.

**Swiggy GatePool** is a campus-focused food ordering coordination platform designed to help college students coordinate independent food orders around a shared delivery window and hostel gate.

Instead of placing completely separate orders, students can join a common food pool, select their own meals, pay individually through a simulated payment flow, and coordinate their pickup at a common campus gate.

🌐 **Live Demo:** https://swiggy-gatepool.onrender.com/

**Demo Video:** 






---

## 📌 Problem Statement

College students frequently order food individually, which can lead to:

- Separate delivery coordination for students living on the same campus.
- Delivery fee concerns for small individual orders.
- Difficulty coordinating food pickups at hostel gates.
- Multiple independent orders from the same restaurant.

Swiggy GatePool explores a smarter way to coordinate campus food orders while allowing every student to maintain their own food choices and payment.

## 💡 Proposed Solution

Swiggy GatePool introduces a shared campus food-pooling experience.

Students can:

- Discover available food pools.
- Create a new pool for a restaurant and hostel gate.
- Join an existing pool.
- Select food independently using a personal cart.
- Pay separately through a simulated payment experience.
- Track the shared order journey.
- Collect their food using a pickup code.

**Core Concept:** Individual food choices + Separate payments + Coordinated delivery.

---

## ✨ Key Features

### 🎓 Student Experience
- Campus-focused dashboard.
- Discover and join available food pools.
- Create food pools with delivery windows.
- Hostel gate selection.
- Participant capacity management.

### 🍕 Food Ordering
- Restaurant discovery.
- Restaurant menus.
- Individual shopping carts.
- Item quantity management.
- Separate simulated payments.

### 🚚 Pool Coordination
- Shared pool participation.
- Combined view of paid food items.
- Estimated delivery fee calculation.
- Pool filling predictions.
- Order stage tracking.
- Pickup code verification.

### 📊 Analytics Dashboard
- Active pool overview.
- Student and order statistics.
- Pool participation analytics.
- Order coordination metrics.
- Illustrative historical chart data.

### 🤖 Smart Recommendations
- Budget-based restaurant suggestions.
- Pool ranking.
- Closing-soon pool identification.
- Rule-based pool filling predictions.

---

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS 4 |
| Backend | Node.js, Express 5 |
| Database | SQLite |
| Database API | Node.js `node:sqlite` |
| Charts | Recharts |
| API | REST API |
| Testing | Node.js Test Runner |
| Deployment | Render |

---

## 🏗️ Project Architecture

```text
swiggy-gatepool/
│
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── ...
│
├── server/
│   ├── adapters/
│   │   └── restaurantProvider.js
│   ├── app.js
│   ├── db.js
│   ├── index.js
│   └── rules.js
│
├── tests/
│   └── api.test.js
│
├── package.json
├── package-lock.json
├── vite.config.js
├── .env.example
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js 22.13 or higher
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/elankathir14/swiggy-gatepool.git
```

### 2. Navigate to the Project

```bash
cd swiggy-gatepool
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Development Server

```bash
npm run dev
```

Open the local frontend URL displayed in the terminal, usually:

```text
http://localhost:5173
```

### 5. Build for Production

```bash
npm run build
```

### 6. Run Tests

```bash
npm test
```

### 7. Start Production Server

```bash
npm start
```

---

## 🔗 API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/meta` | Application metadata |
| GET | `/api/restaurants` | List restaurants |
| GET | `/api/restaurants/:id` | Restaurant and menu details |
| GET | `/api/pools` | List available pools |
| GET | `/api/pools/:id` | Pool details |
| POST | `/api/pools` | Create a pool |
| POST | `/api/pools/:id/join` | Join a pool |
| PUT | `/api/pools/:id/cart` | Update personal cart |
| POST | `/api/pools/:id/pay` | Simulate payment |
| POST | `/api/pools/:id/advance` | Advance demo order stage |
| POST | `/api/pools/:id/pickup` | Verify pickup code |
| GET | `/api/recommendations` | Get recommendations |
| GET | `/api/me` | Student profile and orders |
| GET | `/api/analytics` | Analytics data |
| POST | `/api/demo/reset` | Reset demo data |

---

## 🧪 Testing

Automated API tests are implemented using Node.js's built-in test runner.

Run:

```bash
npm test
```

**Latest verified test results:**

- Tests passed: 2
- Tests failed: 0
- Invalid pool and cart validation: Passed
- Full student journey: Passed

Production frontend build also completed successfully.

---

## 🚀 Live Deployment

The application is deployed using Render.

**Live Application:**  
https://swiggy-gatepool.onrender.com/

The Express server serves the production-built React frontend and handles backend API requests.

---

## ⚠️ Demo Scope & Limitations

This project is a prototype developed to demonstrate the Swiggy GatePool concept.

- Restaurant information and menus use demo provider data.
- Payments are simulated; no real money or payment credentials are processed.
- Order progression represents a simulated restaurant and delivery workflow.
- Analytics include illustrative historical data and should not be interpreted as actual operational results.
- The current prototype does not claim a live Swiggy MCP integration.
- The demo uses a simplified student identity model rather than production authentication.
- SQLite storage on a free ephemeral hosting environment may reset after service restarts or redeployments.

Actual delivery integration, production authentication, payment gateway integration, persistent production storage and campus-wide rollout would require further development.

---

## 🎯 Future Enhancements

- Real-time Swiggy restaurant and menu integration.
- Swiggy MCP integration, subject to supported access.
- Secure student authentication.
- Real-time pool updates.
- Production-grade payment integration.
- Persistent cloud database.
- Campus-specific onboarding.
- Delivery partner coordination.
- Advanced demand prediction and recommendations.

---

## 👨‍💻 Developer

**Elankathir K**

B.Tech Artificial Intelligence
