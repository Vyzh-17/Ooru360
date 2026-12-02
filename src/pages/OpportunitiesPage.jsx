import { useEffect, useState } from 'react';
import { Briefcase, Plus, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  OPPORTUNITY_TYPES,
  fetchOpportunities,
  submitUserOpportunity,
} from '../services/opportunitiesService';
import { setPageTitle } from '../utils/formatters';
import OpportunityCard from '../components/opportunities/OpportunityCard';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StatusState';

export default function OpportunitiesPage() {
  const { user, showToast } = useApp();

  const [type, setType] = useState('all');
  const [sector, setSector] = useState('all');
  const [workMode, setWorkMode] = useState('all');
  const [experienceLevel, setExperienceLevel] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [qualification, setQualification] = useState('');
  const [organization, setOrganization] = useState('');
  const [search, setSearch] = useState('');
  const [showExpired, setShowExpired] = useState(false);

  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  const [formState, setFormState] = useState({
    title: '',
    organization: '',
    description: '',
    opportunity_type: 'government_job',
    sector: 'government',
    work_mode: 'onsite',
    experience_level: 'fresher',
    qualification: '',
    eligibility: '',
    age_limit: '',
    location: '',
    salary_or_stipend: '',
    application_deadline: '',
    official_notification_url: '',
    application_url: '',
    source_url: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadOpportunities = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOpportunities({
        type,
        sector,
        workMode,
        experienceLevel,
        location: locationFilter,
        qualification,
        organization,
        search,
        showExpired,
      });
      setOpportunities(data);
    } catch (err) {
      setError(err.message || 'Could not load opportunities.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageTitle('Opportunities & Recruitment');
    loadOpportunities();
  }, [type, sector, workMode, experienceLevel, locationFilter, qualification, organization, search, showExpired]);

  function clearAllFilters() {
    setType('all');
    setSector('all');
    setWorkMode('all');
    setExperienceLevel('all');
    setLocationFilter('');
    setQualification('');
    setOrganization('');
    setSearch('');
  }

  async function handleSubmitOpportunity(e) {
    e.preventDefault();
    if (!formState.title.trim() || !formState.organization.trim() || !formState.application_url.trim()) {
      showToast('Title, organization, and application link are required.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await submitUserOpportunity(
        {
          ...formState,
          source_url: formState.source_url || formState.application_url,
        },
        user?.id
      );
      showToast('Submitted for admin verification! Thank you.');
      setSubmitModalOpen(false);
      setFormState({
        title: '',
        organization: '',
        description: '',
        opportunity_type: 'government_job',
        sector: 'government',
        work_mode: 'onsite',
        experience_level: 'fresher',
        qualification: '',
        eligibility: '',
        age_limit: '',
        location: '',
        salary_or_stipend: '',
        application_deadline: '',
        official_notification_url: '',
        application_url: '',
        source_url: '',
      });
      loadOpportunities();
    } catch (err) {
      showToast(err.message || 'Submission failed.', 'error');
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
              <Briefcase className="h-4 w-4" />
              Verified Recruitment & Discovery Portal
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-bold text-zinc-950">
              Jobs, Internships, Scholarships & Hackathons
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Every listing highlights verification status, eligibility, deadline countdown, and direct official links.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-1">
              <button
                type="button"
                onClick={() => setShowExpired(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  !showExpired ? 'bg-[#9B1B1B] text-white' : 'text-zinc-600'
                }`}
              >
                Active Opportunities
              </button>
              <button
                type="button"
                onClick={() => setShowExpired(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  showExpired ? 'bg-zinc-900 text-white' : 'text-zinc-600'
                }`}
              >
                Expired Archive
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSubmitModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#9B1B1B]"
            >
              <Plus className="h-4 w-4" />
              Share Official Link
            </button>
          </div>
        </div>

        {/* Filter Grid */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, role, skills..."
              className="w-full rounded-xl border border-zinc-300 py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            aria-label="Opportunity Type"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            {OPPORTUNITY_TYPES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            aria-label="Sector"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            <option value="all">Govt & Private (All)</option>
            <option value="government">Government</option>
            <option value="private">Private</option>
            <option value="academic">Academic / University</option>
            <option value="nonprofit">Non-Profit / Fellowship</option>
          </select>

          <select
            value={workMode}
            onChange={(e) => setWorkMode(e.target.value)}
            aria-label="Work mode"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            <option value="all">Remote & On-site (All)</option>
            <option value="onsite">On-site</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
          </select>

          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Location (e.g. Madurai, Chennai, India)"
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />

          <input
            type="text"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            placeholder="Qualification (e.g. B.E., Graduate, 12th)"
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />

          <input
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Organization (e.g. TNPSC, ISRO, Zoho)"
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm"
          />

          <div className="flex items-center gap-2">
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              aria-label="Experience level"
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              <option value="all">All Experience Levels</option>
              <option value="student">Student</option>
              <option value="fresher">Fresher / Entry-level</option>
              <option value="experienced">Experienced</option>
            </select>
            <button
              type="button"
              onClick={clearAllFilters}
              className="shrink-0 rounded-xl border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {loading && <LoadingState label="Loading verified opportunities..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadOpportunities} />}
      {!loading && !error && opportunities.length === 0 && (
        <EmptyState
          title={showExpired ? 'No expired opportunities archived' : 'No active opportunities match your filters'}
          description="Try clearing a filter or switching between active and expired listings."
          action={
            <button
              type="button"
              onClick={clearAllFilters}
              className="rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white"
            >
              Clear Filters
            </button>
          }
        />
      )}

      {!loading && !error && opportunities.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {opportunities.map((opp) => (
            <OpportunityCard key={opp.id} opportunity={opp} />
          ))}
        </div>
      )}

      {/* Submit Opportunity Modal */}
      {submitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h2 className="font-editorial text-xl font-bold text-zinc-950">
                  Submit an Opportunity for Verification
                </h2>
                <p className="text-xs text-zinc-500">
                  User submissions are marked &ldquo;User Submitted&rdquo; until verified by an Ooru360 moderator.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmitModalOpen(false)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitOpportunity} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-700">Title *</label>
                <input
                  required
                  type="text"
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Organization *</label>
                <input
                  required
                  type="text"
                  value={formState.organization}
                  onChange={(e) => setFormState({ ...formState, organization: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Opportunity Type *</label>
                <select
                  value={formState.opportunity_type}
                  onChange={(e) => setFormState({ ...formState, opportunity_type: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
                >
                  {OPPORTUNITY_TYPES.filter((t) => t.value !== 'all').map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Qualification *</label>
                <input
                  required
                  type="text"
                  value={formState.qualification}
                  onChange={(e) => setFormState({ ...formState, qualification: e.target.value })}
                  placeholder="e.g. Any Degree / B.E."
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Location *</label>
                <input
                  required
                  type="text"
                  value={formState.location}
                  onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                  placeholder="e.g. Chennai / Remote"
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Salary / Stipend</label>
                <input
                  type="text"
                  value={formState.salary_or_stipend}
                  onChange={(e) => setFormState({ ...formState, salary_or_stipend: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700">Application Deadline</label>
                <input
                  type="date"
                  value={formState.application_deadline}
                  onChange={(e) => setFormState({ ...formState, application_deadline: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-700">Official Application URL *</label>
                <input
                  required
                  type="url"
                  value={formState.application_url}
                  onChange={(e) => setFormState({ ...formState, application_url: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-zinc-700">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(false)}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7F1515]"
                >
                  {submitting ? 'Submitting...' : 'Submit for Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
