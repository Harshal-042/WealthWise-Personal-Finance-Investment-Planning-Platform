# WealthWise – Personal Finance & Investment Planning Platform

> **Make Smarter Financial Decisions.**

**WealthWise** is a full-stack personal finance and investment planning platform built with **React**, **Node.js / Express**, **MongoDB (Mongoose)**, and an independent **Python / Flask** recommendation microservice. It evaluates household cash flow, savings discipline, emergency reserves, investment horizons, and risk appetite to generate explainable educational asset-class recommendations tailored to each user's financial profile.

---

## Problem Statement & Objectives

Many individuals struggle to choose suitable investment avenues because they lack a structured view of their income-to-expense ratio, emergency liquidity runway, investment time horizon, and real risk capacity before committing capital.

**WealthWise addresses this by:**
1. Structuring self-reported monthly cash flow, savings, and goal parameters without collecting sensitive bank or brokerage credentials.
2. Computing a transparent **Financial Health Score (0–100)** across five measurable pillars before suggesting growth assets.
3. Delegating investment suitability scoring to an independent **Python / Flask microservice** that ranks **Fixed Deposits**, **Mutual Funds**, **Stock Market**, **Bonds**, and **Gold** with factor breakdowns and plain-language explanations.
4. Providing interactive **SIP, Fixed Deposit, and Compound Interest calculators**, **goal milestone tracking**, an **educational Learning Center**, a **demonstration advisor booking workflow**, and a **role-protected Admin Console**.

---

## Key Features & User Roles

### Member Features (`user` role)
- **JWT Authentication:** Secure registration and login with `bcryptjs` password hashing, Zod request validation, rate-limited auth endpoints, and in-memory JWT bearer sessions.
- **Financial Profile & Health Assessment:** Captures monthly income, living expenses, liquid savings, existing investments, monthly investable capacity, risk appetite, horizon, and primary goal—computing savings rate, expense ratio, emergency runway in months, and a 5-pillar Financial Health report.
- **Python Suitability Scoring Engine (Flask Microservice):** Evaluates all five asset classes deterministically across Risk Fit (32%), Horizon Fit (26%), Cash Capacity (18%), Capital Allocation Fit (14%), and Goal/Age Alignment (10%), returning the top 3 recommendations with advantages, risks, and rationale.
- **Interactive Dashboard & Risk Comparison:** Recharts visualizations for monthly cash-flow allocation, 5-asset suitability comparisons, risk-vs-return scatter spectrum, and illustrative risk-tier allocation models.
- **Financial Goals & Contribution Tracking:** Create, edit, and fund savings milestones with progress bars and estimated months to completion.
- **Investment Calculators:** Server-calculated SIP, Fixed Deposit, and Compound Interest projections with year-by-year growth area charts.
- **Learning Center & Demo Advisor Workflow:** Searchable, categorized financial literacy guides plus illustrative advisor consultation scheduling persisted in MongoDB.

### Administrator Features (`admin` role)
- **Role-Protected Admin Console (`/admin`):** Manage registered member accounts, publish/edit/delete Learning Center guides, manage sample advisor profiles, and update demonstration booking statuses (`Pending`, `Confirmed (Demo)`, `Completed (Demo)`, `Cancelled`).

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, React Router DOM, Axios, Recharts, Lucide Icons |
| **Main Backend** | Node.js 22, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, CORS, Express Rate Limit |
| **Database** | MongoDB with Mongoose ODM (supports external `MONGODB_URI` or automatic embedded local MongoDB in dev) |
| **Recommendation Microservice** | Python 3.11+, Flask 3.1, Flask-CORS, pytest (deterministic rule-based scoring engine) |
| **DevOps & Tooling** | Docker, Docker Compose, npm, Python `venv`, `tsx`, Postman collection (`docs/WealthWise.postman_collection.json`) |

---

## System Architecture

WealthWise enforces a strict separation between the primary Express application backend and the Python recommendation microservice:

```
+-----------------------+       REST / JSON (JWT)       +-------------------------+
|    React SPA Client   | <---------------------------> |  Node.js + Express API  |
|  (Vite + Tailwind +   |   Authorization: Bearer       |   (Auth, Goals, Health, |
|   Recharts + Axios)   |                               |    Calculators, Admin)  |
+-----------------------+                               +------------+------------+
                                                                     |
                                          +--------------------------+--------------------------+
                                          |                                                     |
                                          v Mongoose ODM                                        v HTTP / JSON (Internal)
                            +---------------------------+                         +------------------------------+
                            |         MongoDB           |                         |   Python 3.11 + Flask        |
                            |  Users, Profiles, Goals,  |                         |   Recommendation Microservice|
                            |  Recommendations, Articles|                         |   GET  /health               |
                            |  Advisors, Bookings       |                         |   POST /api/recommendations/ |
                            +---------------------------+                         |        generate              |
                                                                                  +------------------------------+
```

