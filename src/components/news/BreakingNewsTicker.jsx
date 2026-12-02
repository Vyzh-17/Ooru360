import { Link } from 'react-router-dom';
import { Radio } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';
import { getDictionary } from '../../utils/i18n';

export default function BreakingNewsTicker({ items = [], language = 'en' }) {
  if (!items || items.length === 0) return null;
  const dict = getDictionary(language);

  // Deduplicate by id/title so breaking ticker never repeats the same story
  const uniqueItems = [];
  const seen = new Set();
  for (const item of items) {
    const key = (item.title || '').toLowerCase().trim();
    if (!seen.has(item.id) && !seen.has(key)) {
      seen.add(item.id);
      seen.add(key);
      uniqueItems.push(item);
    }
  }

  return (
    <div className="border-b border-[#9B1B1B]/20 bg-[#9B1B1B] text-white">
      <div className="mx-auto flex max-w-7xl items-center overflow-hidden px-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-1.5 border-r border-white/20 py-2 pr-3 text-[11px] font-bold tracking-wider uppercase">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          <span>{dict.home.breaking}</span>
        </div>

        <div className="flex flex-1 items-center gap-6 overflow-x-auto py-2 pl-3 no-scrollbar">
          {uniqueItems.map((article) => {
            const title = language === 'ta' && article.title_ta ? article.title_ta : article.title;
            return (
              <Link
                key={article.id}
                to={`/news/${article.id}`}
                state={{ article }}
                className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-white/95 hover:underline"
              >
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase">
                  {language === 'ta' && article.category?.name_ta
                    ? article.category.name_ta
                    : article.category?.name || 'Update'}
                </span>
                <span className="max-w-md truncate">{title}</span>
                <span className="text-[11px] text-white/75">
                  • {formatRelativeTime(article.published_at, language)}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
