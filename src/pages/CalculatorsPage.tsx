import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import { extractApiError, formatINR } from '../utils/formatters';
import { Button, DisclaimerBar, InlineAlert, PageHeader, Surface } from '../components/ui';

type CalcTab = 'sip' | 'fd' | 'compound';
type Freq = 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';

interface SchedulePoint {
  year: number;
  invested?: number;
  principal?: number;
  value: number;
}

export function CalculatorsPage({ embedded = false }: { embedded?: boolean }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as CalcTab) || 'sip';
  const [tab, setTab] = useState<CalcTab>(
    ['sip', 'fd', 'compound'].includes(initialTab) ? initialTab : 'sip'
  );

  // SIP inputs
  const [sipMonthly, setSipMonthly] = useState(10000);
  const [sipRate, setSipRate] = useState(12);
  const [sipYears, setSipYears] = useState(10);

  // FD inputs
  const [fdPrincipal, setFdPrincipal] = useState(200000);
  const [fdRate, setFdRate] = useState(7.1);
  const [fdYears, setFdYears] = useState(3);
  const [fdFreq, setFdFreq] = useState<Freq>('quarterly');

  // Compound inputs
  const [compPrincipal, setCompPrincipal] = useState(150000);
  const [compRate, setCompRate] = useState(9);
  const [compYears, setCompYears] = useState(8);
  const [compFreq, setCompFreq] = useState<Freq>('yearly');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<{
    label1: string;
    val1: number;
    label2: string;
    val2: number;
    label3: string;
    val3: number;
    assumptions: string;
    schedule: SchedulePoint[];
  } | null>(null);

  const runCalculation = async (activeTab: CalcTab) => {
    setLoading(true);
    setError('');
    try {
      if (activeTab === 'sip') {
        const res = await api.post('/calculators/sip', {
          monthlyInvestment: Number(sipMonthly),
          annualReturnPct: Number(sipRate),
          durationYears: Number(sipYears),
        });
        const r = res.data.result;
        setSummary({
          label1: 'Total Invested',
          val1: r.totalInvested,
          label2: 'Estimated Returns',
          val2: r.estimatedReturns,
          label3: 'Estimated Maturity Value',
          val3: r.maturityValue,
          assumptions: r.assumptions,
          schedule: r.schedule,
        });
      } else if (activeTab === 'fd') {
        const res = await api.post('/calculators/fd', {
          principal: Number(fdPrincipal),
          annualRatePct: Number(fdRate),
          durationYears: Number(fdYears),
          compoundingFrequency: fdFreq,
        });
        const r = res.data.result;
        setSummary({
          label1: 'Principal Amount',
          val1: r.principal,
          label2: 'Interest Earned',
          val2: r.interestEarned,
          label3: 'Maturity Amount',
          val3: r.maturityAmount,
          assumptions: r.assumptions,
          schedule: r.schedule,
        });
      } else {
        const res = await api.post('/calculators/compound', {
          principal: Number(compPrincipal),
          annualRatePct: Number(compRate),
          durationYears: Number(compYears),
          compoundingFrequency: compFreq,
        });
        const r = res.data.result;
        setSummary({
          label1: 'Total Principal',
          val1: r.totalPrincipal,
          label2: 'Compound Interest',
          val2: r.compoundInterest,
          label3: 'Final Amount',
          val3: r.finalAmount,
          assumptions: r.assumptions,
          schedule: r.schedule,
        });
      }
    } catch (err) {
      setError(extractApiError(err, 'Invalid calculator inputs.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runCalculation(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const switchTab = (next: CalcTab) => {
    setTab(next);
    setSearchParams({ tab: next });
  };

  const handleCalculateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(tab);
  };

  const chartData = (summary?.schedule || []).map((pt) => ({
    year: `Yr ${pt.year}`,
    Base: pt.invested ?? pt.principal ?? 0,
    TotalValue: pt.value,
  }));

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6'}>
      <PageHeader
        title="Investment Calculators"
        description="Model SIP growth, Fixed Deposit maturity, and Compound Interest trajectories using Indian Rupee inputs."
      />

      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
        {[
          ['sip', 'SIP Calculator'],
          ['fd', 'Fixed Deposit Calculator'],
          ['compound', 'Compound Interest'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => switchTab(key as CalcTab)}
            className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              tab === key ? 'bg-white text-[#0F2942] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <InlineAlert type="error" message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <Surface className="lg:col-span-5 p-6">
          <form onSubmit={handleCalculateSubmit} className="space-y-4">
            {tab === 'sip' && (
              <>
                <div>
                  <label htmlFor="sip-amt" className="block text-sm font-medium text-slate-700 mb-1">
                    Monthly Investment (₹)
                  </label>
                  <input
                    id="sip-amt"
                    type="number"
                    min={100}
                    step={500}
                    required
                    value={sipMonthly}
                    onChange={(e) => setSipMonthly(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="sip-rate" className="block text-sm font-medium text-slate-700 mb-1">
                    Expected Annual Return (% p.a.)
                  </label>
                  <input
                    id="sip-rate"
                    type="number"
                    min={0.1}
                    max={35}
                    step={0.1}
                    required
                    value={sipRate}
                    onChange={(e) => setSipRate(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="sip-yrs" className="block text-sm font-medium text-slate-700 mb-1">
                    Duration (years)
                  </label>
                  <input
                    id="sip-yrs"
                    type="number"
                    min={1}
                    max={40}
                    required
                    value={sipYears}
                    onChange={(e) => setSipYears(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
              </>
            )}

            {tab === 'fd' && (
              <>
                <div>
                  <label htmlFor="fd-prin" className="block text-sm font-medium text-slate-700 mb-1">
                    Principal Amount (₹)
                  </label>
                  <input
                    id="fd-prin"
                    type="number"
                    min={1000}
                    step={1000}
                    required
                    value={fdPrincipal}
                    onChange={(e) => setFdPrincipal(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="fd-rate" className="block text-sm font-medium text-slate-700 mb-1">
                    Annual Interest Rate (% p.a.)
                  </label>
                  <input
                    id="fd-rate"
                    type="number"
                    min={0.5}
                    max={20}
                    step={0.1}
                    required
                    value={fdRate}
                    onChange={(e) => setFdRate(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="fd-yrs" className="block text-sm font-medium text-slate-700 mb-1">
                    Tenure (years)
                  </label>
                  <input
                    id="fd-yrs"
                    type="number"
                    min={0.5}
                    max={30}
                    step={0.5}
                    required
                    value={fdYears}
                    onChange={(e) => setFdYears(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="fd-freq" className="block text-sm font-medium text-slate-700 mb-1">
                    Compounding Frequency
                  </label>
                  <select
                    id="fd-freq"
                    value={fdFreq}
                    onChange={(e) => setFdFreq(e.target.value as Freq)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    <option value="quarterly">Quarterly (Standard Bank FD)</option>
                    <option value="monthly">Monthly</option>
                    <option value="half-yearly">Half-Yearly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </>
            )}

            {tab === 'compound' && (
              <>
                <div>
                  <label htmlFor="cmp-prin" className="block text-sm font-medium text-slate-700 mb-1">
                    Principal Amount (₹)
                  </label>
                  <input
                    id="cmp-prin"
                    type="number"
                    min={500}
                    step={1000}
                    required
                    value={compPrincipal}
                    onChange={(e) => setCompPrincipal(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="cmp-rate" className="block text-sm font-medium text-slate-700 mb-1">
                    Annual Rate (% p.a.)
                  </label>
                  <input
                    id="cmp-rate"
                    type="number"
                    min={0.1}
                    max={35}
                    step={0.1}
                    required
                    value={compRate}
                    onChange={(e) => setCompRate(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="cmp-yrs" className="block text-sm font-medium text-slate-700 mb-1">
                    Duration (years)
                  </label>
                  <input
                    id="cmp-yrs"
                    type="number"
                    min={1}
                    max={40}
                    required
                    value={compYears}
                    onChange={(e) => setCompYears(Number(e.target.value))}
                    className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label htmlFor="cmp-freq" className="block text-sm font-medium text-slate-700 mb-1">
                    Compounding Frequency
                  </label>
                  <select
                    id="cmp-freq"
                    value={compFreq}
                    onChange={(e) => setCompFreq(e.target.value as Freq)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                  >
                    <option value="yearly">Yearly</option>
                    <option value="half-yearly">Half-Yearly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Calculating...' : 'Calculate'}
            </Button>
          </form>
        </Surface>

        {/* Results & Chart */}
        <Surface className="lg:col-span-7 p-6 space-y-6">
          {summary && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">{summary.label1}</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                    {formatINR(summary.val1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{summary.label2}</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-teal-800 tabular-nums">
                    {formatINR(summary.val2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{summary.label3}</p>
                  <p className="mt-1 font-mono text-xl font-bold text-[#0F2942] tabular-nums">
                    {formatINR(summary.val3)}
                  </p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis
                      tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                      tick={{ fontSize: 12, fill: '#475569' }}
                    />
                    <Tooltip formatter={(val: unknown) => formatINR(Number(val))} />
                    <Area
                      type="monotone"
                      dataKey="TotalValue"
                      name="Projected Value"
                      stroke="#0F766E"
                      fill="#CCFBF1"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="Base"
                      name="Invested Principal"
                      stroke="#0F2942"
                      fill="#E2E8F0"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">{summary.assumptions}</p>
            </>
          )}
        </Surface>
      </div>

      <DisclaimerBar />
    </div>
  );
}
