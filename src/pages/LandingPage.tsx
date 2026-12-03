import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DisclaimerBar } from '../components/ui';

import {
  ASSET_CLASS_OVERVIEW,
  FAQS,
  FEATURE_TABS,
  WORKFLOW_STEPS,
} from '../data/landingContent';

interface ArticleSummary {
  _id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  readTimeMinutes: number;
}

export function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [activeFeatureId, setActiveFeatureId] = useState<string>('scoring');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    let active = true;
    api
      .get('/learning')
      .then((res) => {
        if (active && Array.isArray(res.data?.articles)) {
          setArticles(res.data.articles.slice(0, 3));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const workspacePath = user?.role === 'admin' ? '/admin' : '/app/dashboard';
  const activeFeature = FEATURE_TABS.find((f) => f.id === activeFeatureId) || FEATURE_TABS[0];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-xs font-medium text-teal-800 tracking-wide">
                WealthWise · Make Smarter Financial Decisions.
              </p>
              <h1
                className="mt-3 font-display font-bold text-[#0F2942] leading-[1.12]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Evaluate your financial readiness before choosing where to invest.
              </h1>
              <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                WealthWise helps Indian households measure monthly surplus, assess emergency
                reserves, compare five core asset classes, and review deterministic educational
                recommendations grounded in your real cash flow.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={isAuthenticated ? workspacePath : '/register'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{isAuthenticated ? 'Go to Workspace' : 'Create Free Plan'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                {!isAuthenticated && (
                  <Link
                    to="/login"
                    className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Sign In or Try Demo
                  </Link>
                )}
              </div>
              <p className="mt-5 text-xs text-slate-500">
                No bank credentials required · Transparent rule-based scoring · Illustrative INR projections
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] rounded-lg border border-slate-200 overflow-hidden bg-slate-100">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_financial_planning_1796283511539.jpg"
                    alt="Minimalist financial planning desk displaying portfolio growth charts and ledger"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col justify-between p-6 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-700">
                    <span className="text-xs font-medium text-slate-500">
                      WealthWise Planning Model
                    </span>
                    <div className="space-y-2">
                      <p className="font-display text-lg font-semibold text-[#0F2942]">
                        Structured Allocation
                      </p>
                      <p className="text-xs text-slate-600">
                        Fixed Deposits · Bonds · Gold · Mutual Funds · Equities
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Benefits (Asymmetric Bento) */}
      <section id="benefits" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F2942]">
            Designed for clarity, discipline, and honest financial math
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Most investors jump straight to asset selection without checking emergency liquidity or
            cash-flow capacity. WealthWise structures the full planning sequence.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-teal-800">Core Principle · Capacity Before Risk</p>
              <h3 className="mt-2 font-display text-xl font-semibold text-slate-900">
                Suitability rules adapt to your real household buffer
              </h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Selecting &ldquo;High Risk&rdquo; is not enough on its own. Our Python suitability
                engine checks whether your existing savings cover at least 3 to 6 months of monthly
                expenses and whether your monthly surplus supports long-term volatility—protecting
                short-term stability first.
              </p>
            </div>
            <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="font-semibold text-slate-900">Deterministic Output</p>
                <p className="mt-1 text-slate-500">Same profile always yields consistent scores.</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">INR-Native Assumptions</p>
                <p className="mt-1 text-slate-500">Built for Indian FDs, SIPs, Bonds, and Gold.</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">Zero Hidden Bias</p>
                <p className="mt-1 text-slate-500">No commissions, ads, or product sales.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <p className="text-xs font-medium text-teal-800">Privacy-First Planning</p>
              <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                No bank logins, OTPs, or PAN required
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Evaluate your finances using self-reported monthly figures—keeping sensitive
                banking and brokerage credentials completely out of scope.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6">
              <p className="text-xs font-medium text-teal-800">Educational Transparency</p>
              <h3 className="mt-1.5 font-display text-base font-semibold text-slate-900">
                Every score shows its exact reasoning
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Inspect advantages, disadvantages, illustrative return ranges, and factor weights
                behind every asset class recommendation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F2942]">
              How WealthWise works in four steps
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              From raw monthly budget inputs to ranked asset recommendations and goal milestones.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-slate-50/70 border border-slate-200 rounded-lg p-6 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-sm font-semibold text-teal-800">{step.num}</span>
                  <h3 className="mt-3 font-display text-base font-semibold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features Interactive Showcase */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F2942]">
              Key capabilities inside your workspace
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Explore the integrated planning tools backed by MongoDB persistence and our Python
              scoring microservice.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
            {FEATURE_TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveFeatureId(item.id)}
                className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeFeatureId === item.id
                    ? 'bg-white text-[#0F2942] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <h3 className="font-display text-xl font-semibold text-slate-900">
              {activeFeature.headline}
            </h3>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {activeFeature.description}
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-700 list-disc list-inside">
              {activeFeature.bullets.map((b, idx) => (
                <li key={idx} className="leading-relaxed">
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 border-t border-slate-200 flex items-center gap-4">
              <Link
                to={isAuthenticated ? workspacePath : '/login'}
                className="text-sm font-medium text-teal-800 hover:underline"
              >
                {isAuthenticated ? 'Open in Workspace →' : 'Try in Demo Workspace →'}
              </Link>
            </div>
          </div>

          {/* Illustrative Workspace Snapshot */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Illustrative Workspace Snapshot</p>
                <p className="font-display text-base font-semibold text-slate-900">
                  Sample Profile: Age 31 · Moderate Risk · 10-Year Horizon
                </p>
              </div>
              <span className="font-mono text-xs text-teal-800 font-medium">Sample Output</span>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 bg-slate-50 rounded-md border border-slate-200/70">
                <p className="text-xs text-slate-500">Health Score</p>
                <p className="mt-1 font-mono text-lg font-semibold text-[#0F2942] tabular-nums">
                  86 / 100
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-md border border-slate-200/70">
                <p className="text-xs text-slate-500">Monthly Surplus</p>
                <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  ₹73,000
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-md border border-slate-200/70">
                <p className="text-xs text-slate-500">Savings Rate</p>
                <p className="mt-1 font-mono text-lg font-semibold text-teal-800 tabular-nums">
                  58.4%
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-md border border-slate-200/70">
                <p className="text-xs text-slate-500">Emergency Buffer</p>
                <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  8.1 mo
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs font-medium text-slate-500 mb-3">
                Ranked Suitability Output (Python Engine)
              </p>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-900">01. Mutual Funds</span>
                  <span className="text-xs text-slate-500">Moderate Risk · 3–10+ yrs</span>
                  <span className="font-mono text-sm font-semibold text-teal-800 tabular-nums">
                    93.2 / 100
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-900">02. Bonds</span>
                  <span className="text-xs text-slate-500">Low-Moderate Risk · 2–5 yrs</span>
                  <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums">
                    80.5 / 100
                  </span>
                </div>
                <div className="px-4 py-3 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-900">03. Gold</span>
                  <span className="text-xs text-slate-500">Moderate Risk · 3–8 yrs</span>
                  <span className="font-mono text-sm font-semibold text-slate-800 tabular-nums">
                    77.4 / 100
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Asset Classes Table */}
      <section id="asset-classes" className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F2942]">
                Five core investment options compared
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                Every profile is evaluated across all five asset classes. Return ranges below are
                illustrative educational benchmarks, not forecasts or guarantees.
              </p>
            </div>
            <Link
              to="/calculators"
              className="text-sm font-medium text-teal-800 hover:underline whitespace-nowrap shrink-0"
            >
              Try SIP & FD Calculators →
            </Link>
          </div>

          <div className="mt-8 overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Asset Class</th>
                  <th className="py-3 px-4">Risk Tier</th>
                  <th className="py-3 px-4">Typical Horizon</th>
                  <th className="py-3 px-4">Liquidity</th>
                  <th className="py-3 px-4">Illustrative Return</th>
                  <th className="py-3 px-4">Primary Role in Plan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {ASSET_CLASS_OVERVIEW.map((asset) => (
                  <tr key={asset.name} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {asset.name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">{asset.risk}</td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">{asset.horizon}</td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {asset.liquidity}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                      {asset.illustrativeReturn}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{asset.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Financial Planning Guidance + Learning Center */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div className="bg-[#0F2942] text-white rounded-lg p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium text-teal-300">Financial Planning Guidance</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                Three practical rules before committing long-term capital
              </h2>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm text-slate-200">
                <div>
                  <p className="font-semibold text-white">1. Build 3–6 Months Runway</p>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    Keep essential living expenses liquid in savings or sweep-in FDs so emergencies
                    never force early equity withdrawals.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">2. Match Horizon to Volatility</p>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    Short goals under 3 years belong in fixed-income instruments; 5+ year horizons
                    can absorb equity fluctuations.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-white">3. Automate Monthly Surplus</p>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    Commit a realistic monthly SIP amount within your net surplus rather than
                    waiting for leftover cash at month-end.
                  </p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link
                to={isAuthenticated ? workspacePath : '/login'}
                className="px-5 py-2.5 text-sm font-medium text-[#0F2942] bg-white rounded-lg hover:bg-slate-100 transition-colors text-center whitespace-nowrap"
              >
                {isAuthenticated ? 'Open Your Dashboard' : 'Try Interactive Demo'}
              </Link>
              <Link
                to="/calculators"
                className="px-5 py-2.5 text-sm font-medium text-white border border-slate-500 rounded-lg hover:bg-white/10 transition-colors text-center whitespace-nowrap"
              >
                Explore Calculators
              </Link>
            </div>
          </div>
        </div>

        {/* Financial Education Preview */}
        {articles.length > 0 && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0F2942]">
                  Financial Learning Center
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Clear, beginner-friendly guides on budgeting, compounding, and risk capacity.
                </p>
              </div>
              <Link
                to="/learn"
                className="text-sm font-medium text-teal-800 hover:underline whitespace-nowrap"
              >
                Browse All Guides →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
              {articles.map((article) => (
                <Link
                  key={article._id}
                  to={`/learn/${article.slug}`}
                  className="bg-white hover:border-slate-300 border border-slate-200 rounded-lg p-6 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTimeMinutes} min read</span>
                    </div>
                    <h3 className="mt-2 font-display text-base font-semibold text-slate-900 leading-snug">
                      {article.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {article.summary}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-medium text-teal-800">Read guide →</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F2942] text-center">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm text-slate-600 text-center">
            Answers on methodology, data privacy, and educational scope.
          </p>

          <div className="mt-10 divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-medium text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-12">
            <DisclaimerBar />
          </div>
        </div>
      </section>
    </div>
  );
}
