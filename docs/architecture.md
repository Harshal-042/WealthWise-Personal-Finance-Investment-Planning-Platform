# WealthWise — System Architecture & Specification

## 1. System Architecture Overview

WealthWise uses a three-tier, dual-backend microservice architecture:

```
+-----------------------+       HTTP/JSON (REST)       +-------------------------+
|    React SPA Client   | <--------------------------> |  Node.js + Express API  |
|  (Vite + Tailwind +   |   Authorization: Bearer JWT  |   (Auth, Business Logic,|
|   Recharts + Axios)   |                              |    Calculators, Admin)  |
+-----------------------+                              +------------+------------+
                                                                    |
                                         +--------------------------+--------------------------+
                                         |                                                     |
                                         v Mongoose ODM                                        v HTTP/JSON (Internal)
                           +---------------------------+                         +------------------------------+
                           |         MongoDB           |                         |   Python 3.11 + Flask        |
                           | (Users, Profiles, Goals,  |                         |   Recommendation Microservice|
                           |  Recommendations, Articles|                         |   (Deterministic Scoring &   |
                           |  Advisors, Bookings)      |                         |    Ranking Engine)           |
                           +---------------------------+                         +------------------------------+
```

### Key Architectural Invariants
1. **Strict Service Separation**: Node.js/Express handles authentication, authorization, MongoDB persistence, financial health analytics, calculators, learning content, and advisor bookings. Python/Flask handles investment suitability scoring and ranking exclusively, and **never** connects directly to MongoDB.
2. **Private Microservice Boundary**: The Flask service runs on an internal host/port (`127.0.0.1:5001`) and is never exposed directly to browser clients. Express validates the authenticated user's profile, dispatches a structured payload to Flask, validates the response, and persists the generated recommendation snapshot in MongoDB.
3. **Graceful Degradation**: If the Flask service is unavailable, Express returns an explicit `503 Service Unavailable` error rather than fabricating fake recommendation results.

---

## 2. MongoDB Database Schema (Mongoose ODM)

### `users`
- `name`: String (required, 2–80 chars)
- `email`: String (required, unique, lowercase)
- `passwordHash`: String (bcrypt hash, `select: false`)
- `role`: `'user' | 'admin'` (default `'user'`)
- `createdAt`, `updatedAt`: Timestamps

### `financial_profiles`
- `userId`: ObjectId ref `User` (unique, required)
- `age`: Number (18–100)
- `occupation`: String (optional)
- `monthlyIncome`: Number (INR, >= 0)
- `monthlyExpenses`: Number (INR, >= 0)
- `existingSavings`: Number (INR, >= 0)
- `existingInvestments`: Number (INR, >= 0, optional)
- `monthlyInvestableAmount`: Number (INR, >= 0)
- `riskAppetite`: `'Low' | 'Moderate' | 'High'`
- `investmentHorizonYears`: Number (1–40)
- `primaryGoal`: String (`'Emergency Fund' | 'Retirement' | 'Wealth Creation' | 'Home Purchase' | 'Education' | 'Tax Saving' | 'General Planning'`)
- `preferredInvestmentAmount`: Number (INR, >= 0)
- `updatedAt`: Date

### `recommendations`
- `userId`: ObjectId ref `User` (indexed)
- `profileSnapshot`: Embedded summary of profile inputs at generation time
- `engineVersion`: String (e.g., `'1.0.0'`)
- `topRecommendations`: Array of 3 ranked asset recommendations:
  - `assetClass`: `'Fixed Deposits' | 'Mutual Funds' | 'Stock Market' | 'Bonds' | 'Gold'`
  - `rank`: Number (1–3)
  - `suitabilityScore`: Number (0–100)
  - `riskLevel`: `'Low' | 'Low-Moderate' | 'Moderate' | 'High'`
  - `illustrativeReturnRange`: String (e.g., `'6.5% – 7.5% p.a. (illustrative)'`)
  - `recommendedHorizon`: String
  - `advantages`: [String]
  - `disadvantages`: [String]
  - `explanation`: String
  - `factorBreakdown`: `{ riskFit, horizonFit, capacityFit, capitalFit, goalAgeFit }`
- `allScores`: Array of all 5 evaluated asset classes (`assetClass`, `suitabilityScore`, `riskLevel`)
- `createdAt`: Date

### `goals`
- `userId`: ObjectId ref `User` (indexed)
- `title`: String
- `category`: `'Emergency Fund' | 'Higher Education' | 'Buying a House' | 'Retirement' | 'Travel' | 'Other'`
- `targetAmount`: Number
- `currentSavedAmount`: Number
- `monthlyContribution`: Number
- `targetDate`: Date
- `contributions`: Array of `{ amount, note, date }`
- `createdAt`, `updatedAt`: Timestamps

