import { useEffect, useState } from 'react';
import { Link, useSearchParams, useOutletContext } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Calendar,
  Award,
  Settings,
  Sparkles,
  Upload,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  updateUserPreferences,
  updateUserProfile,
  uploadUserAvatar,
  upsertApplication,
} from '../services/userService';
import { fetchNewsArticles } from '../services/newsService';
import { EXAM_OPTIONS } from '../services/currentAffairsService';
import { getDeadlineBadge, setPageTitle } from '../utils/formatters';
import { formatLocationLabel } from '../utils/locationHelpers';
import NewsCard from '../components/news/NewsCard';
import { EmptyState } from '../components/ui/StatusState';

const CATEGORY_CHOICES = [
  'local',
  'state',
  'national',
  'international',
  'politics',
  'business',
  'economy',
  'technology',
  'science',
  'environment',
  'health',
  'education',
  'sports',
  'entertainment',
];

export default function DashboardPage() {
  const {
    user,
    profile,
    language,
    setLanguage,
    location,
    dashboardData,
    refreshDashboard,
    refreshProfile,
    showToast,
    isFirebaseConfigured,
  } = useApp();
  const { openLocationModal } = useOutletContext() || {};
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'foryou');
  const [forYouNews, setForYouNews] = useState([]);

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [preferredCategories, setPreferredCategories] = useState(
    dashboardData.preferences?.preferred_categories || ['local', 'state', 'national', 'economy']
  );
  const [preferredExams, setPreferredExams] = useState(
    dashboardData.preferences?.preferred_exam_types || []
  );
  const [notifPrefs, setNotifPrefs] = useState(
    dashboardData.preferences?.notification_preferences || {
      breaking_news: true,
      local_updates: true,
      opportunity_deadlines: true,
      new_recruitment: true,
      upcoming_events: false,
      current_affairs: false,
      email_digest: true,
    }
  );
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    setPageTitle('My Dashboard');
    if (profile?.full_name) setFullName(profile.full_name);
    if (dashboardData.preferences) {
      setPreferredCategories(dashboardData.preferences.preferred_categories || []);
      setPreferredExams(dashboardData.preferences.preferred_exam_types || []);
      if (dashboardData.preferences.notification_preferences) {
        setNotifPrefs(dashboardData.preferences.notification_preferences);
      }
    }
  }, [profile, dashboardData.preferences]);

  useEffect(() => {
    fetchNewsArticles({ sortBy: 'relevance', userLocation: location, pageSize: 30 })
      .then((res) => {
        const cats = preferredCategories;
        const personalized = (res.allArticles || []).filter(
          (a) => cats.length === 0 || cats.includes(a.category?.slug)
        );
        setForYouNews(personalized.slice(0, 6));
      })
      .catch(console.error);
  }, [location, preferredCategories]);

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      const url = await uploadUserAvatar(user.id, file);
      await updateUserProfile(user.id, { avatar_url: url });
      await refreshProfile();
      showToast('Profile photo updated!');
    } catch (err) {
      showToast(err.message || 'Avatar upload failed.', 'error');
    }
  }

  async function handleSavePreferences(e) {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      if (user && isFirebaseConfigured) {
        await updateUserProfile(user.id, {
          full_name: fullName.trim(),
          preferred_language: language,
        });
        await refreshProfile();
      }
      await updateUserPreferences(user?.id, {
        preferred_categories: preferredCategories,
        preferred_exam_types: preferredExams,
        notification_preferences: notifPrefs,
      });
      await refreshDashboard();
      showToast('Preferences saved!');
    } catch (err) {
      showToast(err.message || 'Could not save preferences.', 'error');
    } finally {
      setSavingPrefs(false);
    }
  }

  const upcomingDeadlines = (dashboardData.savedOpportunities || []).filter(
    (o) => !getDeadlineBadge(o.application_deadline).isExpired
  );

  const tabs = [
    { id: 'foryou', label: 'For You', icon: Sparkles },
    { id: 'saved-news', label: `Saved News (${dashboardData.savedArticles.length})`, icon: Bookmark },
    { id: 'opportunities', label: `Opportunities & Tracker (${dashboardData.applications.length})`, icon: Briefcase },
    { id: 'exams', label: `Quiz & Notes (${dashboardData.quizAttempts.length})`, icon: Award },
    { id: 'preferences', label: 'Preferences', icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#9B1B1B]">
              Personal Workspace
            </p>
            <h1 className="mt-1 font-editorial text-3xl font-bold text-zinc-950">
              {profile?.full_name ? `Welcome, ${profile.full_name}` : 'Your Ooru360 Dashboard'}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-600">
              <MapPin className="h-3.5 w-3.5 text-[#9B1B1B]" />
              <span>{formatLocationLabel(location)}</span>
              <span>•</span>
              <button
                type="button"
                onClick={openLocationModal}
                className="font-semibold text-[#9B1B1B] hover:underline"
              >
                Update Location
              </button>
            </p>
          </div>

          {!user && isFirebaseConfigured && (
            <Link
              to="/auth"
              className="rounded-xl bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white"
            >
              Sign in to sync across devices
            </Link>
          )}
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-zinc-100 pt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearchParams({ tab: tab.id });
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-[#9B1B1B] text-white'
                    : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* FOR YOU TAB */}
      {activeTab === 'foryou' && (
        <div className="space-y-6">
          {upcomingDeadlines.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-amber-950">
                <Calendar className="h-4 w-4 text-[#9B1B1B]" />
                Upcoming Saved Opportunity Deadlines
              </h2>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingDeadlines.map((o) => (
                  <Link
                    key={o.id}
                    to={`/opportunities/${o.id}`}
                    className="rounded-xl border border-amber-200 bg-white p-3 text-xs hover:border-[#9B1B1B]"
                  >
                    <span className="font-bold text-zinc-900 line-clamp-1">{o.title}</span>
                    <span className="mt-0.5 block text-zinc-500">
                      {getDeadlineBadge(o.application_deadline).label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {forYouNews.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      )}

      {/* SAVED NEWS TAB */}
      {activeTab === 'saved-news' && (
        <div>
          {dashboardData.savedArticles.length === 0 ? (
            <EmptyState
              title="No saved articles yet"
              description="Bookmark articles while reading to keep important updates handy."
              action={
                <Link to="/news" className="rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white">
                  Browse News
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {dashboardData.savedArticles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* OPPORTUNITIES & APPLICATION TRACKER TAB */}
      {activeTab === 'opportunities' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
            <h2 className="font-editorial text-xl font-bold text-zinc-950">Application Tracker</h2>
            {dashboardData.applications.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Open any opportunity and click &ldquo;Mark as Applied & Track&rdquo; to manage statuses and notes.
              </p>
            ) : (
              <div className="space-y-3">
                {dashboardData.applications.map((app) => (
                  <div key={app.id || app.opportunity_id} className="rounded-xl border border-zinc-200 p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/opportunities/${app.opportunity_id}`}
                        className="font-bold text-sm text-zinc-950 hover:text-[#9B1B1B]"
                      >
                        {app.opportunity?.title || 'Tracked Opportunity'}
                      </Link>
                      <select
                        value={app.application_status}
                        onChange={async (e) => {
                          await upsertApplication({
                            userId: user?.id,
                            opportunityId: app.opportunity_id,
                            applicationStatus: e.target.value,
                            notes: app.notes || '',
                            reminderEnabled: app.reminder_enabled,
                          });
                          refreshDashboard();
                          showToast('Status updated');
                        }}
                        className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="preparing">Preparing</option>
                        <option value="applied">Applied</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="interview">Interview</option>
                        <option value="selected">Selected</option>
                        <option value="rejected">Not Selected</option>
                        <option value="withdrawn">Withdrawn</option>
                      </select>
                    </div>
                    {app.notes && <p className="text-xs text-zinc-600">Notes: {app.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
            <h2 className="font-editorial text-xl font-bold text-zinc-950">Saved Opportunities</h2>
            {dashboardData.savedOpportunities.length === 0 ? (
              <p className="text-xs text-zinc-500">No saved opportunities yet.</p>
            ) : (
              <div className="space-y-3">
                {dashboardData.savedOpportunities.map((opp) => (
                  <Link
                    key={opp.id}
                    to={`/opportunities/${opp.id}`}
                    className="block rounded-xl border border-zinc-200 p-4 hover:border-[#9B1B1B]"
                  >
                    <p className="font-bold text-sm text-zinc-950">{opp.title}</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {opp.organization} • {getDeadlineBadge(opp.application_deadline).label}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* EXAMS & QUIZ HISTORY TAB */}
      {activeTab === 'exams' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
            <h2 className="font-editorial text-xl font-bold text-zinc-950">Quiz History</h2>
            {dashboardData.quizAttempts.length === 0 ? (
              <p className="text-xs text-zinc-500">No quizzes attempted yet.</p>
            ) : (
              <ul className="space-y-2">
                {dashboardData.quizAttempts.map((q) => (
                  <li key={q.id} className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-4 py-2.5 text-xs">
                    <span>{new Date(q.completed_at).toLocaleString('en-IN')}</span>
                    <span className="font-bold text-[#9B1B1B]">
                      {q.score} / {q.total_questions}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
            <h2 className="font-editorial text-xl font-bold text-zinc-950">Bookmarked Current Affairs</h2>
            {dashboardData.savedCurrentAffairs.length === 0 ? (
              <p className="text-xs text-zinc-500">Bookmark notes in Current Affairs to revise later.</p>
            ) : (
              <ul className="space-y-2">
                {dashboardData.savedCurrentAffairs.map((c) => (
                  <li key={c.id} className="rounded-xl border border-zinc-200 p-3 text-xs">
                    <span className="font-bold text-[#9B1B1B] uppercase">{c.subject}</span>
                    <p className="mt-1 font-semibold text-zinc-900">{c.headline}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* PREFERENCES TAB */}
      {activeTab === 'preferences' && (
        <form onSubmit={handleSavePreferences} className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700">Preferred Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                <option value="en">English</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>
          </div>

          {user && isFirebaseConfigured && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700">Profile Avatar</label>
              <label className="mt-1.5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50">
                <Upload className="h-4 w-4 text-[#9B1B1B]" />
                Upload Photo
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>
          )}

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-700">Favorite News Categories</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORY_CHOICES.map((cat) => {
                const active = preferredCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setPreferredCategories((prev) =>
                        prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
                      )
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize transition ${
                      active
                        ? 'border-[#9B1B1B] bg-[#9B1B1B] text-white'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-700">Target Competitive Exams</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {EXAM_OPTIONS.map((ex) => {
                const active = preferredExams.includes(ex);
                return (
                  <button
                    key={ex}
                    type="button"
                    onClick={() =>
                      setPreferredExams((prev) =>
                        prev.includes(ex) ? prev.filter((c) => c !== ex) : [...prev, ex]
                      )
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? 'border-[#9B1B1B] bg-[#9B1B1B]/10 text-[#9B1B1B]'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-700'
                    }`}
                  >
                    {ex}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-zinc-700">Notification Preferences</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['breaking_news', 'Breaking news alerts'],
                ['local_updates', 'Important local updates'],
                ['opportunity_deadlines', 'Saved opportunity deadlines'],
                ['new_recruitment', 'New recruitment notifications'],
                ['upcoming_events', 'Upcoming nearby events'],
                ['current_affairs', 'Daily current affairs reminders'],
                ['email_digest', 'Email notification digest'],
              ].map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-zinc-800"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(notifPrefs[key])}
                    onChange={(e) => setNotifPrefs({ ...notifPrefs, [key]: e.target.checked })}
                    className="h-4 w-4 accent-[#9B1B1B]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPrefs}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1B1B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7F1515]"
          >
            <CheckCircle2 className="h-4 w-4" />
            {savingPrefs ? 'Saving...' : 'Save Preferences'}
          </button>
        </form>
      )}
    </div>
  );
}
