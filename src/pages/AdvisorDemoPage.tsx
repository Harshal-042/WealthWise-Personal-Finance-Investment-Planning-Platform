import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { extractApiError, formatShortDate } from '../utils/formatters';
import {
  Button,
  DisclaimerBar,
  InlineAlert,
  LoadingBlock,
  PageHeader,
  Surface,
} from '../components/ui';

interface AdvisorProfile {
  _id: string;
  name: string;
  specialization: string;
  experienceYears: number;
  bio: string;
  avatarUrl: string;
  availableSlots: string[];
}

interface BookingRecord {
  _id: string;
  advisorId: {
    _id: string;
    name: string;
    specialization: string;
  } | null;
  preferredDate: string;
  timeSlot: string;
  topic: string;
  notes: string;
  status: string;
  createdAt: string;
}

export function AdvisorDemoPage() {
  const [advisors, setAdvisors] = useState<AdvisorProfile[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const [selectedAdvisorId, setSelectedAdvisorId] = useState('');
  const [preferredDate, setPreferredDate] = useState(
    new Date(Date.now() + 2 * 86400 * 1000).toISOString().slice(0, 10)
  );
  const [timeSlot, setTimeSlot] = useState('');
  const [topic, setTopic] = useState('Financial Profile & Asset Allocation Review');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([api.get('/advisors'), api.get('/bookings')])
      .then(([advRes, bookRes]) => {
        if (!active) return;
        const list: AdvisorProfile[] = advRes.data?.advisors || [];
        setAdvisors(list);
        if (list.length > 0) {
          setSelectedAdvisorId(list[0]._id);
          setTimeSlot(list[0].availableSlots[0] || '');
        }
        setBookings(bookRes.data?.bookings || []);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Unable to load advisor demonstration data.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedAdvisor = advisors.find((a) => a._id === selectedAdvisorId) || null;

  const handleAdvisorSelect = (adv: AdvisorProfile) => {
    setSelectedAdvisorId(adv._id);
    setTimeSlot(adv.availableSlots[0] || '');
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdvisorId) return;
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        advisorId: selectedAdvisorId,
        preferredDate,
        timeSlot,
        topic,
        notes,
      });
      setBookings((prev) => [res.data.booking, ...prev]);
      setNotes('');
      setSuccess(
        'Demonstration booking request recorded in MongoDB. Note: This is a simulated workflow—no live external appointment is scheduled.'
      );
    } catch (err) {
      setError(extractApiError(err, 'Unable to submit booking request.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    setError('');
    try {
      await api.patch(`/bookings/${id}/cancel`);
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status: 'Cancelled' } : b))
      );
    } catch (err) {
      setError(extractApiError(err, 'Could not cancel booking request.'));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Advisor Consultation (Demo)" />
        <LoadingBlock rows={3} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Advisor Consultation (Demonstration)"
        description="Explore how a planning consultation workflow operates using illustrative advisor profiles and simulated booking requests."
      />

      <InlineAlert
        type="warning"
        title="Demonstration Module Only"
        message="Profiles shown here are sample demonstration specialists. Submitting a request stores a simulated booking in the database and does not connect to a live SEBI-registered advisor."
      />

      {error && <InlineAlert type="error" message={error} />}
      {success && <InlineAlert type="success" message={success} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sample Advisors */}
        <div className="lg:col-span-7 space-y-4">
          {advisors.map((adv) => {
            const isSelected = adv._id === selectedAdvisorId;
            return (
              <Surface
                key={adv._id}
                className={`p-5 transition-colors ${
                  isSelected ? 'ring-2 ring-[#0F2942] border-[#0F2942]' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                    {adv.avatarUrl && !imgErrors[adv._id] ? (
                      <img
                        src={adv.avatarUrl}
                        alt={adv.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [adv._id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-display font-semibold text-[#0F2942] bg-slate-200">
                        {adv.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-base font-semibold text-slate-900">
                          {adv.name}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {adv.specialization} · {adv.experienceYears} yrs experience
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant={isSelected ? 'primary' : 'outline'}
                        onClick={() => handleAdvisorSelect(adv)}
                      >
                        {isSelected ? 'Selected' : 'Select Advisor'}
                      </Button>
                    </div>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{adv.bio}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      Demo Slots: {adv.availableSlots.join(' · ')}
                    </p>
                  </div>
                </div>
              </Surface>
            );
          })}
        </div>

        {/* Booking Request Form */}
        <Surface className="lg:col-span-5 p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 pb-3 border-b border-slate-200">
            Request Demo Time Slot
          </h2>

          {!selectedAdvisor ? (
            <p className="mt-4 text-sm text-slate-600">No active demo advisors available.</p>
          ) : (
            <form onSubmit={handleBook} className="mt-4 space-y-4">
              <div>
                <p className="text-xs text-slate-500">Selected Sample Specialist</p>
                <p className="text-sm font-medium text-slate-900">{selectedAdvisor.name}</p>
              </div>

              <div>
                <label
                  htmlFor="book-date"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Preferred Date
                </label>
                <input
                  id="book-date"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 mb-1.5">
                  Demo Time Slot
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {selectedAdvisor.availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`py-2 px-3 text-xs font-medium rounded-md border cursor-pointer ${
                        timeSlot === slot
                          ? 'bg-[#0F2942] text-white border-[#0F2942]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="book-topic"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Discussion Topic
                </label>
                <input
                  id="book-topic"
                  type="text"
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="book-notes"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Notes (optional)
                </label>
                <textarea
                  id="book-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share goals or questions you want to cover..."
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

              <Button type="submit" disabled={submitting || !timeSlot} className="w-full">
                {submitting ? 'Submitting...' : 'Submit Demo Booking Request'}
              </Button>
            </form>
          )}
        </Surface>
      </div>

      {/* User's Demo Bookings Table */}
      <Surface className="p-6">
        <h2 className="font-display text-base font-semibold text-slate-900 mb-4">
          Your Demo Booking Requests
        </h2>
        {bookings.length === 0 ? (
          <p className="text-sm text-slate-600">No demo booking requests submitted yet.</p>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Advisor</th>
                  <th className="py-2.5 px-4">Date & Slot</th>
                  <th className="py-2.5 px-4">Topic</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {b.advisorId?.name || 'Sample Advisor'}
                    </td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {formatShortDate(b.preferredDate)} · {b.timeSlot}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{b.topic}</td>
                    <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">
                      {b.status}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {b.status === 'Pending' ? (
                        <button
                          type="button"
                          onClick={() => handleCancel(b._id)}
                          className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Surface>

      <DisclaimerBar />
    </div>
  );
}
