import { useEffect, useState } from 'react';
import {
  Shield,
  RefreshCw,
  CheckCircle2,
  Trash2,
  Radio,
  Plus,
  Lock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  fetchAdminDashboardSnapshot,
  adminCreateNewsArticle,
  adminUpdateNewsArticle,
  adminDeleteNewsArticle,
  adminCreateCategory,
  adminCreateOpportunity,
  adminUpdateOpportunity,
  adminDeleteOpportunity,
  adminCreateEvent,
  adminUpdateEvent,
  adminUpdateReportStatus,
  adminUpdateUserRole,
  adminUploadEditorialFile,
  adminTriggerIngestion,
  adminSeedStarterData,
} from '../services/adminService';
import { OPPORTUNITY_TYPES } from '../services/opportunitiesService';
import { EVENT_TYPES } from '../services/eventsService';
import { setPageTitle } from '../utils/formatters';
import VerificationBadge from '../components/ui/VerificationBadge';
import { LoadingState, ErrorState } from '../components/ui/StatusState';

export default function AdminPage() {
  const { isAdmin, authLoading, isFirebaseConfigured, showToast } = useApp();
  const [tab, setTab] = useState('overview');
  const [snapshot, setSnapshot] = useState({
    news: [],
    categories: [],
    opportunities: [],
    events: [],
    reports: [],
    users: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ingesting, setIngesting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Quick creation states
  const [newArticle, setNewArticle] = useState({
    title: '',
    summary: '',
    source_name: '',
    source_url: '',
    image_url: '',
    category_id: '',
    is_breaking: false,
    verification_status: 'officially_verified',
  });
  const [newCategory, setNewCategory] = useState({ name: '', name_ta: '', slug: '' });
  const [newOpp, setNewOpp] = useState({
    title: '',
    organization: '',
    description: '',
    opportunity_type: 'government_job',
    sector: 'government',
    work_mode: 'onsite',
    qualification: '',
    location: '',
    application_deadline: '',
    official_notification_url: '',
    application_url: '',
    source_url: '',
    verification_status: 'officially_verified',
  });
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    event_type: 'workshop',
    venue: '',
    location: '',
    organizer: '',
    start_date: '',
    registration_url: '',
    verification_status: 'officially_verified',
  });

  const loadSnapshot = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminDashboardSnapshot();
      setSnapshot(data);
      if (data.categories?.length && !newArticle.category_id) {
        setNewArticle((prev) => ({ ...prev, category_id: data.categories[0].id }));
      }
    } catch (err) {
      setError(err.message || 'Could not load admin dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageTitle('Admin Console');
    if (isAdmin || !isFirebaseConfigured) {
      loadSnapshot();
    } else {
      setLoading(false);
    }
  }, [isAdmin, isFirebaseConfigured]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10">
        <LoadingState label="Verifying administrator role..." />
      </div>
    );
  }

  // RBAC check when connected to live Firebase
  if (isFirebaseConfigured && !isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs">
          <Lock className="mx-auto h-10 w-10 text-[#9B1B1B]" />
          <h1 className="mt-3 font-editorial text-2xl font-bold text-zinc-950">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Only accounts with an authorized <code className="font-semibold">admin</code> or{' '}
            <code className="font-semibold">moderator</code> role in Firestore can manage official content.
          </p>
        </div>
      </div>
    );
  }

  async function handleRunIngestion() {
    setIngesting(true);
    try {
      const res = await adminTriggerIngestion();
      showToast(
        `Ingestion complete: ${res.ingestedArticlesChecked || 0} checked, ${res.expiredOpportunitiesMarked || 0} expired marked.`
      );
      loadSnapshot();
    } catch (err) {
      showToast(err.message || 'Ingestion failed.', 'error');
    } finally {
      setIngesting(false);
    }
  }

  async function handleImageUpload(e, bucket, onSuccess) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await adminUploadEditorialFile(bucket, file);
      onSuccess(url);
      showToast('File uploaded to Firebase Storage!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSeedFirestore() {
    setSeeding(true);
    try {
      const counts = await adminSeedStarterData();
      showToast(`Seeded ${counts.news} news, ${counts.opportunities} opportunities & ${counts.events} events!`);
      loadSnapshot();
    } catch (err) {
      showToast(err.message || 'Could not seed Firestore.', 'error');
    } finally {
      setSeeding(false);
    }
  }

  const pendingOpps = snapshot.opportunities.filter((o) => o.verification_status === 'user_submitted');
  const pendingEvents = snapshot.events.filter((e) => e.verification_status === 'user_submitted');
  const openReports = snapshot.reports.filter((r) => r.status === 'open');

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#9B1B1B]">
              <Shield className="h-4 w-4" />
              Ooru360 Editorial & Moderation Console
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-bold text-zinc-950">Admin Dashboard</h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSeedFirestore}
              disabled={seeding}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-900 hover:border-[#9B1B1B] disabled:opacity-60"
            >
              <Plus className="h-4 w-4 text-[#9B1B1B]" />
              {seeding ? 'Seeding Firestore...' : 'Seed Starter Content'}
            </button>
            <button
              type="button"
              onClick={handleRunIngestion}
              disabled={ingesting}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B1B1B] disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${ingesting ? 'animate-spin' : ''}`} />
              {ingesting ? 'Running RSS & Expiry Sync...' : 'Run Content Ingestion & Expiry Check'}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-zinc-100 pt-4">
          {[
            ['overview', 'Analytics'],
            ['news', `News (${snapshot.news.length})`],
            ['categories', `Categories (${snapshot.categories.length})`],
            ['opportunities', `Opportunities (${snapshot.opportunities.length})`],
            ['events', `Events (${snapshot.events.length})`],
            ['moderation', `Submissions & Reports (${pendingOpps.length + pendingEvents.length + openReports.length})`],
            ['users', `Users (${snapshot.users.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === id ? 'bg-[#9B1B1B] text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingState label="Loading admin snapshot..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadSnapshot} />}

      {!loading && !error && tab === 'overview' && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Published News', snapshot.news.length],
            ['Breaking Active', snapshot.news.filter((n) => n.is_breaking).length],
            ['Opportunities', snapshot.opportunities.length],
            ['Events', snapshot.events.length],
            ['Pending Reviews', pendingOpps.length + pendingEvents.length],
            ['Open Reports', openReports.length],
          ].map(([label, val]) => (
            <div key={label} className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs">
              <p className="text-xs font-medium text-zinc-500">{label}</p>
              <p className="mt-1 font-editorial text-3xl font-bold text-zinc-950">{val}</p>
            </div>
          ))}
        </div>
      )}

      {/* MANAGE NEWS */}
      {!loading && !error && tab === 'news' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminCreateNewsArticle(newArticle);
                showToast('News article published!');
                setNewArticle({
                  ...newArticle,
                  title: '',
                  summary: '',
                  source_name: '',
                  source_url: '',
                  image_url: '',
                });
                loadSnapshot();
              } catch (err) {
                showToast(err.message, 'error');
              }
            }}
            className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3 lg:col-span-4"
          >
            <h2 className="font-editorial text-xl font-bold text-zinc-950">Publish News Article</h2>
            <input
              required
              type="text"
              placeholder="Headline"
              value={newArticle.title}
              onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Verified summary"
              value={newArticle.summary}
              onChange={(e) => setNewArticle({ ...newArticle, summary: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              type="text"
              placeholder="Publisher / Source Name"
              value={newArticle.source_name}
              onChange={(e) => setNewArticle({ ...newArticle, source_name: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              type="url"
              placeholder="Original Source URL"
              value={newArticle.source_url}
              onChange={(e) => setNewArticle({ ...newArticle, source_url: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <select
              value={newArticle.category_id}
              onChange={(e) => setNewArticle({ ...newArticle, category_id: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              {snapshot.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <input
                type="url"
                placeholder="Image URL (or upload)"
                value={newArticle.image_url}
                onChange={(e) => setNewArticle({ ...newArticle, image_url: e.target.value })}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs"
              />
              <label className="cursor-pointer rounded-lg border border-zinc-300 px-2.5 py-2 text-xs font-semibold hover:bg-zinc-50">
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageUpload(e, 'news-images', (url) =>
                      setNewArticle({ ...newArticle, image_url: url })
                    )
                  }
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700">
              <input
                type="checkbox"
                checked={newArticle.is_breaking}
                onChange={(e) => setNewArticle({ ...newArticle, is_breaking: e.target.checked })}
                className="h-4 w-4 accent-[#9B1B1B]"
              />
              Mark as Breaking News
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#9B1B1B] py-2.5 text-xs font-semibold text-white"
            >
              Publish Article
            </button>
          </form>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3 lg:col-span-8">
            <h2 className="font-editorial text-xl font-bold text-zinc-950">Existing Articles</h2>
            <div className="divide-y divide-zinc-100">
              {snapshot.news.map((n) => (
                <div key={n.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-zinc-900 truncate">{n.title}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                      <span>{n.source_name}</span>
                      <VerificationBadge status={n.verification_status} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await adminUpdateNewsArticle(n.id, { is_breaking: !n.is_breaking });
                          loadSnapshot();
                        } catch (err) {
                          showToast(err.message, 'error');
                        }
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        n.is_breaking
                          ? 'border-[#9B1B1B] bg-[#9B1B1B] text-white'
                          : 'border-zinc-300 text-zinc-700'
                      }`}
                    >
                      <Radio className="h-3 w-3" />
                      {n.is_breaking ? 'Breaking On' : 'Set Breaking'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await adminDeleteNewsArticle(n.id);
                          loadSnapshot();
                        } catch (err) {
                          showToast(err.message, 'error');
                        }
                      }}
                      className="rounded-lg border border-zinc-200 p-1.5 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE CATEGORIES */}
      {!loading && !error && tab === 'categories' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminCreateCategory(newCategory);
                showToast('Category created!');
                setNewCategory({ name: '', name_ta: '', slug: '' });
                loadSnapshot();
              } catch (err) {
                showToast(err.message, 'error');
              }
            }}
            className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3"
          >
            <h2 className="font-editorial text-xl font-bold">Add Category</h2>
            <input
              required
              placeholder="Name (English)"
              value={newCategory.name}
              onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Name (Tamil)"
              value={newCategory.name_ta}
              onChange={(e) => setNewCategory({ ...newCategory, name_ta: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Slug (e.g. agriculture)"
              value={newCategory.slug}
              onChange={(e) => setNewCategory({ ...newCategory, slug: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-xl bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white">
              <Plus className="h-4 w-4" /> Add Category
            </button>
          </form>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5">
            <h2 className="font-editorial text-xl font-bold mb-3">Active Categories</h2>
            <div className="flex flex-wrap gap-2">
              {snapshot.categories.map((c) => (
                <span key={c.id} className="rounded-full border border-zinc-200 bg-[#FAF8F5] px-3 py-1 text-xs font-semibold">
                  {c.name} {c.name_ta ? `(${c.name_ta})` : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE OPPORTUNITIES */}
      {!loading && !error && tab === 'opportunities' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminCreateOpportunity({
                  ...newOpp,
                  source_url: newOpp.source_url || newOpp.application_url,
                });
                showToast('Opportunity published!');
                loadSnapshot();
              } catch (err) {
                showToast(err.message, 'error');
              }
            }}
            className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3 lg:col-span-4"
          >
            <h2 className="font-editorial text-xl font-bold">Publish Opportunity</h2>
            <input
              required
              placeholder="Title"
              value={newOpp.title}
              onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Organization"
              value={newOpp.organization}
              onChange={(e) => setNewOpp({ ...newOpp, organization: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <select
              value={newOpp.opportunity_type}
              onChange={(e) => setNewOpp({ ...newOpp, opportunity_type: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              {OPPORTUNITY_TYPES.filter((t) => t.value !== 'all').map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Qualification"
              value={newOpp.qualification}
              onChange={(e) => setNewOpp({ ...newOpp, qualification: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Location"
              value={newOpp.location}
              onChange={(e) => setNewOpp({ ...newOpp, location: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={newOpp.application_deadline}
              onChange={(e) => setNewOpp({ ...newOpp, application_deadline: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              type="url"
              placeholder="Official Application URL"
              value={newOpp.application_url}
              onChange={(e) => setNewOpp({ ...newOpp, application_url: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <div className="flex items-center gap-2">
              <input
                type="url"
                placeholder="Official PDF URL (or upload)"
                value={newOpp.official_notification_url}
                onChange={(e) =>
                  setNewOpp({ ...newOpp, official_notification_url: e.target.value })
                }
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs"
              />
              <label className="cursor-pointer rounded-lg border border-zinc-300 px-2.5 py-2 text-xs font-semibold">
                PDF
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleImageUpload(e, 'official-docs', (url) =>
                      setNewOpp({ ...newOpp, official_notification_url: url })
                    )
                  }
                />
              </label>
            </div>
            <textarea
              required
              rows={2}
              placeholder="Description"
              value={newOpp.description}
              onChange={(e) => setNewOpp({ ...newOpp, description: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="w-full rounded-xl bg-[#9B1B1B] py-2.5 text-xs font-semibold text-white">
              Publish Opportunity
            </button>
          </form>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3 lg:col-span-8">
            <h2 className="font-editorial text-xl font-bold">Opportunities Directory</h2>
            <div className="divide-y divide-zinc-100">
              {snapshot.opportunities.map((opp) => (
                <div key={opp.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-zinc-900">{opp.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span>{opp.organization}</span>
                      <VerificationBadge status={opp.verification_status} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={opp.verification_status}
                      onChange={async (e) => {
                        try {
                          await adminUpdateOpportunity(opp.id, { verification_status: e.target.value });
                          loadSnapshot();
                        } catch (err) {
                          showToast(err.message, 'error');
                        }
                      }}
                      className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs font-semibold"
                    >
                      <option value="officially_verified">Officially Verified</option>
                      <option value="source_checked">Source Checked</option>
                      <option value="user_submitted">User Submitted</option>
                      <option value="unverified">Unverified</option>
                      <option value="expired">Expired</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await adminDeleteOpportunity(opp.id);
                          loadSnapshot();
                        } catch (err) {
                          showToast(err.message, 'error');
                        }
                      }}
                      className="rounded-lg border border-zinc-200 p-1.5 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE EVENTS */}
      {!loading && !error && tab === 'events' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await adminCreateEvent({
                  ...newEvent,
                  start_date: new Date(newEvent.start_date).toISOString(),
                });
                showToast('Event published!');
                loadSnapshot();
              } catch (err) {
                showToast(err.message, 'error');
              }
            }}
            className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3 lg:col-span-4"
          >
            <h2 className="font-editorial text-xl font-bold">Create Event</h2>
            <input
              required
              placeholder="Event Title"
              value={newEvent.title}
              onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <select
              value={newEvent.event_type}
              onChange={(e) => setNewEvent({ ...newEvent, event_type: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              {EVENT_TYPES.filter((t) => t.value !== 'all').map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <input
              required
              type="datetime-local"
              value={newEvent.start_date}
              onChange={(e) => setNewEvent({ ...newEvent, start_date: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Venue"
              value={newEvent.venue}
              onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Location"
              value={newEvent.location}
              onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Organizer"
              value={newEvent.organizer}
              onChange={(e) => setNewEvent({ ...newEvent, organizer: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Description"
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="w-full rounded-xl bg-[#9B1B1B] py-2.5 text-xs font-semibold text-white">
              Publish Event
            </button>
          </form>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3 lg:col-span-8">
            <h2 className="font-editorial text-xl font-bold">Events List</h2>
            <div className="divide-y divide-zinc-100">
              {snapshot.events.map((evt) => (
                <div key={evt.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold text-sm text-zinc-900">{evt.title}</p>
                    <p className="text-xs text-zinc-500">
                      {evt.venue}, {evt.location}
                    </p>
                  </div>
                  <VerificationBadge status={evt.verification_status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODERATION & REPORTS */}
      {!loading && !error && tab === 'moderation' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
            <h2 className="font-editorial text-xl font-bold">User Submissions Queue</h2>
            {pendingOpps.length === 0 && pendingEvents.length === 0 ? (
              <p className="text-xs text-zinc-500">No pending user submissions.</p>
            ) : (
              <div className="space-y-3">
                {pendingOpps.map((o) => (
                  <div key={o.id} className="rounded-xl border border-zinc-200 p-3 text-xs space-y-2">
                    <p className="font-bold text-zinc-900">[Opportunity] {o.title}</p>
                    <p className="text-zinc-600">{o.organization} • {o.application_url}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await adminUpdateOpportunity(o.id, { verification_status: 'source_checked' });
                            loadSnapshot();
                          } catch (err) {
                            showToast(err.message, 'error');
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1 text-white font-semibold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Verify & Approve
                      </button>
                    </div>
                  </div>
                ))}
                {pendingEvents.map((evt) => (
                  <div key={evt.id} className="rounded-xl border border-zinc-200 p-3 text-xs space-y-2">
                    <p className="font-bold text-zinc-900">[Event] {evt.title}</p>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await adminUpdateEvent(evt.id, { verification_status: 'source_checked' });
                          loadSnapshot();
                        } catch (err) {
                          showToast(err.message, 'error');
                        }
                      }}
                      className="rounded-lg bg-emerald-700 px-3 py-1 text-white font-semibold"
                    >
                      Verify Event
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
            <h2 className="font-editorial text-xl font-bold">Content Accuracy Reports</h2>
            {snapshot.reports.length === 0 ? (
              <p className="text-xs text-zinc-500">No reports submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {snapshot.reports.map((rep) => (
                  <div key={rep.id} className="rounded-xl border border-zinc-200 p-3 text-xs space-y-2">
                    <div className="flex justify-between font-bold">
                      <span className="uppercase text-[#9B1B1B]">{rep.content_type}</span>
                      <span className="uppercase text-zinc-500">{rep.status}</span>
                    </div>
                    <p className="font-semibold text-zinc-900">{rep.reason}</p>
                    {rep.details && <p className="text-zinc-600">{rep.details}</p>}
                    <div className="flex gap-2">
                      {['resolved', 'dismissed'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={async () => {
                            try {
                              await adminUpdateReportStatus(rep.id, st);
                              loadSnapshot();
                            } catch (err) {
                              showToast(err.message, 'error');
                            }
                          }}
                          className="rounded-lg border border-zinc-300 px-2.5 py-1 font-semibold capitalize hover:bg-zinc-50"
                        >
                          Mark {st}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MANAGE USERS */}
      {!loading && !error && tab === 'users' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
          <h2 className="font-editorial text-xl font-bold mb-3">Registered Profiles</h2>
          <div className="divide-y divide-zinc-100">
            {snapshot.users.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-bold text-zinc-900">{u.full_name || 'Citizen User'}</p>
                  <p className="text-zinc-500">{[u.city, u.state].filter(Boolean).join(', ')}</p>
                </div>
                <select
                  value={u.role}
                  onChange={async (e) => {
                    try {
                      await adminUpdateUserRole(u.id, e.target.value);
                      loadSnapshot();
                      showToast('Role updated');
                    } catch (err) {
                      showToast(err.message, 'error');
                    }
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 font-semibold"
                >
                  <option value="citizen">Citizen</option>
                  <option value="moderator">Moderator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