### How React, Express, MongoDB, and Flask Communicate
1. The **React SPA** authenticates against **Express** using `Authorization: Bearer <token>` held strictly in React/JS memory.
2. **Express** handles all persistence with **MongoDB** via Mongoose (`users`, `financial_profiles`, `recommendations`, `goals`, `articles`, `advisors`, `bookings`).
3. When a user triggers recommendation generation (`POST /api/recommendations/generate`), Express validates their saved `FinancialProfile` in MongoDB, dispatches a normalized JSON payload over internal HTTP to the **Flask microservice** (`FLASK_SERVICE_URL`), stores the returned ranking and factor breakdown in MongoDB, and returns the persisted record to React.
4. **Flask never connects to MongoDB** and is not exposed directly to end users. If the Flask service is offline, Express returns `503 Service Unavailable` rather than fabricating placeholder scores.

---

## Database Overview

| Collection | Purpose |
| :--- | :--- |
| `users` | Account identity, lowercase unique email, bcrypt `passwordHash`, and role (`user` \| `admin`) |
| `financial_profiles` | One-per-user cash flow, savings, existing investments, risk appetite, horizon, and primary goal |
| `recommendations` | Historical snapshots of Python-scored top 3 recommendations, all 5 scores, and factor breakdowns |
| `goals` | User savings targets with contribution history logs and completion estimates |
| `articles` | Published educational guides across 9 financial categories |
| `advisors` | Sample demonstration advisor profiles and available time slots |
| `bookings` | Simulated consultation requests linking users, sample advisors, slots, and workflow status |

---

## Project Folder Structure

```
.
├── backend/
│   ├── src/
│   │   ├── config/          # Environment loading and MongoDB connection management
│   │   ├── controllers/     # Express route handlers (auth, profile, health, goals, admin, etc.)
│   │   ├── middleware/      # JWT authentication, role guards, centralized error handler
│   │   ├── models/          # Mongoose ODM schemas
│   │   ├── routes/          # Modular Express API routers (/api/*)
│   │   ├── services/        # Financial Health engine, calculator formulas, Flask Axios client
│   │   ├── utils/           # Idempotent educational article & sample advisor seeder
│   │   ├── validators/      # Zod request validation schemas
│   │   └── app.ts           # Express application middleware & router assembly
│   └── tests/               # Full-stack integration test suite (Express + MongoDB + Flask)
├── recommendation-service/
│   ├── app/
│   │   ├── algorithms/      # Configurable weights and deterministic 5-asset scoring engine
│   │   ├── routes/          # Flask blueprints (GET /health, POST /api/recommendations/generate)
│   │   ├── schemas/         # Payload validation
│   │   └── services/        # Scoring orchestration service
│   ├── tests/               # Pytest unit and Flask API tests
│   ├── Dockerfile
│   ├── pytest.ini
│   ├── requirements.txt
│   └── run.py               # Flask service entry point
├── public/
│   └── favicon.svg          # WealthWise brand favicon
├── src/
│   ├── assets/images/       # Static visual assets
│   ├── components/          # Shared UI primitives (BrandLogo, Button, Surface, PageHeader, Alerts)
│   ├── context/             # React AuthContext (in-memory session management)
│   ├── data/                # Static landing page reference tables and FAQs
│   ├── hooks/               # Reusable React hooks (e.g., useAdminStatus)
│   ├── layouts/             # PublicLayout and authenticated AppLayout
│   ├── pages/               # Landing, Auth, Dashboard, Profile, Recommendations, Health, Goals, Calculators, Learn, Advisors, Admin
│   ├── services/            # Configured Axios client
│   ├── utils/               # INR currency, date, and API error formatters
│   ├── App.tsx              # Client-side route definitions and role guards
│   └── main.tsx             # React mount point
├── docs/
│   ├── architecture.md                     # System design & schema reference
│   └── WealthWise.postman_collection.json  # Ready-to-import Postman API collection
├── server.ts                # Unified Express + Vite/dist + Flask process supervisor
├── docker-compose.yml       # Multi-container setup (MongoDB + Flask + Web)
├── Dockerfile               # Node.js + Vite production container
├── .env.example             # Environment variable template
└── package.json
```

---

## API Endpoint Overview

