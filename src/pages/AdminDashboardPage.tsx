import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { extractApiError, formatShortDate } from '../utils/formatters';
import {
  Button,
  InlineAlert,
  LoadingBlock,
  PageHeader,
  Surface,
} from '../components/ui';

type AdminTab = 'overview' | 'articles' | 'advisors' | 'bookings';

interface Stats {
  totalUsers: number;
  totalProfiles: number;
  totalRecommendations: number;
  totalGoals: number;
  pendingBookings: number;
  totalArticles: number;
  totalAdvisors: number;
}

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface AdminArticle {
  _id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string;
  readTimeMinutes: number;
  published: boolean;
  authorName: string;
}

interface AdminAdvisor {
  _id: string;
  name: string;
  specialization: string;
  experienceYears: number;
  bio: string;
  avatarUrl: string;
  availableSlots: string[];
  active: boolean;
}

interface AdminBooking {
  _id: string;
  userId: { name: string; email: string } | null;
  advisorId: { name: string; specialization: string } | null;
  preferredDate: string;
  timeSlot: string;
  topic: string;
  status: string;
  createdAt: string;
}

const ARTICLE_CATEGORIES = [
  'Investment Basics',
  'Fixed Deposits',
  'Mutual Funds',
  'Stock Market',
  'Bonds',
  'Gold',
  'Risk Management',
  'Financial Planning',
  'SIP and Compounding',
];

