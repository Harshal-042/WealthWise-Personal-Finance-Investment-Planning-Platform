import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { extractApiError, formatINR, formatShortDate } from '../utils/formatters';
import {
  Button,
  DisclaimerBar,
  EmptyState,
  InlineAlert,
  LoadingBlock,
  PageHeader,
  Surface,
} from '../components/ui';

interface RecommendationItem {
  assetClass: string;
  rank: number;
  suitabilityScore: number;
  riskLevel: string;
  illustrativeReturnRange: string;
  recommendedHorizon: string;
  advantages: string[];
  disadvantages: string[];
  explanation: string;
  factorBreakdown: {
    riskFit: number;
    horizonFit: number;
    capacityFit: number;
    capitalFit: number;
    goalAgeFit: number;
  };
}

interface RecommendationRecord {
  _id: string;
  engineVersion: string;
  createdAt: string;
  profileSnapshot: {
    age: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    monthlyInvestableAmount: number;
    riskAppetite: string;
    investmentHorizonYears: number;
    primaryGoal: string;
  };
  topRecommendations: RecommendationItem[];
  allScores: Array<{
    assetClass: string;
    suitabilityScore: number;
    riskLevel: string;
  }>;
  profileMetrics: {
    monthlySurplus: number;
    savingsRatePct: number;
    emergencyBufferMonths: number;
  };
  disclaimer: string;
}

