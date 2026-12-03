import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { api } from '../services/api';
import { DisclaimerBar, InlineAlert, PageHeader, Surface } from '../components/ui';

interface AssetBenchmark {
  assetClass: string;
  volatilityIndex: number; // 1-10 illustrative scale
  illustrativeReturnPct: number;
  riskCategory: string;
  horizon: string;
  liquidity: string;
}

const BENCHMARK_ASSETS: AssetBenchmark[] = [
  {
    assetClass: 'Fixed Deposits',
    volatilityIndex: 1.5,
    illustrativeReturnPct: 7.0,
    riskCategory: 'Low',
    horizon: '6m – 3y',
    liquidity: 'High',
  },
  {
    assetClass: 'Bonds',
    volatilityIndex: 3.0,
    illustrativeReturnPct: 7.8,
    riskCategory: 'Low-Moderate',
    horizon: '2 – 5y',
    liquidity: 'Moderate',
  },
  {
    assetClass: 'Gold',
    volatilityIndex: 5.2,
    illustrativeReturnPct: 8.5,
    riskCategory: 'Moderate',
    horizon: '3 – 8y',
    liquidity: 'High (ETF)',
  },
  {
    assetClass: 'Mutual Funds',
    volatilityIndex: 6.8,
    illustrativeReturnPct: 11.5,
    riskCategory: 'Moderate',
    horizon: '3 – 10+y',
    liquidity: 'Moderate-High',
  },
  {
    assetClass: 'Stock Market',
    volatilityIndex: 9.0,
    illustrativeReturnPct: 14.0,
    riskCategory: 'High',
    horizon: '5 – 15+y',
    liquidity: 'High (Market Hours)',
  },
];

const ALLOCATION_MODELS: Record<'Low' | 'Moderate' | 'High', Array<{ name: string; pct: number }>> = {
  Low: [
    { name: 'Fixed Deposits', pct: 45 },
    { name: 'Bonds', pct: 30 },
    { name: 'Gold', pct: 10 },
    { name: 'Mutual Funds', pct: 15 },
    { name: 'Stock Market', pct: 0 },
  ],
  Moderate: [
    { name: 'Fixed Deposits', pct: 15 },
    { name: 'Bonds', pct: 20 },
    { name: 'Gold', pct: 10 },
    { name: 'Mutual Funds', pct: 40 },
    { name: 'Stock Market', pct: 15 },
  ],
  High: [
    { name: 'Fixed Deposits', pct: 10 },
    { name: 'Bonds', pct: 10 },
    { name: 'Gold', pct: 10 },
    { name: 'Mutual Funds', pct: 35 },
    { name: 'Stock Market', pct: 35 },
  ],
};

const COLORS = ['#0F2942', '#0F766E', '#D97706', '#0284C7', '#334155'];

export function ComparisonPage() {
  const [riskView, setRiskView] = useState<'Low' | 'Moderate' | 'High'>('Moderate');
  const [userScores, setUserScores] = useState<Array<{ assetClass: string; suitabilityScore: number }>>([]);

  useEffect(() => {
    Promise.all([api.get('/financial-profile'), api.get('/recommendations/latest')])
      .then(([profRes, recRes]) => {
        const risk = profRes.data?.profile?.riskAppetite;
        if (risk === 'Low' || risk === 'Moderate' || risk === 'High') {
          setRiskView(risk);
        }
        const scores = recRes.data?.recommendation?.allScores;
        if (Array.isArray(scores)) {
          setUserScores(scores);
        }
      })
      .catch(() => {});
  }, []);

  const allocationData = ALLOCATION_MODELS[riskView].filter((a) => a.pct > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Risk vs. Return & Asset Comparison"
        description="Explore illustrative risk-return trade-offs, investment horizons, and sample allocation mixes across all five supported asset classes."
      />

      <InlineAlert
        type="info"
        message="Demonstration Benchmarks: Charts below use illustrative long-term Indian market assumptions for educational comparison—not live market prices or guaranteed yields."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Risk vs Return Scatter */}
        <Surface className="lg:col-span-7 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Illustrative Risk vs. Return Spectrum
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            X-axis: Relative Volatility (1–10 scale) · Y-axis: Illustrative Annual Return (%)
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 15, right: 20, bottom: 15, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  dataKey="volatilityIndex"
                  name="Volatility"
                  domain={[0, 10]}
                  tick={{ fontSize: 12, fill: '#475569' }}
                />
                <YAxis
                  type="number"
                  dataKey="illustrativeReturnPct"
                  name="Illustrative Return %"
                  domain={[4, 16]}
                  unit="%"
                  tick={{ fontSize: 12, fill: '#475569' }}
                />
                <ZAxis range={[120, 120]} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(value: unknown, name?: unknown) => [
                    name === 'Volatility' ? `${value} / 10` : `${value}% p.a.`,
                    String(name ?? ''),
                  ]}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.assetClass || 'Asset Class'
                  }
                />
                <Scatter name="Asset Classes" data={BENCHMARK_ASSETS} fill="#0F766E">
                  {BENCHMARK_ASSETS.map((entry, idx) => (
                    <Cell key={entry.assetClass} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
            {BENCHMARK_ASSETS.map((a, idx) => (
              <span key={a.assetClass}>
                <span
                  className="inline-block w-2.5 h-2.5 rounded-sm mr-1.5 align-middle"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
                {a.assetClass} ({a.illustrativeReturnPct}%)
              </span>
            ))}
          </div>
        </Surface>

        {/* Illustrative Asset Allocation */}
        <Surface className="lg:col-span-5 p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Sample Allocation Mix
            </h2>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['Low', 'Moderate', 'High'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setRiskView(tier)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                    riskView === tier ? 'bg-white text-[#0F2942] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocationData}
                  dataKey="pct"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={82}
                  paddingAngle={2}
                >
                  {allocationData.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: unknown) => `${val}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="divide-y divide-slate-200 text-xs mt-2">
            {allocationData.map((item, idx) => (
              <div key={item.name} className="py-1.5 flex items-center justify-between">
                <span className="text-slate-700">
                  <span
                    className="inline-block w-2 h-2 rounded-sm mr-2"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {item.pct}%
                </span>
              </div>
            ))}
          </div>
        </Surface>
      </div>

      {/* User Suitability Score Chart (if generated) */}
      {userScores.length > 0 && (
        <Surface className="p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
            Your Latest Suitability Score Comparison
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userScores} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="assetClass" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar
                  dataKey="suitabilityScore"
                  name="Suitability Score"
                  fill="#0F2942"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>
      )}

      {/* Horizon & Risk Explanation Table */}
      <Surface className="p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
          Investment Horizon & Risk Tier Guide
        </h2>
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-3 px-4">Asset Class</th>
                <th className="py-3 px-4">Risk Category</th>
                <th className="py-3 px-4">Suggested Horizon</th>
                <th className="py-3 px-4">Liquidity Profile</th>
                <th className="py-3 px-4 text-right">Illustrative Return</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {BENCHMARK_ASSETS.map((row) => (
                <tr key={row.assetClass}>
                  <td className="py-3 px-4 font-medium text-slate-900">{row.assetClass}</td>
                  <td className="py-3 px-4 text-slate-700">{row.riskCategory}</td>
                  <td className="py-3 px-4 text-slate-600">{row.horizon}</td>
                  <td className="py-3 px-4 text-slate-600">{row.liquidity}</td>
                  <td className="py-3 px-4 text-right font-mono text-slate-900 tabular-nums">
                    {row.illustrativeReturnPct}% p.a.
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Surface>

      <DisclaimerBar />
    </div>
  );
}
