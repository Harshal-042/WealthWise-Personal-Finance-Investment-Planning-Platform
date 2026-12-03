import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../services/api';
import { extractApiError, formatINR } from '../utils/formatters';
import {
  DisclaimerBar,
  EmptyState,
  InlineAlert,
  LoadingBlock,
  PageHeader,
  Surface,
} from '../components/ui';

interface HealthReport {
  overallScore: number;
  category: string;
  savingsRatePct: number;
  expenseToIncomeRatioPct: number;
  monthlyInvestableSurplus: number;
  emergencyRunwayMonths: number;
  averageGoalProgressPct: number;
  positiveIndicators: string[];
  improvementAreas: string[];
  breakdown: {
    savingsDiscipline: number;
    expenseControl: number;
    emergencyReserve: number;
    goalAlignment: number;
    riskHorizonBalance: number;
  };
  methodologyNote: string;
}

export function FinancialHealthPage() {
  const [report, setReport] = useState<HealthReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/financial-health')
      .then((res) => {
        if (active) setReport(res.data?.report || null);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Unable to compute financial health score.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Financial Health Assessment" />
        <LoadingBlock rows={4} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <PageHeader title="Financial Health Assessment" />
        <InlineAlert type="error" message={error} />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="space-y-6">
        <PageHeader title="Financial Health Assessment" />
        <EmptyState
          title="Financial profile not completed"
          description="Save your monthly income, expenses, and emergency savings to view your transparent Financial Health breakdown."
          action={
            <Link
              to="/app/profile"
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E]"
            >
              Complete Financial Profile
            </Link>
          }
        />
      </div>
    );
  }

  const chartData = [
    { pillar: 'Savings (25)', score: report.breakdown.savingsDiscipline, max: 25 },
    { pillar: 'Expenses (20)', score: report.breakdown.expenseControl, max: 20 },
    { pillar: 'Emergency (25)', score: report.breakdown.emergencyReserve, max: 25 },
    { pillar: 'Goals (15)', score: report.breakdown.goalAlignment, max: 15 },
    { pillar: 'Risk Fit (15)', score: report.breakdown.riskHorizonBalance, max: 15 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Health Assessment"
        description="Transparent educational benchmark measuring cash-flow resilience, emergency runway, and goal progress."
        action={
          <Link
            to="/app/profile"
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Update Profile Inputs
          </Link>
        }
      />

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Surface className="p-5">
          <p className="text-xs text-slate-500">Overall Health Score</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#0F2942] tabular-nums">
            {report.overallScore} / 100
          </p>
          <p className="mt-1 text-xs font-medium text-teal-800">{report.category}</p>
        </Surface>

        <Surface className="p-5">
          <p className="text-xs text-slate-500">Savings Rate</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {report.savingsRatePct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">Target benchmark: 20%+</p>
        </Surface>

        <Surface className="p-5">
          <p className="text-xs text-slate-500">Expense-to-Income</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {report.expenseToIncomeRatioPct}%
          </p>
          <p className="mt-1 text-xs text-slate-500">Target benchmark: ≤ 65%</p>
        </Surface>

        <Surface className="p-5">
          <p className="text-xs text-slate-500">Monthly Surplus</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-teal-800 tabular-nums">
            {formatINR(report.monthlyInvestableSurplus)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Available after expenses</p>
        </Surface>

        <Surface className="p-5">
          <p className="text-xs text-slate-500">Emergency Runway</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {report.emergencyRunwayMonths} mo
          </p>
          <p className="mt-1 text-xs text-slate-500">Recommended: 6+ months</p>
        </Surface>
      </div>

      {/* Breakdown Chart + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Surface className="lg:col-span-6 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
            Score Breakdown by Pillar
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="pillar" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 25]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="score" name="Points Earned" fill="#0F766E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Surface>

        <div className="lg:col-span-6 space-y-6">
          <Surface className="p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
              Positive Financial Indicators
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
              {report.positiveIndicators.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </Surface>

          <Surface className="p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
              Areas Needing Attention
            </h2>
            {report.improvementAreas.length === 0 ? (
              <p className="text-sm text-slate-600">
                No urgent cash-flow gaps detected. Continue reviewing goals quarterly.
              </p>
            ) : (
              <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
                {report.improvementAreas.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
          </Surface>
        </div>
      </div>

      <InlineAlert type="info" title="Methodology & Limitations" message={report.methodologyNote} />
      <DisclaimerBar />
    </div>
  );
}
