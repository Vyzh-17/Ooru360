import { useEffect, useState } from 'react';
import { Calendar, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EVENT_TYPES, fetchEvents, submitUserEvent } from '../services/eventsService';
import { setPageTitle } from '../utils/formatters';
import EventCard from '../components/events/EventCard';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StatusState';

export default function EventsPage() {
  const { user, showToast } = useApp();

  const [eventType, setEventType] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('upcoming');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    event_type: 'workshop',
    venue: '',
    location: '',
    organizer: '',
    start_date: '',
    registration_url: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEvents({ eventType, location: locationFilter, dateFilter });
      setEvents(data);
    } catch (err) {
      setError(err.message || 'Could not load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageTitle("Events & What's Happening");
    loadEvents();
  }, [eventType, locationFilter, dateFilter]);

  async function handleSubmitEvent(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitUserEvent(
        {
          ...form,
          start_date: new Date(form.start_date).toISOString(),
          source_url: form.registration_url || null,
        },
        user?.id
      );
      showToast('Event submitted for verification!');
      setModalOpen(false);
      setForm({
        title: '',
        description: '',
        event_type: 'workshop',
        venue: '',
        location: '',
        organizer: '',
        start_date: '',
        registration_url: '',
      });
      loadEvents();
    } catch (err) {
      showToast(err.message || 'Could not submit event.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#9B1B1B]">
              <Calendar className="h-4 w-4" />
              What&apos;s Happening Around You
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-bold text-zinc-950">
              Events, Workshops, Festivals & Meetups
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Discover local civic gatherings, college festivals, exhibitions, tech meetups, and public workshops.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B1B1B]"
          >
            <Plus className="h-4 w-4" />
            Submit Event
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-3">
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            aria-label="Filter by event category"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Filter by city or district..."
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            <option value="upcoming">All Upcoming</option>
            <option value="week">Next 7 Days</option>
            <option value="month">Next 30 Days</option>
          </select>
        </div>
      </div>

      {loading && <LoadingState label="Loading upcoming events..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadEvents} />}
      {!loading && !error && events.length === 0 && (
        <EmptyState
          title="No events match your filters"
          description="Try clearing the city filter or expanding the date range."
          action={
            <button
              type="button"
              onClick={() => {
                setEventType('all');
                setLocationFilter('');
                setDateFilter('upcoming');
              }}
              className="rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white"
            >
              Reset Filters
            </button>
          }
        />
      )}

      {!loading && !error && events.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((evt) => (
            <EventCard key={evt.id} event={evt} />
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="font-editorial text-xl font-bold text-zinc-950">Submit a Public Event</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitEvent} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-zinc-700">Event Title *</label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-700">Category *</label>
                  <select
                    value={form.event_type}
                    onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
                  >
                    {EVENT_TYPES.filter((t) => t.value !== 'all').map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700">Date & Time *</label>
                  <input
                    required
                    type="datetime-local"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-700">Venue *</label>
                  <input
                    required
                    type="text"
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-700">City / Location *</label>
                  <input
                    required
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Organizer *</label>
                <input
                  required
                  type="text"
                  value={form.organizer}
                  onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Registration / Info URL</label>
                <input
                  type="url"
                  value={form.registration_url}
                  onChange={(e) => setForm({ ...form, registration_url: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white"
                >
                  {submitting ? 'Submitting...' : 'Submit Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
