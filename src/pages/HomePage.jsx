import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  MapPin,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calendar,
  Sparkles,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchNewsArticles } from '../services/newsService';
import { fetchOpportunities } from '../services/opportunitiesService';
import { fetchEvents } from '../services/eventsService';
import { fetchCurrentAffairs } from '../services/currentAffairsService';
import { getDictionary } from '../utils/i18n';
import { getTimeGreeting, setPageTitle } from '../utils/formatters';
import { formatLocationLabel, getLocationPriorityScore } from '../utils/locationHelpers';
import BreakingNewsTicker from '../components/news/BreakingNewsTicker';
import NewsCard from '../components/news/NewsCard';
import OpportunityCard from '../components/opportunities/OpportunityCard';
import EventCard from '../components/events/EventCard';
import { LoadingState, ErrorState } from '../components/ui/StatusState';

const TOPIC_PILLS = [
  { slug: 'politics', label: 'Politics' },
  { slug: 'business', label: 'Business' },
  { slug: 'economy', label: 'Economy' },
  { slug: 'technology', label: 'Technology' },
  { slug: 'science', label: 'Science' },
  { slug: 'environment', label: 'Environment' },
  { slug: 'health', label: 'Health' },
  { slug: 'education', label: 'Education' },
  { slug: 'sports', label: 'Sports' },
  { slug: 'entertainment', label: 'Entertainment' },
];

