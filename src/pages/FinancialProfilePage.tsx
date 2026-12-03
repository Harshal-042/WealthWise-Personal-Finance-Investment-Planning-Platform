import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { extractApiError, formatINR } from '../utils/formatters';
import {
  Button,
  DisclaimerBar,
  InlineAlert,
  LoadingBlock,
  PageHeader,
  Surface,
} from '../components/ui';

type RiskAppetite = 'Low' | 'Moderate' | 'High';

const GOAL_OPTIONS = [
  'Emergency Fund',
  'Retirement',
  'Wealth Creation',
  'Home Purchase',
  'Education',
  'Tax Saving',
  'General Planning',
] as const;

export function FinancialProfilePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [age, setAge] = useState(30);
  const [occupation, setOccupation] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState(90000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(45000);
  const [existingSavings, setExistingSavings] = useState(250000);
  const [existingInvestments, setExistingInvestments] = useState(100000);
  const [monthlyInvestableAmount, setMonthlyInvestableAmount] = useState(30000);
  const [riskAppetite, setRiskAppetite] = useState<RiskAppetite>('Moderate');
  const [investmentHorizonYears, setInvestmentHorizonYears] = useState(7);
  const [primaryGoal, setPrimaryGoal] = useState<string>('Wealth Creation');
  const [preferredInvestmentAmount, setPreferredInvestmentAmount] = useState(50000);

  useEffect(() => {
    let active = true;
    api
      .get('/financial-profile')
      .then((res) => {
        const p = res.data?.profile;
        if (active && p) {
          setAge(p.age);
          setOccupation(p.occupation || '');
          setMonthlyIncome(p.monthlyIncome);
          setMonthlyExpenses(p.monthlyExpenses);
          setExistingSavings(p.existingSavings);
          setExistingInvestments(p.existingInvestments || 0);
          setMonthlyInvestableAmount(p.monthlyInvestableAmount);
          setRiskAppetite(p.riskAppetite);
          setInvestmentHorizonYears(p.investmentHorizonYears);
          setPrimaryGoal(p.primaryGoal);
          setPreferredInvestmentAmount(p.preferredInvestmentAmount);
        }
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Failed to load profile.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const monthlySurplus = Math.max(0, monthlyIncome - monthlyExpenses);
  const savingsRatePct =
    monthlyIncome > 0 ? Math.round((monthlySurplus / monthlyIncome) * 100) : 0;
  const emergencyMonths = (existingSavings / Math.max(monthlyExpenses, 1000)).toFixed(1);

  const buildPayload = () => ({
    age: Number(age),
    occupation: occupation.trim(),
    monthlyIncome: Number(monthlyIncome),
    monthlyExpenses: Number(monthlyExpenses),
    existingSavings: Number(existingSavings),
    existingInvestments: Number(existingInvestments),
    monthlyInvestableAmount: Number(monthlyInvestableAmount),
    riskAppetite,
    investmentHorizonYears: Number(investmentHorizonYears),
    primaryGoal,
    preferredInvestmentAmount: Number(preferredInvestmentAmount),
  });

  const handleSaveOnly = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await api.put('/financial-profile', buildPayload());
      setSuccess('Financial profile saved to your account.');
    } catch (err) {
      setError(extractApiError(err, 'Could not save financial profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndGenerate = async () => {
    setError('');
    setSuccess('');
    setGenerating(true);
    try {
      await api.put('/financial-profile', buildPayload());
      await api.post('/recommendations/generate');
      navigate('/app/recommendations');
    } catch (err) {
      setError(extractApiError(err, 'Could not generate recommendations.'));
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Financial Profile" />
        <LoadingBlock rows={4} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Profile"
        description="Provide your income, expense, reserve, and investment preferences in INR. Never enter bank account numbers, passwords, or card details."
      />

      {error && <InlineAlert type="error" message={error} />}
      {success && <InlineAlert type="success" message={success} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSaveOnly} className="lg:col-span-8 space-y-6">
          {/* Personal Details */}
          <Surface className="p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
              01. Personal Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fp-age" className="block text-sm font-medium text-slate-700 mb-1">
                  Age (years)
                </label>
                <input
                  id="fp-age"
                  type="number"
                  min={18}
                  max={100}
                  required
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
              <div>
                <label
                  htmlFor="fp-occupation"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Occupation (optional)
                </label>
                <input
                  id="fp-occupation"
                  type="text"
                  maxLength={80}
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  placeholder="e.g. Product Engineer, Teacher"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>
          </Surface>

          {/* Financial Information */}
          <Surface className="p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
              02. Monthly Cash Flow & Reserves (INR)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="fp-income"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Monthly Income (₹)
                </label>
                <input
                  id="fp-income"
                  type="number"
                  min={1000}
                  step={500}
                  required
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="fp-expenses"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Monthly Expenses (₹)
                </label>
                <input
                  id="fp-expenses"
                  type="number"
                  min={0}
                  step={500}
                  required
                  value={monthlyExpenses}
                  onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="fp-savings"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Existing Liquid Savings (₹)
                </label>
                <input
                  id="fp-savings"
                  type="number"
                  min={0}
                  step={1000}
                  required
                  value={existingSavings}
                  onChange={(e) => setExistingSavings(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="fp-investments"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Existing Investments (₹, optional)
                </label>
                <input
                  id="fp-investments"
                  type="number"
                  min={0}
                  step={1000}
                  value={existingInvestments}
                  onChange={(e) => setExistingInvestments(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="fp-investable"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Monthly Amount Available for Investment (₹)
                </label>
                <input
                  id="fp-investable"
                  type="number"
                  min={0}
                  max={monthlyIncome}
                  step={500}
                  required
                  value={monthlyInvestableAmount}
                  onChange={(e) => setMonthlyInvestableAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Recommended: keep monthly investment within your net surplus ({formatINR(monthlySurplus)}).
                </p>
              </div>
            </div>
          </Surface>

          {/* Investment Preferences */}
          <Surface className="p-6 space-y-5">
            <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
              03. Investment Preferences
            </h2>

            <div>
              <span className="block text-sm font-medium text-slate-700 mb-2">Risk Appetite</span>
              <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg">
                {(['Low', 'Moderate', 'High'] as RiskAppetite[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setRiskAppetite(tier)}
                    className={`py-2 px-3 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                      riskAppetite === tier
                        ? 'bg-white text-[#0F2942] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="fp-horizon"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Investment Horizon (years):{' '}
                  <span className="font-mono font-semibold text-teal-800">
                    {investmentHorizonYears} yrs
                  </span>
                </label>
                <input
                  id="fp-horizon"
                  type="range"
                  min={1}
                  max={30}
                  value={investmentHorizonYears}
                  onChange={(e) => setInvestmentHorizonYears(Number(e.target.value))}
                  className="w-full accent-teal-700 mt-2"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>1 yr</span>
                  <span>15 yrs</span>
                  <span>30 yrs</span>
                </div>
              </div>

              <div>
                <label htmlFor="fp-goal" className="block text-sm font-medium text-slate-700 mb-1">
                  Primary Financial Goal
                </label>
                <select
                  id="fp-goal"
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                >
                  {GOAL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="fp-preferred"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Preferred Lump-Sum Investment Amount (₹)
                </label>
                <input
                  id="fp-preferred"
                  type="number"
                  min={0}
                  step={1000}
                  required
                  value={preferredInvestmentAmount}
                  onChange={(e) => setPreferredInvestmentAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button type="submit" variant="outline" disabled={saving || generating}>
                {saving ? 'Saving...' : 'Save Profile'}
              </Button>
              <Button
                type="button"
                disabled={saving || generating}
                onClick={handleSaveAndGenerate}
              >
                {generating ? 'Running Engine...' : 'Save & Generate Recommendations'}
              </Button>
            </div>
          </Surface>
        </form>

        {/* Live Cash-Flow Summary Sidebar */}
        <Surface className="lg:col-span-4 p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
            Live Profile Summary
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Monthly Surplus</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {formatINR(monthlySurplus)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Savings Rate</span>
              <span className="font-mono font-semibold text-teal-800 tabular-nums">
                {savingsRatePct}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Emergency Runway</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">
                {emergencyMonths} months
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Risk & Horizon</span>
              <span className="font-medium text-slate-900">
                {riskAppetite} · {investmentHorizonYears}y
              </span>
            </div>
          </div>

          <p className="pt-3 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
            When you generate recommendations, Express sends this validated profile to our independent
            Python Flask service to score all 5 asset classes.
          </p>
        </Surface>
      </div>

      <DisclaimerBar />
    </div>
  );
}
