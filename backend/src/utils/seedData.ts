import { Advisor } from '../models/Advisor.ts';
import { Article } from '../models/Article.ts';

const INITIAL_ARTICLES = [
  {
    title: 'Building an Emergency Fund Before Investing',
    slug: 'building-an-emergency-fund-before-investing',
    category: 'Investment Basics',
    summary:
      'Why 3 to 6 months of essential household expenses in liquid instruments protects long-term investments from forced withdrawals.',
    readTimeMinutes: 4,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `Before committing capital to market-linked assets, every personal financial plan needs a dedicated emergency reserve. Unexpected medical bills, temporary income disruptions, or urgent family expenses can otherwise force you to sell equity investments during a market downturn.

A practical rule of thumb for Indian households is setting aside 3 to 6 months of essential monthly expenses—covering rent or home loan EMIs, groceries, utilities, insurance premiums, and school fees.

Where to hold your emergency reserve:
1. High-liquidity savings accounts or sweep-in Fixed Deposits that allow instant redemption without steep penalties.
2. Short-duration liquid mutual funds for surplus buffers once your immediate cash account covers 1–2 months.

Keep your emergency fund separate from your primary spending account so it is never eroded by routine discretionary purchases, yet accessible within 24 hours when genuinely needed.`,
  },
  {
    title: 'How Fixed Deposits Work and When They Fit Your Plan',
    slug: 'how-fixed-deposits-work',
    category: 'Fixed Deposits',
    summary:
      'Understanding compounding frequency, tenure ladders, premature withdrawal rules, and post-tax return realities for Indian savers.',
    readTimeMinutes: 4,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `Bank Fixed Deposits (FDs) remain one of the most widely understood savings instruments in India because they offer predetermined interest rates and capital predictability.

When choosing an FD, pay attention to three practical factors:
- Compounding Frequency: Quarterly compounding yields a slightly higher effective annual return than annual interest payouts.
- Tenure Laddering: Instead of locking ₹3,00,000 into a single 3-year deposit, splitting it into 1-year, 2-year, and 3-year deposits improves liquidity while capturing medium-term rates.
- Tax Treatment: FD interest is added to your total taxable income and taxed at your slab rate. When inflation is around 5%–6%, a 7% FD may offer modest real post-tax growth—making FDs strongest for short horizons (6 months to 3 years) and capital preservation rather than decades-long wealth creation.`,
  },
  {
    title: 'Mutual Funds and Systematic Investment Plans (SIPs) Explained',
    slug: 'mutual-funds-and-sips-explained',
    category: 'Mutual Funds',
    summary:
      'How pooled funds, rupee-cost averaging, and expense ratios work for salaried and self-employed investors.',
    readTimeMinutes: 5,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `A Mutual Fund pools money from thousands of investors to buy a diversified basket of equities, bonds, or hybrid assets managed by professional fund managers.

Why SIPs fit monthly earners:
A Systematic Investment Plan (SIP) invests a fixed sum—such as ₹5,000 or ₹15,000—on a chosen date each month. When markets dip, the same monthly contribution buys more units; when markets rise, existing units gain value. Over 5 to 10+ years, this habit removes the stress of trying to time market highs and lows.

Key metrics to review before selecting a category:
- Investment Horizon: Equity-oriented mutual funds suit 5+ year horizons, while hybrid or short-duration debt funds fit 2–4 year targets.
- Expense Ratio: Annual fund management fees compound over time; comparing direct plan expense ratios helps preserve long-term returns.
- Diversification: Combining a broad index or flexi-cap fund with debt stability reduces single-sector risk.`,
  },
  {
    title: 'Evaluating Direct Stock Market Investing Responsibly',
    slug: 'evaluating-direct-stock-market-investing',
    category: 'Stock Market',
    summary:
      'What separates long-term equity ownership from short-term speculation, and prerequisites before buying individual shares.',
    readTimeMinutes: 5,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `Direct equity ownership gives you fractional ownership in listed businesses and the potential for significant long-term wealth creation. However, individual stocks can swing 20%–40% during economic slowdowns or sector disruptions.

Checklist before allocating capital to individual stocks:
1. Solid Foundation First: Ensure you have term life/health coverage and an emergency reserve.
2. Long Holding Horizon: Commit only capital you will not need for at least 5 to 7 years.
3. Business Fundamentals: Review revenue consistency, debt-to-equity ratios, cash flows, and competitive moats rather than chasing social media tips.
4. Position Sizing: Avoid concentrating too much capital in a single company or sector; many investors use diversified mutual funds as their core portfolio and direct stocks as a smaller satellite allocation.`,
  },
  {
    title: 'Role of Sovereign and Corporate Bonds in Portfolio Stability',
    slug: 'role-of-bonds-in-portfolio-stability',
    category: 'Bonds',
    summary:
      'How fixed-income bonds generate predictable coupon cash flows and cushion equity volatility.',
    readTimeMinutes: 4,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `Bonds are debt instruments issued by the Government of India, public sector undertakings, or corporations to raise capital. In return, the issuer pays periodic interest (coupons) and returns the face value at maturity.

Why include bonds alongside growth assets:
When stock markets experience sharp corrections, high-grade bonds typically hold steady or appreciate slightly if interest rates fall, reducing the overall emotional stress of watching portfolio values fluctuate.

Things to check before investing in bonds:
- Credit Rating: Sovereign bonds carry negligible default risk, whereas corporate bonds carry varying credit risk indicated by ratings such as AAA or AA.
- Interest Rate Sensitivity: Longer-maturity bonds fluctuate more in secondary-market price when RBI policy rates shift.`,
  },
  {
    title: 'Gold as a Portfolio Hedge Against Inflation',
    slug: 'gold-as-a-portfolio-hedge',
    category: 'Gold',
    summary:
      'Comparing physical jewellery, Gold ETFs, and digital allocations as a 10%–15% portfolio stabilizer.',
    readTimeMinutes: 4,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `Gold has historically served Indian households as both a cultural store of value and a financial hedge during periods of high inflation, geopolitical uncertainty, or rupee depreciation.

From a financial planning perspective, gold is best viewed as a portfolio stabilizer rather than a primary compounding asset because it does not pay dividends or interest.

Practical formats for investors:
- Gold ETFs & Gold Mutual Funds: Offer transparent market pricing, high liquidity, and zero making charges or storage worries.
- Physical Jewellery: Carries making charges (often 8%–20%) and GST, making it less efficient purely as an investment vehicle.

Keeping gold around 5%–15% of long-term asset allocation often provides diversification benefits without sacrificing equity compounding.`,
  },
  {
    title: 'Understanding Risk Appetite vs. Risk Capacity',
    slug: 'risk-appetite-vs-risk-capacity',
    category: 'Risk Management',
    summary:
      'Why emotional comfort with volatility must always be balanced against your income stability, dependents, and time horizon.',
    readTimeMinutes: 4,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `Many investors confuse risk appetite (how much volatility you feel comfortable taking) with risk capacity (how much financial loss your household budget can actually absorb).

For example, a 28-year-old with high risk appetite but zero emergency savings and large monthly obligations has high emotional willingness but low financial capacity. Conversely, someone with 6 months of reserves, steady surplus income, and a 12-year goal has genuine capacity to ride out equity market cycles.

Sound asset allocation respects whichever constraint is tighter—ensuring short-term obligations stay protected while long-term money works efficiently.`,
  },
  {
    title: 'The 50-30-20 Budgeting Framework for Indian Households',
    slug: '50-30-20-budgeting-framework',
    category: 'Financial Planning',
    summary:
      'A practical method to structure needs, lifestyle spending, and systematic monthly savings.',
    readTimeMinutes: 3,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `The 50-30-20 guideline offers a straightforward starting template for monthly take-home income:
- 50% Needs: Housing, groceries, utilities, healthcare, transport, and minimum loan EMIs.
- 30% Lifestyle & Wants: Dining, travel, subscriptions, and discretionary upgrades.
- 20%+ Savings & Investments: Emergency reserves, goal contributions, and long-term SIPs.

In high-cost metro cities, housing may push needs slightly higher; the key discipline is automating your savings transfer on salary day rather than investing only whatever remains at month-end.`,
  },
  {
    title: 'The Mathematics of Compounding and Time in the Market',
    slug: 'mathematics-of-compounding',
    category: 'SIP and Compounding',
    summary:
      'Why starting 5 years earlier often outweighs doubling your monthly contribution later in life.',
    readTimeMinutes: 4,
    authorName: 'WealthWise Editorial Team',
    published: true,
    content: `Compounding occurs when investment returns begin generating returns of their own. In the early years of an investment plan, most of your corpus comes from your own contributions. In later years, annual growth on the accumulated base begins to exceed what you contribute each year.

Consider an illustrative ₹10,000 monthly SIP assuming a 12% illustrative annual return:
- Over 10 years (₹12,00,000 invested), illustrative value reaches roughly ₹23.2 lakh.
- Over 20 years (₹24,00,000 invested), illustrative value crosses ₹99.9 lakh—nearly four times the principal invested.

Consistency and horizon are the two variables most within an investor's control.`,
  },
];