function SectionHeader({ title, to, viewAllLabel = 'View All' }) {
  return (
    <div className="flex items-end justify-between border-b border-zinc-200 pb-3">
      <h2 className="font-editorial text-2xl font-bold text-zinc-950 sm:text-3xl">{title}</h2>
      {to && (
        <Link
          to={to}
          className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#9B1B1B] hover:underline"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const { language, location, user, dashboardData } = useApp();
  const { openLocationModal } = useOutletContext() || {};
  const dict = getDictionary(language);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [articles, setArticles] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [events, setEvents] = useState([]);
  const [currentAffairs, setCurrentAffairs] = useState([]);
  const [activeTopic, setActiveTopic] = useState('politics');
  const [forYouOnly, setForYouOnly] = useState(false);
  const [dateRange, setDateRange] = useState('all');
  const [customDate, setCustomDate] = useState('');

  const loadHomepage = async () => {
    setLoading(true);
    setError('');
    try {
      const [newsRes, oppRes, evtRes, caRes] = await Promise.all([
        fetchNewsArticles({
          sortBy: 'relevance',
          userLocation: location,
          language,
          dateRange,
          customDate,
          pageSize: 60,
        }),
        fetchOpportunities({}),
        fetchEvents({ dateFilter: 'upcoming' }),
        fetchCurrentAffairs({}),
      ]);
      setArticles(newsRes.allArticles || []);
      setOpportunities(oppRes.slice(0, 4));
      setEvents(evtRes.slice(0, 3));
      setCurrentAffairs(caRes.slice(0, 3));
    } catch (err) {
      setError(err.message || 'Could not load Ooru360 homepage.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageTitle('', dict.brandTagline);
    loadHomepage();
  }, [location.city, location.district, location.state, location.country, language, dateRange, customDate]);

  const breakingItems = articles.filter((a) => a.is_breaking);

  const preferredSlugs = dashboardData?.preferences?.preferred_categories || [];
  const briefingPool =
    forYouOnly && preferredSlugs.length > 0
      ? articles.filter((a) => preferredSlugs.includes(a.category?.slug))
      : articles;

  const leadStory = briefingPool[0] || articles[0];
  const briefingSecondary = briefingPool.filter((a) => a.id !== leadStory?.id).slice(0, 4);

  // Track shown article IDs across homepage sections so no story repeats on the homepage
  const usedIds = new Set(
    [leadStory?.id, ...briefingSecondary.map((a) => a.id)].filter(Boolean)
  );

  const pickUnique = (predicate, count = 3) => {
    const picked = [];
    for (const item of articles) {
      if (usedIds.has(item.id)) continue;
      if (predicate(item)) {
        picked.push(item);
        usedIds.add(item.id);
        if (picked.length >= count) break;
      }
    }
    return picked;
  };

  const nearbyArticles = pickUnique((a) => getLocationPriorityScore(a.location, location) >= 3, 3);

  const tamilNaduArticles = pickUnique(
    (a) => (a.location?.state || '').toLowerCase() === 'tamil nadu',
    3
  );

  const indiaArticles = pickUnique(
    (a) => (a.location?.country || '').toLowerCase() === 'india',
    3
  );

  const worldArticles = pickUnique(
    (a) =>
      a.category?.slug === 'international' ||
      (a.location?.country && a.location.country.toLowerCase() !== 'india'),
    3
  );

  const topicArticles = articles
    .filter((a) => a.category?.slug === activeTopic && !usedIds.has(a.id))
    .slice(0, 3);

  return (
    <div>
      <BreakingNewsTicker items={breakingItems} language={language} />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-7 sm:px-6 sm:py-9">
        {/* Personalized Welcome Section */}
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#9B1B1B]">
                Ooru360 Daily Edition
              </p>
              <h1 className="mt-1 font-editorial text-2xl font-bold text-zinc-950 sm:text-3xl">
                {getTimeGreeting(language)}
              </h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-zinc-600">
                <span>{dict.home.showingAround}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#9B1B1B]/10 px-3 py-0.5 font-semibold text-[#9B1B1B]">
                  <MapPin className="h-3.5 w-3.5" />
                  {formatLocationLabel(location)}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {user && preferredSlugs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setForYouOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    forYouOnly
                      ? 'border-[#9B1B1B] bg-[#9B1B1B] text-white'
                      : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {dict.nav.forYou}
                </button>
              )}
              <button
                type="button"
                onClick={openLocationModal}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-[#9B1B1B] hover:text-[#9B1B1B]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#9B1B1B]" />
                {dict.home.changeLocation}
              </button>
              <Link
                to="/opportunities"
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#9B1B1B]"
              >
                <Briefcase className="h-3.5 w-3.5" />
                Explore Jobs & Deadlines
              </Link>
            </div>
          </div>

          {/* Edition Date Switcher (Live Today vs Previous Days) */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-bold uppercase tracking-wider text-zinc-500">
                Edition Date:
              </span>
              {[
                ['all', 'Live & Latest'],
                ['today', 'Today'],
                ['yesterday', 'Yesterday'],
                ['week', 'Past 7 Days'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setCustomDate('');
                    setDateRange(id);
                  }}
                  className={`rounded-full px-3 py-1 font-semibold transition ${
                    !customDate && dateRange === id
                      ? 'bg-[#9B1B1B] text-white'
                      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-zinc-600">
              <span className="font-semibold">Previous Date:</span>
              <input
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                value={customDate}
                onChange={(e) => {
                  setCustomDate(e.target.value);
                  setDateRange(e.target.value ? 'custom' : 'all');
                }}
                className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-xs text-zinc-800"
              />
            </label>
          </div>
        </section>

        {loading && <LoadingState label={dict.common.loading} />}
        {!loading && error && <ErrorState message={error} onRetry={loadHomepage} />}

        {!loading && !error && articles.length === 0 && opportunities.length === 0 && (
          <section className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center">
            <h2 className="font-editorial text-2xl font-bold text-zinc-950">
              Firestore is connected and ready
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-zinc-600">
              Your database is currently empty. Sign in with an admin account and click{' '}
              <strong>Seed Starter Content</strong> in the Admin Panel (or publish your first articles) to populate the homepage.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link
                to="/auth"
                className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
              >
                Sign In / Register
              </Link>
              <Link
                to="/admin"
                className="rounded-xl bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7F1515]"
              >
                Open Admin Panel
              </Link>
            </div>
          </section>
        )}

        {!loading && !error && (
          <>
            {/* Today's Briefing */}
            {leadStory && (
              <section className="space-y-5">
                <SectionHeader
                  title={forYouOnly ? `${dict.nav.forYou} Briefing` : dict.home.todaysBriefing}
                  to="/news"
                  viewAllLabel={dict.home.viewAll}
                />

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <NewsCard article={leadStory} featured />
                  </div>
                  <div className="space-y-3 lg:col-span-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                        Key Headlines Today
                      </h3>
                      <span className="text-[11px] font-medium text-zinc-400">Curated Priority</span>
                    </div>
                    {briefingSecondary.map((item) => (
                      <NewsCard key={item.id} article={item} compact />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Nearby News + State + India + World */}
            {nearbyArticles.length > 0 && (
              <section className="space-y-5">
                <SectionHeader
                  title={`${dict.home.nearbyNews} (${location.city || location.district})`}
                  to="/local"
                  viewAllLabel={dict.home.viewAll}
                />
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                  {nearbyArticles.map((article) => (
                    <NewsCard key={article.id} article={article} />
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-5">
              <SectionHeader
                title={dict.home.tamilNaduNews}
                to="/news?category=state"
                viewAllLabel={dict.home.viewAll}
              />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {tamilNaduArticles.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            </section>

            <section className="space-y-5">
              <SectionHeader
                title={dict.home.indiaNews}
                to="/india"
                viewAllLabel={dict.home.viewAll}
              />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {indiaArticles.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            </section>

            <section className="space-y-5">
              <SectionHeader
                title={dict.home.worldNews}
                to="/world"
                viewAllLabel={dict.home.viewAll}
              />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {worldArticles.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            </section>

            {/* Category Explorer (Politics, Business, Economy, Tech, Science, Environment, Health, Education, Sports, Entertainment) */}
            <section className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-zinc-950">
                    Explore by Subject
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Politics, Business & Economy, Technology, Science, Environment, Health, Education, Sports & Culture
                  </p>
                </div>
                <Link
                  to={`/news?category=${activeTopic}`}
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#9B1B1B] hover:underline"
                >
                  {dict.home.viewAll} {activeTopic} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="flex flex-wrap gap-2">
                {TOPIC_PILLS.map((pill) => (
                  <button
                    key={pill.slug}
                    type="button"
                    onClick={() => setActiveTopic(pill.slug)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      activeTopic === pill.slug
                        ? 'bg-[#9B1B1B] text-white'
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {topicArticles.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {topicArticles.map((article) => (
                    <NewsCard key={article.id} article={article} />
                  ))}
                </div>
              ) : (
                <p className="py-4 text-sm text-zinc-500">
                  No recent stories in this category yet.{' '}
                  <Link to="/news" className="font-semibold text-[#9B1B1B] underline">
                    Browse all news
                  </Link>
                  .
                </p>
              )}
            </section>

            {/* Opportunities Preview */}
            <section className="space-y-5">
              <SectionHeader
                title={dict.home.opportunitiesPreview}
                to="/opportunities"
                viewAllLabel={dict.home.viewAll}
              />
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                {opportunities.map((opp) => (
                  <OpportunityCard key={opp.id} opportunity={opp} />
                ))}
              </div>
            </section>

            {/* Daily Current Affairs & Exam Prep Preview */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
              <div className="flex flex-col justify-between gap-4 border-b border-zinc-100 pb-4 md:flex-row md:items-center">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9B1B1B]">
                    <Award className="h-4 w-4" />
                    UPSC • TNPSC • SSC • Banking • Railway
                  </span>
                  <h2 className="mt-1 font-editorial text-2xl font-bold text-zinc-950">
                    {dict.home.dailyCurrentAffairs}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to="/current-affairs?tab=quiz"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1B1B] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#7F1515]"
                  >
                    <BookOpen className="h-4 w-4" />
                    {dict.home.startQuiz}
                  </Link>
                  <Link
                    to="/current-affairs"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 px-4 py-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
                  >
                    Read Notes
                  </Link>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
                {currentAffairs.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-[#FAF8F5] p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#9B1B1B]/10 px-2 py-0.5 text-[10px] font-bold text-[#9B1B1B] uppercase">
                          {item.subject}
                        </span>
                        {(item.exam_category || []).slice(0, 3).map((ex) => (
                          <span
                            key={ex}
                            className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-600 border border-zinc-200"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                      <h3 className="mt-2.5 font-editorial text-base font-bold text-zinc-950">
                        {language === 'ta' && item.headline_ta ? item.headline_ta : item.headline}
                      </h3>
                      <ul className="mt-2.5 space-y-1">
                        {(item.important_facts || []).slice(0, 2).map((fact, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-xs text-zinc-600">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                            <span>{fact}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Link
                      to="/current-affairs"
                      className="mt-3 text-xs font-bold text-[#9B1B1B] hover:underline"
                    >
                      Open Revision Note →
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* Upcoming Events Preview */}
            <section className="space-y-5">
              <SectionHeader
                title={dict.home.upcomingEvents}
                to="/events"
                viewAllLabel={dict.home.viewAll}
              />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {events.map((evt) => (
                  <EventCard key={evt.id} event={evt} />
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
