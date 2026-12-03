import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, CalendarClock, Compass, Target, UserCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { extractApiError, formatINR, formatShortDate } from '../utils/formatters';
import {
  Button,
  DisclaimerBar,
  InlineAlert,
  LoadingBlock,
  PageHeader,
  Surface,
} from '../components/ui';

interface DashboardData {
  profile: {
    age: number;
    occupation?: string;
    monthlyIncome: number;
    monthlyExpenses: number;
    existingSavings: number;
    existingInvestments: number;
    monthlyInvestableAmount: number;
    riskAppetite: string;
    investmentHorizonYears: number;
    primaryGoal: string;
  } | null;
  health: {
    overallScore: number;
    category: string;
    savingsRatePct: number;
    expenseToIncomeRatioPct: number;
    monthlyInvestableSurplus: number;
    emergencyRunwayMonths: number;
    positiveIndicators: string[];
    improvementAreas: string[];
  } | null;
  recommendation: {
    createdAt: string;
    topRecommendations: Array<{
      rank: number;
      assetClass: string;
      suitabilityScore: number;
      riskLevel: string;
      illustrativeReturnRange: string;
      explanation: string;
    }>;
    allScores: Array<{
      assetClass: string;
      suitabilityScore: number;
      riskLevel: string;
    }>;
  } | null;
  goals: Array<{
    id: string;
    title: string;
    category: string;
    targetAmount: number;
    currentSavedAmount: number;
    monthlyContribution: number;
    progressPct: number;
    estimatedMonthsRemaining: number | null;
    targetDate: string;
  }>;
  articles: Array<{
    _id: string;
    title: string;
    slug: string;
    category: string;
    readTimeMinutes: number;
  }>;
  bookingsCount: number;
}

