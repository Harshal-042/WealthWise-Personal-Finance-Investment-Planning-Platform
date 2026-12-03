export const ASSET_CLASS_OVERVIEW = [
  {
    name: 'Fixed Deposits',
    risk: 'Low',
    horizon: '6 months – 3 years',
    illustrativeReturn: '6.5% – 7.5% p.a.',
    liquidity: 'High (sweep-in / premature exit)',
    role: 'Capital preservation and emergency liquidity',
  },
  {
    name: 'Bonds',
    risk: 'Low-Moderate',
    horizon: '2 – 5 years',
    illustrativeReturn: '7.0% – 8.5% p.a.',
    liquidity: 'Moderate',
    role: 'Predictable coupon income and portfolio cushion',
  },
  {
    name: 'Gold',
    risk: 'Moderate',
    horizon: '3 – 8 years',
    illustrativeReturn: '7.5% – 9.5% p.a.',
    liquidity: 'High via Gold ETFs',
    role: 'Inflation hedge and equity drawdown buffer',
  },
  {
    name: 'Mutual Funds',
    risk: 'Moderate',
    horizon: '3 – 10+ years',
    illustrativeReturn: '10.0% – 13.0% p.a.',
    liquidity: 'Moderate-High',
    role: 'Diversified compounding through monthly SIPs',
  },
  {
    name: 'Stock Market',
    risk: 'High',
    horizon: '5 – 15+ years',
    illustrativeReturn: '12.0% – 15.0%+ p.a.',
    liquidity: 'High during market hours',
    role: 'Long-term growth for high-horizon capital',
  },
];

export const WORKFLOW_STEPS = [
  {
    num: '01.',
    title: 'Capture Cash Flow & Horizon',
    body: 'Enter monthly income, household expenses, existing reserves, risk tolerance, and target timeframe in Indian Rupees without linking any bank credentials.',
  },
  {
    num: '02.',
    title: 'Measure Financial Health',
    body: 'Review your savings rate, expense-to-income ratio, emergency runway in months, and clear improvement priorities on a transparent 0–100 benchmark.',
  },
  {
    num: '03.',
    title: 'Run Deterministic Scoring',
    body: 'Our independent Python service evaluates all five asset classes against your capacity, horizon, and goal—ranking the top three with clear explanations.',
  },
  {
    num: '04.',
    title: 'Track Goals & Model Growth',
    body: 'Monitor milestone progress toward emergency reserves, housing, or retirement, and test scenarios with SIP, FD, and compound interest calculators.',
  },
];

export const FEATURE_TABS = [
  {
    id: 'scoring',
    label: 'Suitability Engine',
    headline: 'Explainable five-factor suitability scoring',
    description:
      'Every recommendation is computed deterministically in Python across Risk Fit (32%), Horizon Fit (26%), Cash-Flow Capacity (18%), Capital Allocation Fit (14%), and Life-Stage Goal Alignment (10%). Identical inputs always yield identical results.',
    bullets: [
      'Prioritizes emergency liquidity when savings cover fewer than 3 months of expenses',
      'Matches SIP monthly capacity with Mutual Funds or lump-sum reserves with FDs and Bonds',
      'Explains advantages, risks, and rationale for every ranked asset class',
    ],
  },
  {
    id: 'health',
    label: 'Financial Health',
    headline: 'Household resilience benchmarked before investing',
    description:
      'Instead of pushing investment products first, WealthWise grades your cash-flow foundation across savings discipline, expense control, emergency runway, goal tracking, and risk-horizon balance.',
    bullets: [
      'Calculates monthly investable surplus and exact expense-to-income ratio',
      'Identifies positive habits alongside concrete areas needing improvement',
      'Updates dynamically as your profile and financial goals evolve',
    ],
  },
  {
    id: 'goals',
    label: 'Goal & Calculators',
    headline: 'Connect long-term targets to real monthly math',
    description:
      'Create dedicated savings goals for emergency funds, home down payments, higher education, or retirement, and test compounding trajectories using server-verified financial formulas.',
    bullets: [
      'Record incremental contributions and inspect estimated months to completion',
      'Compare SIP, Fixed Deposit, and Compound Interest schedules year by year',
      'Visualize risk-versus-return trade-offs across all five asset classes',
    ],
  },
];

export const FAQS = [
  {
    q: 'Is WealthWise a SEBI-registered investment advisor or trading platform?',
    a: 'No. WealthWise is an educational personal financial planning platform. It does not execute buy/sell orders, connect to brokerage or bank accounts, or provide certified investment advice. All return ranges and projections are illustrative.',
  },
  {
    q: 'How does the Python recommendation engine decide my top three options?',
    a: 'Your validated financial profile is sent from the Express backend to an independent Python Flask service that scores Fixed Deposits, Bonds, Gold, Mutual Funds, and Stock Market on a 0–100 scale using weighted rules for risk appetite, time horizon, emergency buffer, monthly surplus, and age.',
  },
  {
    q: 'Do I need to enter sensitive banking details or PAN/Aadhaar numbers?',
    a: 'Never. WealthWise only asks for high-level monthly income, expenses, existing savings, investment horizon, and risk preference so you can plan safely without exposing credentials.',
  },
  {
    q: 'What if I want to explore the platform before creating my own profile?',
    a: 'On the Sign In page, you can launch a pre-populated Normal User Demo session with realistic Indian financial data, or use the First-Run Administrator setup to inspect the Admin Console.',
  },
  {
    q: 'Are the advisor consultations real appointments?',
    a: 'No. The Advisor Consultation module is a demonstration workflow with sample specialist profiles that records simulated booking requests in MongoDB to showcase full-stack scheduling.',
  },
];