export function RecommendationsPage() {
  const [current, setCurrent] = useState<RecommendationRecord | null>(null);
  const [history, setHistory] = useState<RecommendationRecord[]>([]);
  const [hasProfile, setHasProfile] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [profRes, latestRes, histRes] = await Promise.all([
        api.get('/financial-profile'),
        api.get('/recommendations/latest'),
        api.get('/recommendations/history'),
      ]);
      setHasProfile(Boolean(profRes.data?.profile));
      setCurrent(latestRes.data?.recommendation || null);
      setHistory(histRes.data?.history || []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load recommendation data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerate = async () => {
    setError('');
    setGenerating(true);
    try {
      const res = await api.post('/recommendations/generate');
      const created: RecommendationRecord = res.data.recommendation;
      setCurrent(created);
      setHistory((prev) => [created, ...prev.filter((h) => h._id !== created._id)]);
    } catch (err) {
      setError(
        extractApiError(
          err,
          'Recommendation service could not process your profile. Please verify your profile and try again.'
        )
      );
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Investment Recommendations" />
        <LoadingBlock rows={4} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Investment Recommendations"
        description="Deterministic suitability scoring across Fixed Deposits, Mutual Funds, Stock Market, Bonds, and Gold computed by the Python Flask recommendation service."
        action={
          hasProfile ? (
            <Button onClick={handleGenerate} disabled={generating}>
              <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{generating ? 'Scoring Profile...' : 'Generate Recommendations'}</span>
            </Button>
          ) : undefined
        }
      />

      {error && <InlineAlert type="error" title="Recommendation Engine Notice" message={error} />}

      {!hasProfile ? (
        <EmptyState
          title="Financial Profile Required"
          description="Complete your Financial Profile first so the recommendation engine can evaluate your income, expenses, emergency buffer, risk appetite, and horizon."
          action={
            <Link
              to="/app/profile"
              className="px-4 py-2 text-sm font-medium text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E]"
            >
              Complete Financial Profile
            </Link>
          }
        />
      ) : !current ? (
        <EmptyState
          title="Ready to score your Financial Profile"
          description="Click below to submit your saved profile to the Python Flask scoring engine and generate your top three educational asset-class recommendations."
          action={
            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? 'Generating...' : 'Run Recommendation Engine'}
            </Button>
          }
        />
      ) : (
        <>
          {/* Profile Context Strip */}
          <Surface className="p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-slate-700">
              <span className="font-medium text-slate-900">Evaluated Snapshot:</span>{' '}
              Age {current.profileSnapshot.age} · {current.profileSnapshot.riskAppetite} Risk ·{' '}
              {current.profileSnapshot.investmentHorizonYears} yr horizon · Goal:{' '}
              {current.profileSnapshot.primaryGoal} · Monthly Investable:{' '}
              <span className="font-mono tabular-nums">
                {formatINR(current.profileSnapshot.monthlyInvestableAmount)}
              </span>
            </div>
            <div className="text-xs text-slate-500">
              Run on {formatShortDate(current.createdAt)} · Engine v{current.engineVersion}
            </div>
          </Surface>

          {/* Top 3 Recommendations */}
          <div className="space-y-4">
            {current.topRecommendations.map((item) => (
              <Surface key={item.assetClass} className="p-6">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-teal-800">
                        Rank 0{item.rank}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Risk: {item.riskLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span>Horizon: {item.recommendedHorizon}</span>
                    </div>
                    <h2 className="mt-1 font-display text-xl font-semibold text-[#0F2942]">
                      {item.assetClass}
                    </h2>
                  </div>

                  <div className="text-left md:text-right shrink-0">
                    <p className="text-xs text-slate-500">Suitability Score</p>
                    <p className="font-mono text-2xl font-bold text-teal-800 tabular-nums">
                      {item.suitabilityScore} <span className="text-sm font-normal text-slate-500">/ 100</span>
                    </p>
                    <p className="text-xs text-slate-600 font-mono mt-0.5">
                      {item.illustrativeReturnRange}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-slate-700 leading-relaxed">{item.explanation}</p>

                {/* Factor Breakdown */}
                <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    ['Risk Fit', item.factorBreakdown.riskFit],
                    ['Horizon Fit', item.factorBreakdown.horizonFit],
                    ['Cash Capacity', item.factorBreakdown.capacityFit],
                    ['Capital Fit', item.factorBreakdown.capitalFit],
                    ['Goal & Age', item.factorBreakdown.goalAgeFit],
                  ].map(([label, score]) => (
                    <div key={String(label)} className="p-2.5 bg-slate-50 rounded-md border border-slate-200/70">
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        {score}/100
                      </p>
                    </div>
                  ))}
                </div>

                {/* Pros & Cons */}
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200 text-sm">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-2">Key Advantages</h3>
                    <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
                      {item.advantages.map((adv, idx) => (
                        <li key={idx}>{adv}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-2">
                      Considerations & Risks
                    </h3>
                    <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
                      {item.disadvantages.map((dis, idx) => (
                        <li key={idx}>{dis}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Surface>
            ))}
          </div>

          {/* Complete 5-Asset Ranking Table */}
          <Surface className="p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
              Complete 5-Asset Suitability Ranking
            </h2>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-4">Rank</th>
                    <th className="py-2.5 px-4">Asset Class</th>
                    <th className="py-2.5 px-4">Risk Category</th>
                    <th className="py-2.5 px-4 text-right">Suitability Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {current.allScores.map((row, idx) => (
                    <tr key={row.assetClass} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-500">#{idx + 1}</td>
                      <td className="py-2.5 px-4 font-medium text-slate-900">{row.assetClass}</td>
                      <td className="py-2.5 px-4 text-slate-600">{row.riskLevel}</td>
                      <td className="py-2.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {row.suitabilityScore} / 100
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Surface>

          {/* Saved History */}
          {history.length > 1 && (
            <Surface className="p-6">
              <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
                Saved Recommendation History
              </h2>
              <div className="divide-y divide-slate-200 text-sm">
                {history.map((h) => (
                  <button
                    key={h._id}
                    type="button"
                    onClick={() => setCurrent(h)}
                    className={`w-full py-2.5 px-3 flex items-center justify-between text-left rounded-md transition-colors cursor-pointer ${
                      current._id === h._id ? 'bg-slate-100 font-medium' : 'hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      {formatShortDate(h.createdAt)} · {h.profileSnapshot.riskAppetite} Risk ·{' '}
                      {h.profileSnapshot.investmentHorizonYears}y · Top:{' '}
                      {h.topRecommendations[0]?.assetClass}
                    </span>
                    <span className="font-mono text-xs text-teal-800 tabular-nums">
                      {h.topRecommendations[0]?.suitabilityScore}/100
                    </span>
                  </button>
                ))}
              </div>
            </Surface>
          )}
        </>
      )}

      <DisclaimerBar />
    </div>
  );
}