export function AdminDashboardPage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [articles, setArticles] = useState<AdminArticle[]>([]);
  const [advisors, setAdvisors] = useState<AdminAdvisor[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);

  // Article form
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState(ARTICLE_CATEGORIES[0]);
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artMinutes, setArtMinutes] = useState(4);

  // Advisor form
  const [advName, setAdvName] = useState('');
  const [advSpec, setAdvSpec] = useState('');
  const [advExp, setAdvExp] = useState(8);
  const [advBio, setAdvBio] = useState('');
  const [advSlots, setAdvSlots] = useState('10:00 AM, 02:00 PM, 05:00 PM');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, artRes, advRes, bookRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/articles'),
        api.get('/admin/advisors'),
        api.get('/admin/bookings'),
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users || []);
      setArticles(artRes.data.articles || []);
      setAdvisors(advRes.data.advisors || []);
      setBookings(bookRes.data.bookings || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load administrator data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const res = await api.post('/admin/articles', {
        title: artTitle,
        category: artCategory,
        summary: artSummary,
        content: artContent,
        readTimeMinutes: Number(artMinutes),
        published: true,
        authorName: 'WealthWise Editorial Team',
      });
      setArticles((prev) => [res.data.article, ...prev]);
      setArtTitle('');
      setArtSummary('');
      setArtContent('');
      setNotice('Educational article published.');
    } catch (err) {
      setError(extractApiError(err, 'Unable to publish article.'));
    }
  };

  const handleDeleteArticle = async (id: string) => {
    setError('');
    try {
      await api.delete(`/admin/articles/${id}`);
      setArticles((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(extractApiError(err, 'Unable to delete article.'));
    }
  };

  const handleCreateAdvisor = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const slots = advSlots
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.post('/admin/advisors', {
        name: advName,
        specialization: advSpec,
        experienceYears: Number(advExp),
        bio: advBio,
        availableSlots: slots,
        active: true,
      });
      setAdvisors((prev) => [res.data.advisor, ...prev]);
      setAdvName('');
      setAdvSpec('');
      setAdvBio('');
      setNotice('Sample advisor profile added.');
    } catch (err) {
      setError(extractApiError(err, 'Unable to add sample advisor.'));
    }
  };

  const handleDeleteAdvisor = async (id: string) => {
    setError('');
    try {
      await api.delete(`/admin/advisors/${id}`);
      setAdvisors((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      setError(extractApiError(err, 'Unable to remove sample advisor.'));
    }
  };

  const handleBookingStatus = async (id: string, status: string) => {
    setError('');
    try {
      const res = await api.patch(`/admin/bookings/${id}`, { status });
      setBookings((prev) => {
        const next = prev.map((b) => (b._id === id ? res.data.booking : b));
        const pendingCount = next.filter((b) => b.status === 'Pending').length;
        setStats((s) => (s ? { ...s, pendingBookings: pendingCount } : s));
        return next;
      });
    } catch (err) {
      setError(extractApiError(err, 'Unable to update booking status.'));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Administrator Console" />
        <LoadingBlock rows={4} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrator Console"
        description="Manage platform educational articles, sample advisor profiles, user registrations, and demonstration booking requests."
      />

      {error && <InlineAlert type="error" message={error} />}
      {notice && <InlineAlert type="success" message={notice} />}

      {/* Stats Strip */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            ['Registered Users', stats.totalUsers],
            ['Financial Profiles', stats.totalProfiles],
            ['Recommendations Run', stats.totalRecommendations],
            ['Active Goals', stats.totalGoals],
            ['Pending Bookings', stats.pendingBookings],
          ].map(([label, val]) => (
            <Surface key={String(label)} className="p-4">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0F2942] tabular-nums">
                {val}
              </p>
            </Surface>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
        {[
          ['overview', 'Users & Overview'],
          ['articles', `Articles (${articles.length})`],
          ['advisors', `Sample Advisors (${advisors.length})`],
          ['bookings', `Bookings (${bookings.length})`],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key as AdminTab)}
            className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap cursor-pointer ${
              tab === key ? 'bg-white text-[#0F2942] shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <Surface className="p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
            Registered Platform Users
          </h2>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Name</th>
                  <th className="py-2.5 px-4">Email</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4 text-right">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-2.5 px-4 font-medium text-slate-900">{u.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{u.email}</td>
                    <td className="py-2.5 px-4 text-slate-700 capitalize">{u.role}</td>
                    <td className="py-2.5 px-4 text-right text-slate-500">
                      {formatShortDate(u.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Surface>
      )}

      {tab === 'articles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Surface className="lg:col-span-5 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
              Publish New Guide
            </h2>
            <form onSubmit={handleCreateArticle} className="mt-4 space-y-3">
              <input
                type="text"
                required
                minLength={4}
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Article title"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {ARTICLE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={artMinutes}
                  onChange={(e) => setArtMinutes(Number(e.target.value))}
                  placeholder="Read minutes"
                  className="px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <textarea
                rows={2}
                required
                minLength={10}
                value={artSummary}
                onChange={(e) => setArtSummary(e.target.value)}
                placeholder="Brief summary..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <textarea
                rows={5}
                required
                minLength={40}
                value={artContent}
                onChange={(e) => setArtContent(e.target.value)}
                placeholder="Full educational content (minimum 40 characters)..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <Button type="submit" className="w-full">
                Publish Article
              </Button>
            </form>
          </Surface>

          <Surface className="lg:col-span-7 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
              Existing Guides
            </h2>
            <div className="divide-y divide-slate-200">
              {articles.map((a) => (
                <div key={a._id} className="py-3 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {a.category} · {a.readTimeMinutes} min read
                    </p>
                    <p className="text-sm font-medium text-slate-900">{a.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteArticle(a._id)}
                    aria-label={`Delete ${a.title}`}
                    className="p-1.5 text-slate-500 hover:text-red-700 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </Surface>
        </div>
      )}

      {tab === 'advisors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <Surface className="lg:col-span-5 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
              Add Sample Advisor
            </h2>
            <form onSubmit={handleCreateAdvisor} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={advName}
                onChange={(e) => setAdvName(e.target.value)}
                placeholder="Advisor name"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                value={advSpec}
                onChange={(e) => setAdvSpec(e.target.value)}
                placeholder="Specialization"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="number"
                min={1}
                max={50}
                required
                value={advExp}
                onChange={(e) => setAdvExp(Number(e.target.value))}
                placeholder="Years of experience"
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                value={advSlots}
                onChange={(e) => setAdvSlots(e.target.value)}
                placeholder="Comma-separated slots (e.g. 10:00 AM, 04:00 PM)"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <textarea
                rows={3}
                required
                minLength={10}
                value={advBio}
                onChange={(e) => setAdvBio(e.target.value)}
                placeholder="Short bio (note demonstration status)..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <Button type="submit" className="w-full">
                Add Sample Advisor
              </Button>
            </form>
          </Surface>

          <Surface className="lg:col-span-7 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
              Active Sample Advisors
            </h2>
            <div className="divide-y divide-slate-200">
              {advisors.map((adv) => (
                <div key={adv._id} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{adv.name}</p>
                    <p className="text-xs text-slate-500">
                      {adv.specialization} · {adv.experienceYears} yrs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAdvisor(adv._id)}
                    aria-label={`Remove ${adv.name}`}
                    className="p-1.5 text-slate-500 hover:text-red-700 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </Surface>
        </div>
      )}

      {tab === 'bookings' && (
        <Surface className="p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
            Demonstration Booking Requests
          </h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-slate-600">No demo booking requests submitted yet.</p>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-4">User</th>
                    <th className="py-2.5 px-4">Sample Advisor</th>
                    <th className="py-2.5 px-4">Date & Slot</th>
                    <th className="py-2.5 px-4">Topic</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td className="py-2.5 px-4">
                        <p className="font-medium text-slate-900">{b.userId?.name || 'User'}</p>
                        <p className="text-xs text-slate-500">{b.userId?.email}</p>
                      </td>
                      <td className="py-2.5 px-4 text-slate-700">
                        {b.advisorId?.name || 'Advisor'}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                        {formatShortDate(b.preferredDate)} · {b.timeSlot}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{b.topic}</td>
                      <td className="py-2.5 px-4">
                        <select
                          aria-label={`Status for ${b.topic}`}
                          value={b.status}
                          onChange={(e) => handleBookingStatus(b._id, e.target.value)}
                          className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed (Demo)">Confirmed (Demo)</option>
                          <option value="Completed (Demo)">Completed (Demo)</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Surface>
      )}
    </div>
  );
}