### Express API (`/api/*`)
- **Health:** `GET /api/health` — Express, MongoDB, and Flask connectivity status
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo-user`, `GET /api/auth/me`, `GET /api/auth/admin-status`, `POST /api/auth/admin-claim`
- **Account & Profile:** `GET/PUT /api/users/profile`, `GET/PUT /api/financial-profile`
- **Recommendations & Health:** `POST /api/recommendations/generate`, `GET /api/recommendations/latest`, `GET /api/recommendations/history`, `GET /api/financial-health`
- **Goals:** `GET/POST /api/goals`, `PUT/DELETE /api/goals/:id`, `POST /api/goals/:id/contribute`
- **Calculators:** `POST /api/calculators/sip`, `POST /api/calculators/fd`, `POST /api/calculators/compound`
- **Education & Advisors:** `GET /api/learning`, `GET /api/learning/:slug`, `GET /api/advisors`, `GET/POST /api/bookings`, `PATCH /api/bookings/:id/cancel`
- **Admin (`role: 'admin'` required):** `GET /api/admin/stats`, `GET /api/admin/users`, `GET/POST/PUT/DELETE /api/admin/articles`, `GET/POST/PUT/DELETE /api/admin/advisors`, `GET/PATCH /api/admin/bookings`

### Python Flask Microservice (`/api/*`)
- `GET /health` — Service health & scoring engine version
- `POST /api/recommendations/generate` — Validates financial profile payload and returns ranked asset suitability scores

A ready-to-import Postman collection is included at `docs/WealthWise.postman_collection.json`.

---

## Environment Variables

Copy `.env.example` to `.env` before running locally:

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `development` |
| `PORT` | Express + Vite/frontend port | `3000` |
| `APP_URL` | Allowed public origin URL | `http://localhost:3000` |
| `MONGODB_URI` | MongoDB connection string (optional in local dev; embedded MongoDB starts automatically if blank) | `""` or `mongodb://localhost:27017/wealthwise` |
| `FLASK_SERVICE_URL` | Internal URL for the Flask recommendation microservice | `http://127.0.0.1:5001` |
| `FLASK_PORT` | Port bound by the Flask microservice | `5001` |
| `ADMIN_PASSCODE` | Optional server passcode required during administrator bootstrap | `""` |

*(Note: If `JWT_SECRET` is not set in the server environment, Express generates a strong cryptographic signing key in memory at startup.)*

---

## Installation & Running Locally

### Option 1: Local Node.js + Python Setup

**1. Configure environment**
```bash
cp .env.example .env
```

**2. Install Node.js dependencies**
```bash
npm install
```

**3. Create Python virtual environment & install Flask dependencies**
- **macOS / Linux:**
  ```bash
  python3 -m venv recommendation-service/.venv
  recommendation-service/.venv/bin/pip install -r recommendation-service/requirements.txt
  ```
- **Windows (PowerShell):**
  ```powershell
  python -m venv recommendation-service\.venv
  recommendation-service\.venv\Scripts\pip install -r recommendation-service\requirements.txt
  ```

**4. Start all services together**
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser. (`server.ts` automatically connects MongoDB, launches the Python Flask service on port `5001`, and serves Express + Vite on port `3000`.)

### Option 2: Docker Compose

```bash
docker compose up --build
```
This launches `wealthwise-mongodb`, `wealthwise-flask-engine`, and `wealthwise-web` at **`http://localhost:3000`**.

---

## Testing Instructions

- **Python Unit & Flask API Tests (`pytest`):**
  ```bash
  recommendation-service/.venv/bin/python -m pytest recommendation-service/tests -v -c recommendation-service/pytest.ini
  ```
- **Full-Stack Express + MongoDB + Flask Integration Tests:**
  ```bash
  npm run test:e2e
  ```
- **TypeScript Check & Production Build:**
  ```bash
  npm run lint && npm run build
  ```

---

## Demo Accounts & First-Run Admin Setup

No static passwords are hardcoded in the repository:
1. **Normal User Demo:** On `/login` (or `/register`), click **Sign In as Demo User** to launch a pre-populated sample account (`aarav.sharma@wealthwise.demo`) with a complete Indian salaried financial profile, 3 savings goals, 1 demo advisor booking, and Python-scored recommendations. A per-session password is generated at runtime on the server and displayed on the dashboard banner.
2. **Administrator Console:** On `/login` (right column) or `/admin-setup`, claim the administrator account on first run by entering your chosen email and password (minimum 8 characters), plus `ADMIN_PASSCODE` if configured in `.env`. Once claimed, bootstrap setup locks automatically and requires administrator credentials to access `/admin`.

---

## Security Practices

- Passwords are hashed with `bcryptjs` and excluded from default Mongoose projections (`select: false`).
- Request payloads are validated on both Express (Zod) and Flask schemas before persistence or scoring.
- Protected endpoints enforce JWT authentication and role-based access guards (`user` vs `admin`), with strict ownership checks on personal profiles, goals, and bookings.
- Security headers (`helmet`), CORS origin restrictions, and authentication rate limiters are enabled by default.
- Environment files (`.env`), Python virtual environments, and build outputs are excluded via `.gitignore` and `.dockerignore`.

---

## Screenshots

| View | Preview Placeholder |
| :--- | :--- |
| **Landing Page & Asset Comparison** | `![Landing Page](docs/screenshots/landing-page.png)` |
| **Member Dashboard & Cash-Flow Charts** | `![Dashboard](docs/screenshots/dashboard.png)` |
| **Python Recommendation Report** | `![Recommendations](docs/screenshots/recommendations.png)` |
| **Administrator Console** | `![Admin Console](docs/screenshots/admin-console.png)` |

---

## Educational Financial Disclaimer

**WealthWise** is built strictly for **educational and portfolio demonstration purposes**. It is not a SEBI-registered investment advisor, broker, or financial institution, does not execute live financial transactions or market feeds, and does not guarantee investment returns. Always consult a qualified fiduciary advisor before making real-world investment decisions.