### `articles`
- `title`: String
- `slug`: String (unique)
- `category`: `'Investment Basics' | 'Fixed Deposits' | 'Mutual Funds' | 'Stock Market' | 'Bonds' | 'Gold' | 'Risk Management' | 'Financial Planning' | 'SIP and Compounding'`
- `summary`: String
- `content`: String (structured educational prose)
- `readTimeMinutes`: Number
- `published`: Boolean
- `authorName`: String
- `createdAt`, `updatedAt`: Timestamps

### `advisors`
- `name`: String
- `specialization`: String
- `experienceYears`: Number
- `bio`: String
- `avatarUrl`: String
- `availableSlots`: `[String]`
- `isDemoProfile`: Boolean (always `true`)
- `active`: Boolean

### `bookings`
- `userId`: ObjectId ref `User` (indexed)
- `advisorId`: ObjectId ref `Advisor`
- `preferredDate`: String (YYYY-MM-DD)
- `timeSlot`: String
- `topic`: String
- `notes`: String
- `status`: `'Pending' | 'Confirmed (Demo)' | 'Completed (Demo)' | 'Cancelled'`
- `isDemoBooking`: Boolean (always `true`)
- `createdAt`, `updatedAt`: Timestamps

---

## 3. REST API Contracts

### Express Backend (`/api/*`)
- `GET /api/health` — Express + MongoDB + Flask health probe
- `POST /api/auth/register` — Register standard user (`role: 'user'`)
- `POST /api/auth/login` — Authenticate and return JWT + user summary
- `POST /api/auth/demo-user` — Initialize/refresh the pre-seeded Normal User demo session
- `GET /api/auth/me` — Current user profile (JWT required)
- `GET /api/auth/admin-status` — Check whether initial admin has been claimed
- `POST /api/auth/admin-claim` — One-time atomic first-run admin setup
- `GET /api/users/profile` & `PUT /api/users/profile` — Update user name/password
- `GET /api/financial-profile` & `PUT /api/financial-profile` — Fetch or upsert user's financial profile
- `POST /api/recommendations/generate` — Call Flask recommendation service, persist & return result
- `GET /api/recommendations/latest` & `GET /api/recommendations/history` — Read saved recommendations
- `GET /api/financial-health` — Compute transparent Financial Health Score from profile + goals
- `GET /api/goals`, `POST /api/goals`, `PUT /api/goals/:id`, `POST /api/goals/:id/contribute`, `DELETE /api/goals/:id`
- `POST /api/calculators/sip`, `POST /api/calculators/fd`, `POST /api/calculators/compound`
- `GET /api/learning`, `GET /api/learning/:slug`
- `GET /api/advisors`
- `GET /api/bookings`, `POST /api/bookings`, `PATCH /api/bookings/:id/cancel`
- `GET /api/admin/stats`, `GET /api/admin/users`, `POST/PUT/DELETE /api/admin/articles`, `POST/PUT/DELETE /api/admin/advisors`, `GET/PATCH /api/admin/bookings` (Admin role required)

### Flask Recommendation Microservice (`/api/*`)
- `GET /health` — Service status & engine version
- `POST /api/recommendations/generate` — Accepts validated financial profile JSON, evaluates all 5 asset classes, returns deterministic scores, ranked top 3 recommendations, and factor breakdowns.

---

## 4. Python Recommendation Engine Design

All 5 asset classes (**Fixed Deposits**, **Mutual Funds**, **Stock Market**, **Bonds**, **Gold**) are scored on a `0–100` scale using configurable weights:
- **Risk Appetite Compatibility (32%)**: Alignment between user risk tolerance (`Low`, `Moderate`, `High`) and asset volatility tier.
- **Investment Horizon Compatibility (26%)**: Suitability of user's horizon (`1–40` years) relative to asset lock-in, compounding curve, and volatility recovery window.
- **Financial Capacity & Surplus Ratio (18%)**: Evaluates emergency cushion (`existingSavings / monthlyExpenses`) and savings rate (`(income - expenses) / income`). Low emergency buffers favor liquid/low-risk instruments (FDs, Bonds) over volatile equities.
- **Capital & Allocation Fit (14%)**: Evaluates `preferredInvestmentAmount` and `monthlyInvestableAmount` (SIP suitability for Mutual Funds vs lump-sum minimums for FDs/Bonds vs diversification).
- **Life-Stage & Goal Alignment (10%)**: Adjusts weight smoothly by age bracket and `primaryGoal` (e.g., Emergency Fund favors FDs; Wealth Creation/Retirement >7 yrs favors Mutual Funds & Equities; Inflation Hedge favors Gold/Bonds).

Deterministic guarantee: identical inputs always produce identical scores, rankings, and tailored natural-language explanations.
