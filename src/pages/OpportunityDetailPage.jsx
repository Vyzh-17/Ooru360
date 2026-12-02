import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Flag,
  GraduationCap,
  IndianRupee,
  MapPin,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchOpportunityById } from '../services/opportunitiesService';
import { upsertApplication } from '../services/userService';
import { formatDate, getDeadlineBadge, setPageTitle } from '../utils/formatters';
import VerificationBadge from '../components/ui/VerificationBadge';
import ReportModal from '../components/ui/ReportModal';
import { LoadingState, ErrorState } from '../components/ui/StatusState';

const APPLICATION_STATUSES = [
  { value: 'preparing', label: 'Preparing' },
  { value: 'applied', label: 'Applied' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interview', label: 'Interview Stage' },
  { value: 'selected', label: 'Selected / Offer' },
  { value: 'rejected', label: 'Not Selected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const {
    language,
    user,
    dashboardData,
    refreshDashboard,
    handleBookmarkOpportunity,
    showToast,
  } = useApp();

  const [opp, setOpp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reportOpen, setReportOpen] = useState(false);

  const existingApplication = (dashboardData.applications || []).find(
    (a) => a.opportunity_id === id || a.opportunity?.id === id
  );

  const [appStatus, setAppStatus] = useState('applied');
  const [notes, setNotes] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [savingTracker, setSavingTracker] = useState(false);

  useEffect(() => {
    if (existingApplication) {
      setAppStatus(existingApplication.application_status || 'applied');
      setNotes(existingApplication.notes || '');
      setReminderEnabled(existingApplication.reminder_enabled ?? true);
    }
  }, [existingApplication]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOpportunityById(id);
      setOpp(data);
      setPageTitle(data.title, `${data.organization} — ${data.location}`);
    } catch (err) {
      setError(err.message || 'Opportunity not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  async function handleSaveApplication(e) {
    e.preventDefault();
    setSavingTracker(true);
    try {
      await upsertApplication({
        userId: user?.id,
        opportunityId: opp.id,
        applicationStatus: appStatus,
        notes,
        reminderEnabled,
      });
      await refreshDashboard();
      showToast('Application status & notes updated!');
    } catch (err) {
      showToast(err.message || 'Could not update application tracker.', 'error');
    } finally {
      setSavingTracker(false);
    }
  }

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: opp.title, text: opp.organization, url });
        return;
      } catch {
        // Fallback
      }
    }
    navigator.clipboard?.writeText(url);
    showToast('Opportunity link copied');
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <LoadingState label="Loading opportunity details..." />
      </div>
    );
  }

  if (error || !opp) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <ErrorState message={error || 'Opportunity not found.'} onRetry={loadData} />
      </div>
    );
  }

  const isSaved = (dashboardData.savedOpportunities || []).some((o) => o.id === opp.id);
  const deadlineInfo = getDeadlineBadge(opp.application_deadline);
  const badgeStatus =
    deadlineInfo.isExpired || opp.verification_status === 'expired'
      ? 'expired'
      : opp.verification_status;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        to="/opportunities"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-[#9B1B1B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Opportunities
      </Link>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <VerificationBadge status={badgeStatus} language={language} />
            <span className="rounded-full bg-zinc-100 px-3 py-0.5 text-xs font-semibold text-zinc-700 capitalize">
              {opp.sector} • {opp.work_mode}
            </span>
          </div>
          <span
            className={`rounded-full px-3 py-0.5 text-xs font-bold ${
              deadlineInfo.tone === 'urgent'
                ? 'bg-[#9B1B1B]/10 text-[#9B1B1B]'
                : deadlineInfo.tone === 'expired'
                ? 'bg-rose-100 text-rose-800'
                : 'bg-zinc-100 text-zinc-700'
            }`}
          >
            {deadlineInfo.label}
          </span>
        </div>

        <h1 className="mt-3 font-editorial text-2xl font-bold text-zinc-950 sm:text-3xl">
          {opp.title}
        </h1>

        <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-zinc-700">
          <Building2 className="h-4 w-4 text-[#9B1B1B]" />
          {opp.organization}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-zinc-200 bg-[#FAF8F5] p-4 text-xs sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9B1B1B]" />
            <div>
              <span className="block font-semibold text-zinc-500">Location</span>
              <span className="font-semibold text-zinc-900">{opp.location}</span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#9B1B1B]" />
            <div>
              <span className="block font-semibold text-zinc-500">Qualification</span>
              <span className="font-semibold text-zinc-900">{opp.qualification}</span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <IndianRupee className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <div>
              <span className="block font-semibold text-zinc-500">Salary / Stipend</span>
              <span className="font-semibold text-zinc-900">
                {opp.salary_or_stipend || 'As per official norms'}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#9B1B1B]" />
            <div>
              <span className="block font-semibold text-zinc-500">Application Window</span>
              <span className="font-semibold text-zinc-900">
                {formatDate(opp.application_start)} → {formatDate(opp.application_deadline)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-900">Overview</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">{opp.description}</p>
          </div>

          {opp.eligibility && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-900">
                Eligibility & Criteria
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-700">{opp.eligibility}</p>
            </div>
          )}

          {opp.age_limit && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-900">Age Limit</h2>
              <p className="mt-1 text-sm text-zinc-700">{opp.age_limit}</p>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={opp.application_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1B1B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#7F1515]"
            >
              Official Application Link
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {opp.official_notification_url && (
              <a
                href={opp.official_notification_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
              >
                <FileText className="h-3.5 w-3.5 text-[#9B1B1B]" />
                Official Notification
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleBookmarkOpportunity(opp.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isSaved
                  ? 'border-[#9B1B1B] bg-[#9B1B1B]/10 text-[#9B1B1B]'
                  : 'border-zinc-300 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share
            </button>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-700 hover:text-rose-700"
            >
              <Flag className="h-3.5 w-3.5" />
              Report
            </button>
          </div>
        </div>
      </div>

      {/* Personal Application Tracker */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl font-bold text-zinc-950">
              Application Tracker & Personal Notes
            </h2>
            <p className="text-xs text-zinc-500">
              Mark as applied, monitor interview stages, and enable deadline reminders.
            </p>
          </div>
          {existingApplication && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Tracked
            </span>
          )}
        </div>

        <form onSubmit={handleSaveApplication} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-700">Application Status</label>
              <select
                value={appStatus}
                onChange={(e) => setAppStatus(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                {APPLICATION_STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-xs font-semibold text-zinc-800 w-full">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#9B1B1B]"
                />
                <Bell className="h-4 w-4 text-[#9B1B1B]" />
                Notify me before application deadline
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700">Personal Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Registration ID, exam date, documents needed..."
              className="mt-1 w-full rounded-xl border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={savingTracker}
            className="rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#9B1B1B] disabled:opacity-60"
          >
            {savingTracker ? 'Saving...' : existingApplication ? 'Update Tracker' : 'Mark as Applied & Track'}
          </button>
        </form>
      </section>

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        contentType="opportunity"
        contentId={opp.id}
        contentTitle={opp.title}
        userId={user?.id}
      />
    </div>
  );
}
