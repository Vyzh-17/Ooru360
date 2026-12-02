import { Link } from 'react-router-dom';
import { Bookmark, ExternalLink, MapPin, Sparkles, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/formatters';
import { formatLocationLabel } from '../../utils/locationHelpers';
import VerificationBadge from '../ui/VerificationBadge';

export default function NewsCard({ article, featured = false, compact = false }) {
  const { language, dashboardData, handleBookmarkArticle } = useApp();
  const isSaved = (dashboardData.savedArticles || []).some((a) => a.id === article.id);

  const title = language === 'ta' && article.title_ta ? article.title_ta : article.title;
  const summary = language === 'ta' && article.summary_ta ? article.summary_ta : article.summary;
  const categoryName =
    language === 'ta' && article.category?.name_ta
      ? article.category.name_ta
      : article.category?.name || 'News';

  if (featured) {
    return (
      <article className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition hover:shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <Link to={`/news/${article.id}`} state={{ article }} className="relative block overflow-hidden md:col-span-7">
            <img
              src={
                article.image_url ||
                'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80'
              }
              alt={title}
              loading="lazy"
              className="h-64 w-full object-cover transition duration-500 group-hover:scale-[1.02] md:h-full md:min-h-[320px]"
            />
            {article.is_breaking && (
              <span className="absolute left-3 top-3 rounded-full bg-[#9B1B1B] px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow">
                Breaking
              </span>
            )}
          </Link>

          <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#9B1B1B]/10 px-2 py-0.5 text-[11px] font-bold text-[#9B1B1B] uppercase">
                  {categoryName}
                </span>
                <VerificationBadge status={article.verification_status} language={language} />
              </div>

              <Link to={`/news/${article.id}`} state={{ article }}>
                <h2 className="mt-3 font-editorial text-2xl font-bold leading-snug text-zinc-950 transition group-hover:text-[#9B1B1B] sm:text-3xl">
                  {title}
                </h2>
              </Link>

              <p className="mt-3 text-sm leading-relaxed text-zinc-600 line-clamp-4">{summary}</p>
            </div>

            <div className="mt-5 border-t border-zinc-100 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-zinc-800">{article.source_name}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatRelativeTime(article.published_at, language)}
                  </span>
                </div>
                {article.location && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                    <MapPin className="h-3 w-3 text-[#9B1B1B]" />
                    {formatLocationLabel(article.location)}
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <Link
                  to={`/news/${article.id}`} state={{ article }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#9B1B1B]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Read & Explain This
                </Link>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleBookmarkArticle(article)}
                    aria-label={isSaved ? 'Remove bookmark' : 'Save article'}
                    className={`rounded-lg border p-2 transition ${
                      isSaved
                        ? 'border-[#9B1B1B] bg-[#9B1B1B]/10 text-[#9B1B1B]'
                        : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                    }`}
                  >
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                  <a
                    href={article.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open original publisher"
                    className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-100"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (compact) {
    return (
      <article className="group flex items-start justify-between gap-3 rounded-xl border border-zinc-200/80 bg-white p-3.5 transition hover:border-zinc-300 hover:shadow-xs">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="font-bold text-[#9B1B1B] uppercase">{categoryName}</span>
            <span className="text-zinc-300">•</span>
            <span className="text-zinc-500">{formatRelativeTime(article.published_at, language)}</span>
          </div>
          <Link to={`/news/${article.id}`} state={{ article }}>
            <h3 className="mt-1 font-editorial text-base font-bold leading-snug text-zinc-900 group-hover:text-[#9B1B1B] line-clamp-2">
              {title}
            </h3>
          </Link>
          <p className="mt-1 text-xs text-zinc-500">
            {article.source_name}
            {article.location?.city ? ` • ${article.location.city}` : ''}
          </p>
        </div>
        {article.image_url && (
          <Link to={`/news/${article.id}`} state={{ article }} className="shrink-0 overflow-hidden rounded-lg">
            <img
              src={article.image_url}
              alt={title}
              loading="lazy"
              className="h-16 w-20 object-cover transition group-hover:scale-105"
            />
          </Link>
        )}
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/news/${article.id}`} state={{ article }} className="relative block h-44 overflow-hidden bg-zinc-100">
        <img
          src={
            article.image_url ||
            'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80'
          }
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {article.is_breaking && (
          <span className="absolute left-3 top-3 rounded-full bg-[#9B1B1B] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
            Breaking
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#9B1B1B] uppercase">{categoryName}</span>
            <span className="text-[11px] text-zinc-500">
              {formatRelativeTime(article.published_at, language)}
            </span>
          </div>

          <Link to={`/news/${article.id}`} state={{ article }}>
            <h3 className="mt-1.5 font-editorial text-lg font-bold leading-snug text-zinc-950 group-hover:text-[#9B1B1B] line-clamp-2">
              {title}
            </h3>
          </Link>

          <p className="mt-2 text-xs leading-relaxed text-zinc-600 line-clamp-3">{summary}</p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-500">
          <div className="min-w-0 truncate">
            <span className="font-semibold text-zinc-800">{article.source_name}</span>
            {article.location?.city && <span> • {article.location.city}</span>}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleBookmarkArticle(article)}
              aria-label={isSaved ? 'Remove bookmark' : 'Save article'}
              className={`rounded-md p-1.5 transition ${
                isSaved ? 'text-[#9B1B1B] bg-[#9B1B1B]/10' : 'text-zinc-500 hover:bg-zinc-100'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            <a
              href={article.source_url}
              target="_blank"
              rel="noopener noreferrer"
              title="Original source"
              className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