export function DashboardPage() {
  const { user, lastDemoCredentials } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [profRes, healthRes, recRes, goalsRes, learnRes, bookRes] = await Promise.all([
        api.get('/financial-profile'),
        api.get('/financial-health'),
        api.get('/recommendations/latest'),
        api.get('/goals'),
        api.get('/learning'),
        api.get('/bookings'),
      ]);
      setData({
        profile: profRes.data?.profile || null,
        health: healthRes.data?.report || null,
        recommendation: recRes.data?.recommendation || null,
        goals: goalsRes.data?.goals || [],
        articles: (learnRes.data?.articles || []).slice(0, 3),
        bookingsCount: (bookRes.data?.bookings || []).length,
      });
    } catch (err) {
      setError(extractApiError(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleQuickGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await api.post('/recommendations/generate');
      setData((prev) => (prev ? { ...prev, recommendation: res.data.recommendation } : prev));
    } catch (err) {
      setError(extractApiError(err, 'Could not refresh recommendations from Python service.'));
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Welcome, ${user?.name || 'Member'}`} />
        <LoadingBlock rows={5} />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Financial Overview" />
        <InlineAlert type="error" message={error} />
      </div>
    );
  }

  const profile = data?.profile;
  const health = data?.health;
  const recommendation = data?.recommendation;
  const goals = data?.goals || [];
  const articles = data?.articles || [];

  const totalGoalSaved = goals.reduce((acc, g) => acc + g.currentSavedAmount, 0);
  const totalGoalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const overallGoalPct =
    totalGoalTarget > 0 ? Math.min(100, Math.round((totalGoalSaved / totalGoalTarget) * 100)) : 0;

  const monthlySurplus = profile
    ? Math.max(0, profile.monthlyIncome - profile.monthlyExpenses)
    : 0;
  const unallocatedSurplus = profile
    ? Math.max(0, monthlySurplus - profile.monthlyInvestableAmount)
    : 0;

  const cashflowChartData = profile
    ? [
        { label: 'Income', amount: profile.monthlyIncome, fill: '#0F2942' },
        { label: 'Expenses', amount: profile.monthlyExpenses, fill: '#64748B' },
        { label: 'Investable', amount: profile.monthlyInvestableAmount, fill: '#0F766E' },
        { label: 'Buffer', amount: unallocatedSurplus, fill: '#0284C7' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name}`}
        description="Your consolidated personal financial planning workspace: cash-flow ratios, health benchmark, Python suitability ranking, and active goal milestones."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {profile && (
              <Button variant="outline" size="sm" onClick={handleQuickGenerate} disabled={generating}>
                {generating ? 'Scoring...' : 'Refresh Recommendations'}
              </Button>
            )}
            <Link
              to="/app/profile"
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap"
            >
              <span>{profile ? 'Edit Profile' : 'Complete Profile'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        }
      />

      {error && <InlineAlert type="error" message={error} />}

      {lastDemoCredentials && user?.email === lastDemoCredentials.email && (
        <InlineAlert
          type="info"
          title="Active Demo User Session"
          message={`Signed in as ${lastDemoCredentials.email} (temporary password for this demo session: ${lastDemoCredentials.temporaryPassword}). You can edit any profile figures, run calculations, add goals, or switch to the Administrator setup from the sign-in screen.`}
        />
      )}

      {!profile ? (
        <div className="space-y-6">
          <Surface className="p-6 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-[#0F2942]">
              Get started in three steps
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Complete your financial profile to unlock your Health Score, cash-flow visualization,
              and Python asset-class suitability ranking.
            </p>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                <span className="font-mono text-xs font-semibold text-teal-800">01.</span>
                <p className="mt-1 font-medium text-slate-900">Save Financial Profile</p>
                <p className="mt-1 text-xs text-slate-600">
                  Enter monthly income, expenses, reserves, risk tolerance, and horizon.
                </p>
                <Link
                  to="/app/profile"
                  className="mt-3 inline-block text-xs font-medium text-[#0F2942] hover:underline"
                >
                  Open Profile Form →
                </Link>
              </div>
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                <span className="font-mono text-xs font-semibold text-teal-800">02.</span>
                <p className="mt-1 font-medium text-slate-900">Define Savings Goals</p>
                <p className="mt-1 text-xs text-slate-600">
                  Track milestones such as Emergency Reserve, Home Down Payment, or Education.
                </p>
                <Link
                  to="/app/goals"
                  className="mt-3 inline-block text-xs font-medium text-[#0F2942] hover:underline"
                >
                  Add First Goal →
                </Link>
              </div>
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
                <span className="font-mono text-xs font-semibold text-teal-800">03.</span>
                <p className="mt-1 font-medium text-slate-900">Explore Calculators</p>
                <p className="mt-1 text-xs text-slate-600">
                  Model SIP, Fixed Deposit, and Compound Interest outcomes in INR.
                </p>
                <Link
                  to="/app/calculators"
                  className="mt-3 inline-block text-xs font-medium text-[#0F2942] hover:underline"
                >
                  Open Calculators →
                </Link>
              </div>
            </div>
          </Surface>
        </div>
      ) : (
        <>
          {/* Quick Actions Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              to="/app/profile"
              className="flex items-center gap-2.5 px-4 py-3 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <UserCheck className="w-4 h-4 text-teal-800 shrink-0" aria-hidden="true" />
              <span className="truncate">Update Cash Flow</span>
            </Link>
            <Link
              to="/app/recommendations"
              className="flex items-center gap-2.5 px-4 py-3 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <Compass className="w-4 h-4 text-teal-800 shrink-0" aria-hidden="true" />
              <span className="truncate">Suitability Report</span>
            </Link>
            <Link
              to="/app/goals"
              className="flex items-center gap-2.5 px-4 py-3 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <Target className="w-4 h-4 text-teal-800 shrink-0" aria-hidden="true" />
              <span className="truncate">Track Goals ({goals.length})</span>
            </Link>
            <Link
              to="/app/calculators"
              className="flex items-center gap-2.5 px-4 py-3 bg-white border border-slate-200 rounded-lg text-xs sm:text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <Calculator className="w-4 h-4 text-teal-800 shrink-0" aria-hidden="true" />
              <span className="truncate">SIP & FD Calculators</span>
            </Link>
          </div>

          {/* 4-column Summary Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Surface className="p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Financial Health Score</span>
                <span className="font-medium text-teal-800">{health?.category || 'Pending'}</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-[#0F2942] tabular-nums">
                {health ? `${health.overallScore} / 100` : '—'}
              </p>
              {health && (
                <div className="mt-3 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-700 rounded-full"
                    style={{ width: `${health.overallScore}%` }}
                  />
                </div>
              )}
              <Link
                to="/app/health"
                className="mt-3 inline-block text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Inspect 5-pillar breakdown →
              </Link>
            </Surface>

            <Surface className="p-5">
              <p className="text-xs text-slate-500">Monthly Surplus & Savings Rate</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {formatINR(monthlySurplus)}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {health ? `${health.savingsRatePct}% savings rate` : '—'} ·{' '}
                {formatINR(profile.monthlyExpenses)} expenses
              </p>
              <p className="mt-3 text-xs text-slate-500 tabular-nums">
                Emergency runway: {health ? `${health.emergencyRunwayMonths} months` : '—'}
              </p>
            </Surface>

            <Surface className="p-5">
              <p className="text-xs text-slate-500">Investable Capacity & Horizon</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-teal-800 tabular-nums">
                {formatINR(profile.monthlyInvestableAmount)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {profile.riskAppetite} Risk · {profile.investmentHorizonYears} yr horizon
              </p>
              <p className="mt-3 text-xs text-slate-500 truncate">
                Primary goal: {profile.primaryGoal}
              </p>
            </Surface>

            <Surface className="p-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Goal Funding Progress</span>
                <span className="font-mono font-medium text-slate-800 tabular-nums">
                  {overallGoalPct}%
                </span>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {formatINR(totalGoalSaved)}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                of {formatINR(totalGoalTarget)} across {goals.length} goal
                {goals.length === 1 ? '' : 's'}
              </p>
              <Link
                to="/app/goals"
                className="mt-3 inline-block text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Record contribution →
              </Link>
            </Surface>
          </div>

          {/* Personalized Insights + Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Surface className="lg:col-span-6 p-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Monthly Cash Flow Allocation
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Income vs living expenses, planned investments, and unallocated buffer
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {formatINR(profile.monthlyIncome)}/mo
                </span>
              </div>
              <div className="mt-4 h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={cashflowChartData}
                    margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis
                      tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                      tick={{ fontSize: 12, fill: '#475569' }}
                    />
                    <Tooltip formatter={(val: unknown) => formatINR(Number(val))} />
                    <Bar dataKey="amount" name="Amount" radius={[4, 4, 0, 0]}>
                      {cashflowChartData.map((entry) => (
                        <Cell key={entry.label} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Surface>

            <Surface className="lg:col-span-6 p-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Asset Suitability Comparison
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Python engine 0–100 score across all 5 asset classes
                  </p>
                </div>
                <Link
                  to="/app/comparison"
                  className="text-xs font-medium text-teal-800 hover:underline whitespace-nowrap"
                >
                  Risk vs Return →
                </Link>
              </div>
              {recommendation && recommendation.allScores?.length > 0 ? (
                <div className="mt-4 h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={recommendation.allScores}
                      margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="assetClass" tick={{ fontSize: 11, fill: '#475569' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip />
                      <Bar
                        dataKey="suitabilityScore"
                        name="Suitability Score"
                        fill="#0F766E"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-56 flex flex-col items-center justify-center text-center px-4">
                  <p className="text-sm text-slate-600">
                    Generate your recommendation report to compare suitability scores across all 5
                    asset classes.
                  </p>
                  <Button
                    size="sm"
                    className="mt-4"
                    onClick={handleQuickGenerate}
                    disabled={generating}
                  >
                    {generating ? 'Running Engine...' : 'Score My Profile Now'}
                  </Button>
                </div>
              )}
            </Surface>
          </div>

          {/* Personalized Insights Banner */}
          {health && (
            <Surface className="p-6">
              <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
                Personalized Financial Guidance
              </h2>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-xs font-semibold text-teal-800 mb-2">What Is Working Well</p>
                  <ul className="space-y-1.5 text-slate-700 list-disc list-inside">
                    {health.positiveIndicators.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-800 mb-2">
                    Priority Next Actions
                  </p>
                  <ul className="space-y-1.5 text-slate-700 list-disc list-inside">
                    {health.improvementAreas.length > 0 ? (
                      health.improvementAreas.map((item, idx) => <li key={idx}>{item}</li>)
                    ) : (
                      <li>
                        Your cash flow and emergency buffer are well balanced. Revisit your goals
                        every quarter or whenever income changes.
                      </li>
                    )}
                    {unallocatedSurplus >= 5000 && (
                      <li>
                        You have {formatINR(unallocatedSurplus)}/month in unallocated surplus
                        beyond your current investable target that could accelerate goal timelines.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </Surface>
          )}

          {/* Recommendations + Goals Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Surface className="lg:col-span-7 p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Top 3 Recommended Asset Classes
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {recommendation
                      ? `Scored ${formatShortDate(recommendation.createdAt)} by Python recommendation service`
                      : 'Not generated yet for your current profile'}
                  </p>
                </div>
                <Link
                  to="/app/recommendations"
                  className="text-xs font-medium text-teal-800 hover:underline whitespace-nowrap"
                >
                  {recommendation ? 'Full Report →' : 'Generate Now →'}
                </Link>
              </div>

              {recommendation ? (
                <div className="divide-y divide-slate-200 mt-2">
                  {recommendation.topRecommendations.map((item) => (
                    <div key={item.assetClass} className="py-4 first:pt-3 last:pb-1">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <span className="font-mono text-xs text-slate-500 mr-2">
                            0{item.rank}.
                          </span>
                          <span className="font-medium text-slate-900">{item.assetClass}</span>
                          <span className="text-xs text-slate-500 ml-2">
                            · {item.riskLevel} Risk · {item.illustrativeReturnRange}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-semibold text-teal-800 tabular-nums shrink-0">
                          {item.suitabilityScore}/100
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-sm text-slate-600">
                    Your profile is ready. Run the Python suitability engine to inspect your top 3
                    asset classes.
                  </p>
                  <Button
                    size="sm"
                    className="mt-4"
                    onClick={handleQuickGenerate}
                    disabled={generating}
                  >
                    {generating ? 'Generating...' : 'Generate Recommendations'}
                  </Button>
                </div>
              )}
            </Surface>

            <Surface className="lg:col-span-5 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Active Goal Milestones
                  </h2>
                  <Link
                    to="/app/goals"
                    className="text-xs font-medium text-teal-800 hover:underline whitespace-nowrap"
                  >
                    Manage All →
                  </Link>
                </div>

                {goals.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-sm text-slate-600">No financial goals added yet.</p>
                    <Link
                      to="/app/goals"
                      className="mt-3 inline-block text-xs font-medium text-teal-800 hover:underline"
                    >
                      Create your first goal →
                    </Link>
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    {goals.slice(0, 3).map((g) => (
                      <div key={g.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-slate-900 truncate pr-2">
                            {g.title}
                          </span>
                          <span className="font-mono text-xs text-teal-800 font-semibold tabular-nums shrink-0">
                            {g.progressPct}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-700 rounded-full"
                            style={{ width: `${Math.min(100, g.progressPct)}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatINR(g.currentSavedAmount)} / {formatINR(g.targetAmount)} ·{' '}
                          {g.estimatedMonthsRemaining === 0
                            ? 'Completed'
                            : g.estimatedMonthsRemaining
                              ? `~${g.estimatedMonthsRemaining} mo left`
                              : `Target ${formatShortDate(g.targetDate)}`}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  Demo Advisor Bookings: <strong className="font-mono">{data?.bookingsCount || 0}</strong>
                </span>
                <Link
                  to="/app/advisors"
                  className="inline-flex items-center gap-1 font-medium text-teal-800 hover:underline"
                >
                  <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Book Demo Slot</span>
                </Link>
              </div>
            </Surface>
          </div>
        </>
      )}

      {/* Recommended Learning */}
      {articles.length > 0 && (
        <Surface className="p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Recommended Reading
            </h2>
            <Link to="/app/learn" className="text-xs font-medium text-teal-800 hover:underline">
              Browse Learning Center →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
            {articles.map((article) => (
              <Link
                key={article._id}
                to={`/app/learn/${article.slug}`}
                className="p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <p className="text-xs text-slate-500">
                  {article.category} · {article.readTimeMinutes} min read
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 leading-snug">
                  {article.title}
                </p>
              </Link>
            ))}
          </div>
        </Surface>
      )}

      <DisclaimerBar />
    </div>
  );
}
