import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Clock, Briefcase, Newspaper, Calendar, BookOpen } from 'lucide-react';
import { globalSearch } from '../services/searchService';
import { setPageTitle } from '../utils/formatters';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StatusState';

const SUGGESTIONS = ['Madurai', 'RBI', 'ISRO', 'TNPSC', 'Scholarship', 'Climate', 'Zoho'];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQ);
  const [locationFilter, setLocationFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const [results, setResults] = useState({
    news: [],
    opportunities: [],
    events: [],
    current_affairs: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ooru360_recent_searches') || '[]');
    } catch {
      return [];
    }
  });

  const runSearch = async (term) => {
    const q = (term ?? query).trim();
    if (!q) {
      setResults({ news: [], opportunities: [], events: [], current_affairs: [] });
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await globalSearch({ query: q, location: locationFilter, fromDate });
      setResults(data);

      const nextRecent = [q, ...recentSearches.filter((r) => r !== q)].slice(0, 6);
      setRecentSearches(nextRecent);
      localStorage.setItem('ooru360_recent_searches', JSON.stringify(nextRecent));
    } catch (err) {
      setError(err.message || 'Search failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageTitle(initialQ ? `Search: ${initialQ}` : 'Global Search');
    if (initialQ) {
      setQuery(initialQ);
      runSearch(initialQ);
    }
  }, [initialQ]);

  function handleFormSubmit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ q: query.trim() });
    runSearch(query);
  }

  const totalMatches =
    (results.news?.length || 0) +
    (results.opportunities?.length || 0) +
    (results.events?.length || 0) +
    (results.current_affairs?.length || 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <h1 className="font-editorial text-3xl font-bold text-zinc-950">Search Ooru360</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Search across news, government & private recruitment, events, and daily current affairs.
        </p>

        <form onSubmit={handleFormSubmit} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search headlines, TNPSC, ISRO, Madurai, scholarships..."
              className="w-full rounded-xl border border-zinc-300 py-2.5 pl-10 pr-3 text-sm"
            />
          </div>
          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Location (optional)"
            className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm md:col-span-2"
          />
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            className="rounded-xl border border-zinc-300 px-3 py-2.5 text-sm md:col-span-2"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#9B1B1B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7F1515] md:col-span-2"
          >
            Search
          </button>
        </form>

        {/* Suggestions & Recent Searches */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-zinc-500">Suggested:</span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setQuery(s);
                setSearchParams({ q: s });
              }}
              className="rounded-full bg-zinc-100 px-3 py-1 font-medium text-zinc-700 hover:bg-[#9B1B1B]/10 hover:text-[#9B1B1B]"
            >
              {s}
            </button>
          ))}
          {recentSearches.length > 0 && (
            <>
              <span className="ml-2 inline-flex items-center gap-1 font-semibold text-zinc-500">
                <Clock className="h-3 w-3" /> Recent:
              </span>
              {recentSearches.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setQuery(r);
                    setSearchParams({ q: r });
                  }}
                  className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-zinc-600 hover:border-zinc-400"
                >
                  {r}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Result Type Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-zinc-100 pt-4">
          {[
            { id: 'all', label: `All (${totalMatches})` },
            { id: 'news', label: `News (${results.news?.length || 0})` },
            { id: 'opportunities', label: `Opportunities (${results.opportunities?.length || 0})` },
            { id: 'events', label: `Events (${results.events?.length || 0})` },
            { id: 'current_affairs', label: `Current Affairs (${results.current_affairs?.length || 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                typeFilter === tab.id
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingState label="Searching across Ooru360..." />}
      {!loading && error && <ErrorState message={error} onRetry={() => runSearch()} />}
      {!loading && !error && query.trim() && totalMatches === 0 && (
        <EmptyState
          title={`No results for "${query}"`}
          description="Try a shorter keyword or clear optional location and date filters."
        />
      )}

      {!loading && !error && totalMatches > 0 && (
        <div className="space-y-6">
          {(typeFilter === 'all' || typeFilter === 'news') && results.news?.length > 0 && (
            <section className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-800">
                <Newspaper className="h-4 w-4 text-[#9B1B1B]" /> News Articles
              </h2>
              <div className="divide-y divide-zinc-100">
                {results.news.map((n) => (
                  <div key={n.id} className="py-3">
                    <Link
                      to={`/news/${n.id}`}
                      state={{ article: n }}
                      className="font-editorial text-lg font-bold text-zinc-950 hover:text-[#9B1B1B]"
                    >
                      {n.title}
                    </Link>
                    <p className="mt-1 text-xs text-zinc-600 line-clamp-2">{n.summary}</p>
                    <p className="mt-1 text-[11px] text-zinc-400">
                      {n.source_name} • {n.city || n.state || n.country || 'Global'}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(typeFilter === 'all' || typeFilter === 'opportunities') &&
            results.opportunities?.length > 0 && (
              <section className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-800">
                  <Briefcase className="h-4 w-4 text-[#9B1B1B]" /> Opportunities
                </h2>
                <div className="divide-y divide-zinc-100">
                  {results.opportunities.map((o) => (
                    <div key={o.id} className="py-3">
                      <Link
                        to={`/opportunities/${o.id}`}
                        className="font-editorial text-lg font-bold text-zinc-950 hover:text-[#9B1B1B]"
                      >
                        {o.title}
                      </Link>
                      <p className="mt-1 text-xs text-zinc-600">
                        {o.organization} • {o.location} • Deadline: {o.application_deadline || 'Open'}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

          {(typeFilter === 'all' || typeFilter === 'current_affairs') &&
            results.current_affairs?.length > 0 && (
              <section className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-800">
                  <BookOpen className="h-4 w-4 text-[#9B1B1B]" /> Current Affairs
                </h2>
                <div className="divide-y divide-zinc-100">
                  {results.current_affairs.map((c) => (
                    <div key={c.id} className="py-3">
                      <Link
                        to="/current-affairs"
                        className="font-editorial text-lg font-bold text-zinc-950 hover:text-[#9B1B1B]"
                      >
                        {c.headline}
                      </Link>
                      <p className="mt-1 text-xs text-zinc-600">
                        {c.subject} • {(c.exam_category || []).join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

          {(typeFilter === 'all' || typeFilter === 'events') && results.events?.length > 0 && (
            <section className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-zinc-800">
                <Calendar className="h-4 w-4 text-[#9B1B1B]" /> Events
              </h2>
              <div className="divide-y divide-zinc-100">
                {results.events.map((e) => (
                  <div key={e.id} className="py-3">
                    <Link
                      to="/events"
                      className="font-editorial text-lg font-bold text-zinc-950 hover:text-[#9B1B1B]"
                    >
                      {e.title}
                    </Link>
                    <p className="mt-1 text-xs text-zinc-600">
                      {e.venue}, {e.location} • Organizer: {e.organizer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
