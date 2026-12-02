import { Calendar, MapPin, ExternalLink, Share2, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import VerificationBadge from '../ui/VerificationBadge';

const EVENT_LABELS = {
  local_festival: 'Local Festival',
  exhibition: 'Exhibition',
  college_event: 'College Event',
  workshop: 'Workshop',
  conference: 'Conference',
  hackathon: 'Hackathon',
  tech_meetup: 'Tech Meetup',
  public_event: 'Public Event',
  cultural_event: 'Cultural Event',
  sports_event: 'Sports Event',
};

export default function EventCard({ event }) {
  const { language, showToast } = useApp();
  const dateObj = new Date(event.start_date);

  async function handleShare() {
    const shareData = {
      title: event.title,
      text: `${event.title} — ${event.location}`,
      url: event.registration_url || window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    navigator.clipboard?.writeText(shareData.url);
    showToast('Event link copied to clipboard');
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition hover:shadow-md">
      {event.image_url && (
        <div className="h-40 overflow-hidden bg-zinc-100">
          <img
            src={event.image_url}
            alt={event.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-[#9B1B1B]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#9B1B1B] uppercase">
              {EVENT_LABELS[event.event_type] || event.event_type}
            </span>
            <VerificationBadge status={event.verification_status} language={language} />
          </div>

          <h3 className="mt-2.5 font-editorial text-lg font-bold leading-snug text-zinc-950">
            {event.title}
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-zinc-600 line-clamp-3">
            {event.description}
          </p>

          <div className="mt-3 space-y-1.5 text-xs text-zinc-600">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-[#9B1B1B]" />
              <span>
                {dateObj.toLocaleDateString('en-IN', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}{' '}
                •{' '}
                {dateObj.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <span className="truncate">
                {event.venue}, {event.location}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <span className="truncate">By {event.organizer}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
          {event.registration_url ? (
            <a
              href={event.registration_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#9B1B1B]"
            >
              Register / Info <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="text-xs font-medium text-zinc-500">Open Public Entry</span>
          )}

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share event"
            className="rounded-lg border border-zinc-200 p-1.5 text-zinc-500 hover:bg-zinc-100"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