const INITIAL_ADVISORS = [
  {
    name: 'Ananya Mehta',
    specialization: 'Goal-Based Financial Planning & Mutual Funds',
    experienceYears: 11,
    bio: 'Focuses on household cash-flow structuring, emergency reserves, and disciplined SIP goal mapping for young professionals and families. (Demonstration Profile)',
    avatarUrl: '/src/assets/images/advisor_ananya_mehta_1796283509759.jpg',
    availableSlots: ['10:00 AM', '11:30 AM', '04:00 PM', '05:30 PM'],
    isDemoProfile: true,
    active: true,
  },
  {
    name: 'Rohan Kulkarni',
    specialization: 'Asset Allocation & Portfolio Risk Management',
    experienceYears: 14,
    bio: 'Specializes in balancing equity growth exposure with fixed-income stability and tax-aware portfolio construction across life stages. (Demonstration Profile)',
    avatarUrl: '/src/assets/images/advisor_rohan_kulkarni_1796283511716.jpg',
    availableSlots: ['09:30 AM', '01:00 PM', '03:30 PM', '06:00 PM'],
    isDemoProfile: true,
    active: true,
  },
  {
    name: 'Vikram Nair',
    specialization: 'Fixed Income, Bonds & Retirement Readiness',
    experienceYears: 18,
    bio: 'Guides conservative and pre-retirement savers on capital preservation, FD laddering, sovereign bonds, and inflation-aware income planning. (Demonstration Profile)',
    avatarUrl: '/src/assets/images/advisor_vikram_nair_1796283512410.jpg',
    availableSlots: ['10:30 AM', '12:00 PM', '02:30 PM', '04:30 PM'],
    isDemoProfile: true,
    active: true,
  },
];

export async function seedInitialContent(): Promise<void> {
  const articleCount = await Article.countDocuments();
  if (articleCount === 0) {
    await Article.insertMany(INITIAL_ARTICLES);
  } else {
    await Article.updateMany(
      { authorName: 'SmartInvest Editorial Team' },
      { $set: { authorName: 'WealthWise Editorial Team' } }
    );
  }

  const advisorCount = await Advisor.countDocuments();
  if (advisorCount === 0) {
    await Advisor.insertMany(INITIAL_ADVISORS);
  }
}
