import { useEffect, useState } from 'react';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import { Globe, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchCategories, fetchNewsArticles } from '../services/newsService';
import { WORLD_REGIONS, formatLocationLabel } from '../utils/locationHelpers';
import { setPageTitle } from '../utils/formatters';
import NewsCard from '../components/news/NewsCard';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StatusState';

export default function NewsBrowsePage({ scope = 'all' }) {
  const { language, location } = useApp();
  const { openLocationModal } = useOutletContext() || {};
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory =
    scope === 'world'
      ? 'international'
      : scope === 'india'
      ? 'all'
      : searchParams.get('category') || 'all';

  const [categories, setCategories] = useState([]);
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [region, setRegion] = useState('All Regions');
  const [dateRange, setDateRange] = useState('all');
  const [customDate, setCustomDate] = useState('');
  const [sortBy, setSortBy] = useState(scope === 'local' ? 'relevance' : 'latest');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  const [articles, setArticles] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const pageSize = 9;

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setCategorySlug(paramCat);
    } else if (scope === 'world') {
      setCategorySlug('international');
    } else {
      setCategorySlug('all');
    }
    setSortBy(scope === 'local' ? 'relevance' : 'latest');
    setPage(1);
  }, [scope, searchParams]);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  const loadArticles = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchNewsArticles({
        categorySlug: scope === 'world' && region !== 'All Regions' ? 'all' : categorySlug,
        region: scope === 'world' ? region : '',
        search: searchTerm,
        dateRange,
        customDate,
        sortBy,
        userLocation: location,
        language,
        page: 1,
        pageSize: 100,
      });

      let filtered = res.allArticles || [];
      if (scope === 'india') {
        filtered = filtered.filter(
          (a) => (a.location?.country || '').toLowerCase() === 'india'
        );
      } else if (scope === 'world') {
        filtered = filtered.filter(
          (a) =>
            a.category?.slug === 'international' ||
            (a.location?.country && a.location.country.toLowerCase() !== 'india')
        );
      }

      setTotal(filtered.length);
      const start = (page - 1) * pageSize;
      setArticles(filtered.slice(start, start + pageSize));
    } catch (err) {
      setError(err.message || 'Could not load news articles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const titles = {
      local: `Local News — ${location.city || location.state}`,
      india: 'India News',
      world: 'World News & Global Awareness',
      all: 'All News',
    };
    setPageTitle(titles[scope] || 'News');
    loadArticles();
  }, [scope, categorySlug, region, dateRange, customDate, sortBy, searchTerm, page, location, language]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const headerConfig = {
    local: {
      eyebrow: 'Location-Prioritized Coverage',
      title: `News Around ${location.city || location.district || location.state}`,
      subtitle:
        'Ordered by proximity: your city, nearby districts, state updates, India, and global context.',
    },
    india: {
      eyebrow: 'National & State Desk',
      title: 'India News',
      subtitle: 'Policy, economy, education, health, and public announcements across Indian states.',
    },
    world: {
      eyebrow: 'Global Awareness',
      title: 'World News & International Affairs',
      subtitle:
        'Explore geopolitics, global economy, climate science, and major events across world regions.',
    },
    all: {
      eyebrow: 'Editorial Directory',
      title: 'All News & Topics',
      subtitle: 'Filter verified headlines by category, location relevance, and publication date.',
    },
  }[scope];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#9B1B1B]">
              {headerConfig.eyebrow}
            </p>
            <h1 className="mt-1 font-editorial text-3xl font-bold text-zinc-950">
              {headerConfig.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-600">{headerConfig.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={openLocationModal}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:border-[#9B1B1B]"
          >
            <MapPin className="h-4 w-4 text-[#9B1B1B]" />
            <span>{formatLocationLabel(location)}</span>
          </button>
        </div>

        {/* World Regions Explorer */}
        {scope === 'world' && (
          <div className="mt-5 border-t border-zinc-100 pt-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
              <Globe className="h-3.5 w-3.5 text-[#9B1B1B]" />
              Explore by World Region
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {WORLD_REGIONS.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => {
                    setRegion(reg);
                    setPage(1);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    region === reg
                      ? 'bg-[#9B1B1B] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search headlines or sources..."
              className="w-full rounded-xl border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={categorySlug}
            onChange={(e) => {
              const val = e.target.value;
              setCategorySlug(val);
              setPage(1);
              if (scope === 'all') {
                setSearchParams(val === 'all' ? {} : { category: val });
              }
            }}
            aria-label="Filter by category"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {language === 'ta' && cat.name_ta ? cat.name_ta : cat.name}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2">
            <select
              value={customDate ? 'custom' : dateRange}
              onChange={(e) => {
                const val = e.target.value;
                if (val !== 'custom') setCustomDate('');
                setDateRange(val);
                setPage(1);
              }}
              aria-label="Filter by date"
              className="flex-1 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              <option value="all">Latest (Recent Days)</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="week">Past 7 Days</option>
              <option value="month">Past 30 Days</option>
              <option value="custom">Pick Previous Date</option>
            </select>
            <input
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              value={customDate}
              onChange={(e) => {
                setCustomDate(e.target.value);
                setDateRange(e.target.value ? 'custom' : 'all');
                setPage(1);
              }}
              aria-label="Pick specific previous date"
              title="Pick a previous date"
              className="rounded-xl border border-zinc-300 bg-white px-2.5 py-2 text-xs text-zinc-700"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort news"
              className="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
            >
              <option value="latest">Sort: Latest First</option>
              <option value="relevance">Sort: Location Relevance</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <LoadingState label="Loading news..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadArticles} />}
      {!loading && !error && articles.length === 0 && (
        <EmptyState
          title="No matching articles found"
          description="Try broadening the date range, category, or world region filter."
          action={
            <button
              type="button"
              onClick={() => {
                setCategorySlug('all');
                setRegion('All Regions');
                setDateRange('all');
                setCustomDate('');
                setSearchTerm('');
              }}
              className="rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white"
            >
              Reset Filters
            </button>
          }
        />
      )}

      {!loading && !error && articles.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs font-medium text-zinc-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-zinc-300 bg-white px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
