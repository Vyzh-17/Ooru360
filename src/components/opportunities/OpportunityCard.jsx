import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Calendar, Building2, ExternalLink, IndianRupee } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDeadlineBadge } from '../../utils/formatters';
import VerificationBadge from '../ui/VerificationBadge';

const TYPE_LABELS = {
  government_job: 'Government Job',
  private_job: 'Private Job',
  internship: 'Internship',
  apprenticeship: 'Apprenticeship',
  scholarship: 'Scholarship',
  fellowship: 'Fellowship',
  hackathon: 'Hackathon',
  training_program: 'Training Program',
  competition: 'Competition',
  higher_education: 'Higher Education',
  remote_opportunity: 'Remote Opportunity',
};

export default function OpportunityCard({ opportunity }) {
  const { language, dashboardData, handleBookmarkOpportunity } = useApp();
  const isSaved = (dashboardData.savedOpportunities || []).some((o) => o.id === opportunity.id);
  const deadlineInfo = getDeadlineBadge(opportunity.application_deadline);
  const statusToShow =
    deadlineInfo.isExpired || opportunity.verification_status === 'expired'
      ? 'expired'
      : opportunity.verification_status;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs transition hover:border-zinc-300 hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-800 uppercase">
            {TYPE_LABELS[opportunity.opportunity_type] || opportunity.opportunity_type}
          </span>
          <VerificationBadge status={statusToShow} language={language} />
        </div>

        <Link to={`/opportunities/${opportunity.id}`}>
          <h3 className="mt-3 font-editorial text-lg font-bold leading-snug text-zinc-950 hover:text-[#9B1B1B]">
            {opportunity.title}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-zinc-700">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <span className="truncate">{opportunity.organization}</span>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-1.5 text-xs text-zinc-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#9B1B1B]" />
            <span className="truncate">{opportunity.location}</span>
          </div>
          {opportunity.salary_or_stipend && (
            <div className="flex items-center gap-1.5">
              <IndianRupee className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span className="truncate">{opportunity.salary_or_stipend}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
            <span
              className={`font-semibold ${
                deadlineInfo.tone === 'urgent'
                  ? 'text-[#9B1B1B]'
                  : deadlineInfo.tone === 'expired'
                  ? 'text-rose-700'
                  : 'text-zinc-700'
              }`}
            >
              {deadlineInfo.label}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3.5">
        <div className="flex items-center gap-2">
          <Link
            to={`/opportunities/${opportunity.id}`}
            className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#9B1B1B]"
          >
            Details & Track
          </Link>
          <a
            href={opportunity.application_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Apply <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => handleBookmarkOpportunity(opportunity.id)}
          aria-label={isSaved ? 'Remove saved opportunity' : 'Save opportunity'}
          className={`rounded-lg border p-1.5 transition ${
            isSaved
              ? 'border-[#9B1B1B] bg-[#9B1B1B]/10 text-[#9B1B1B]'
              : 'border-zinc-200 text-zinc-500 hover:bg-zinc-100'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>
    </article>
  );
}
