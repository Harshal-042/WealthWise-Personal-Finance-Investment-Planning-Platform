import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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

interface GoalItem {
  id: string;
  title: string;
  category: string;
  targetAmount: number;
  currentSavedAmount: number;
  monthlyContribution: number;
  targetDate: string;
  remainingAmount: number;
  progressPct: number;
  estimatedMonthsRemaining: number | null;
}

const CATEGORIES = [
  'Emergency Fund',
  'Higher Education',
  'Buying a House',
  'Retirement',
  'Travel',
  'Other',
];

export function GoalsPage() {
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Create/Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Emergency Fund');
  const [targetAmount, setTargetAmount] = useState(300000);
  const [currentSavedAmount, setCurrentSavedAmount] = useState(50000);
  const [monthlyContribution, setMonthlyContribution] = useState(15000);
  const [targetDate, setTargetDate] = useState(
    new Date(Date.now() + 365 * 86400 * 1000).toISOString().slice(0, 10)
  );
  const [submitting, setSubmitting] = useState(false);

  // Contribution drawer state
  const [contribGoalId, setContribGoalId] = useState<string | null>(null);
  const [contribAmount, setContribAmount] = useState(5000);
  const [contribNote, setContribNote] = useState('');

  const loadGoals = async () => {
    setLoading(true);
    try {
      const res = await api.get('/goals');
      setGoals(res.data?.goals || []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load goals.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Emergency Fund');
    setTargetAmount(300000);
    setCurrentSavedAmount(50000);
    setMonthlyContribution(15000);
    setTargetDate(new Date(Date.now() + 365 * 86400 * 1000).toISOString().slice(0, 10));
    setShowForm(false);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        title,
        category,
        targetAmount: Number(targetAmount),
        currentSavedAmount: Number(currentSavedAmount),
        monthlyContribution: Number(monthlyContribution),
        targetDate,
      };
      if (editingId) {
        const res = await api.put(`/goals/${editingId}`, payload);
        setGoals((prev) => prev.map((g) => (g.id === editingId ? res.data.goal : g)));
      } else {
        const res = await api.post('/goals', payload);
        setGoals((prev) => [res.data.goal, ...prev]);
      }
      resetForm();
    } catch (err) {
      setError(extractApiError(err, 'Unable to save goal.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (g: GoalItem) => {
    setEditingId(g.id);
    setTitle(g.title);
    setCategory(g.category);
    setTargetAmount(g.targetAmount);
    setCurrentSavedAmount(g.currentSavedAmount);
    setMonthlyContribution(g.monthlyContribution);
    setTargetDate(new Date(g.targetDate).toISOString().slice(0, 10));
    setShowForm(true);
  };

  const handleContribute = async (e: React.FormEvent, id: string) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post(`/goals/${id}/contribute`, {
        amount: Number(contribAmount),
        note: contribNote,
      });
      setGoals((prev) => prev.map((g) => (g.id === id ? res.data.goal : g)));
      setContribGoalId(null);
      setContribNote('');
    } catch (err) {
      setError(extractApiError(err, 'Could not record contribution.'));
    }
  };

  const handleDelete = async (id: string) => {
    setError('');
    try {
      await api.delete(`/goals/${id}`);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      setError(extractApiError(err, 'Could not delete goal.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial Goals"
        description="Define target milestones, record monthly contributions, and monitor estimated completion timelines."
        action={
          <Button
            onClick={() => {
              if (showForm) resetForm();
              else setShowForm(true);
            }}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{showForm ? 'Close Form' : 'New Financial Goal'}</span>
          </Button>
        }
      />

      {error && <InlineAlert type="error" message={error} />}

      {showForm && (
        <Surface className="p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
            {editingId ? 'Edit Financial Goal' : 'Create Financial Goal'}
          </h2>
          <form onSubmit={handleSaveGoal} className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="goal-title" className="block text-sm font-medium text-slate-700 mb-1">
                Goal Name
              </label>
              <input
                id="goal-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 6-Month Emergency Reserve"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label htmlFor="goal-cat" className="block text-sm font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                id="goal-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="goal-target" className="block text-sm font-medium text-slate-700 mb-1">
                Target Amount (₹)
              </label>
              <input
                id="goal-target"
                type="number"
                min={500}
                step={500}
                required
                value={targetAmount}
                onChange={(e) => setTargetAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label htmlFor="goal-saved" className="block text-sm font-medium text-slate-700 mb-1">
                Current Saved Amount (₹)
              </label>
              <input
                id="goal-saved"
                type="number"
                min={0}
                step={500}
                required
                value={currentSavedAmount}
                onChange={(e) => setCurrentSavedAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="goal-monthly"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Planned Monthly Contribution (₹)
              </label>
              <input
                id="goal-monthly"
                type="number"
                min={0}
                step={500}
                required
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label htmlFor="goal-date" className="block text-sm font-medium text-slate-700 mb-1">
                Target Date
              </label>
              <input
                id="goal-date"
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div className="sm:col-span-2 flex items-center gap-3 pt-2">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : editingId ? 'Update Goal' : 'Create Goal'}
              </Button>
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </form>
        </Surface>
      )}

      {loading ? (
        <LoadingBlock rows={3} />
      ) : goals.length === 0 ? (
        <EmptyState
          title="No financial goals created yet"
          description="Set up concrete targets—such as an Emergency Reserve, Higher Education, Home Down Payment, or Retirement—and record progress over time."
          action={<Button onClick={() => setShowForm(true)}>Create First Goal</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((g) => (
            <Surface key={g.id} className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      {g.category} · Target {formatShortDate(g.targetDate)}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                      {g.title}
                    </h3>
                  </div>
                  <span className="font-mono text-base font-semibold text-teal-800 tabular-nums">
                    {g.progressPct}%
                  </span>
                </div>

                <div className="mt-4 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-700 rounded-full"
                    style={{ width: `${Math.min(100, g.progressPct)}%` }}
                  />
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 block">Saved</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatINR(g.currentSavedAmount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Target</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatINR(g.targetAmount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Monthly Plan</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {formatINR(g.monthlyContribution)}
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-600">
                  {g.remainingAmount === 0
                    ? 'Target reached.'
                    : g.estimatedMonthsRemaining !== null
                      ? `Estimated completion: ~${g.estimatedMonthsRemaining} months at current monthly contribution (${formatINR(g.remainingAmount)} remaining).`
                      : `${formatINR(g.remainingAmount)} remaining. Add a monthly contribution to estimate timeline.`}
                </p>
              </div>

              {contribGoalId === g.id ? (
                <form
                  onSubmit={(e) => handleContribute(e, g.id)}
                  className="pt-4 border-t border-slate-200 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={1}
                      required
                      value={contribAmount}
                      onChange={(e) => setContribAmount(Number(e.target.value))}
                      placeholder="Amount (₹)"
                      className="px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-md"
                    />
                    <input
                      type="text"
                      value={contribNote}
                      onChange={(e) => setContribNote(e.target.value)}
                      placeholder="Note (optional)"
                      className="px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Button type="submit" size="sm">
                      Save Contribution
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setContribGoalId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setContribGoalId(g.id);
                        setContribAmount(g.monthlyContribution || 5000);
                      }}
                    >
                      Record Contribution
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleEdit(g)}>
                      Edit
                    </Button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(g.id)}
                    aria-label={`Delete ${g.title}`}
                    className="p-2 text-slate-500 hover:text-red-700 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </Surface>
          ))}
        </div>
      )}

      <DisclaimerBar />
    </div>
  );
}
