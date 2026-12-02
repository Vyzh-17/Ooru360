import { fetchNewsArticles } from './newsService';
import { fetchOpportunities } from './opportunitiesService';
import { fetchEvents } from './eventsService';
import { fetchCurrentAffairs } from './currentAffairsService';

export async function globalSearch({ query, location = '', fromDate = '' } = {}) {
  const q = (query || '').trim();
  if (!q) {
    return { news: [], opportunities: [], events: [], current_affairs: [] };
  }

  const ql = q.toLowerCase();
  const loc = location.toLowerCase();
  const fromMs = fromDate ? new Date(fromDate).getTime() : 0;

  const [newsRes, opps, events, ca] = await Promise.all([
    fetchNewsArticles({ pageSize: 100 }),
    fetchOpportunities({}),
    fetchEvents({ dateFilter: 'upcoming' }),
    fetchCurrentAffairs({}),
  ]);

  const news = (newsRes.allArticles || [])
    .filter((n) => {
      const textOk =
        (n.title || '').toLowerCase().includes(ql) ||
        (n.summary || '').toLowerCase().includes(ql) ||
        (n.source_name || '').toLowerCase().includes(ql) ||
        (n.category?.name || '').toLowerCase().includes(ql);
      const locOk =
        !loc ||
        `${n.location?.city || ''} ${n.location?.state || ''} ${n.location?.country || ''}`
          .toLowerCase()
          .includes(loc);
      const dateOk = !fromMs || new Date(n.published_at).getTime() >= fromMs;
      return textOk && locOk && dateOk;
    })
    .slice(0, 20)
    .map((n) => ({
      ...n,
      category_name: n.category?.name,
      category_slug: n.category?.slug,
      city: n.location?.city,
      state: n.location?.state,
      country: n.location?.country,
    }));

  const opportunities = opps
    .filter((o) => {
      const textOk =
        (o.title || '').toLowerCase().includes(ql) ||
        (o.organization || '').toLowerCase().includes(ql) ||
        (o.qualification || '').toLowerCase().includes(ql) ||
        (o.description || '').toLowerCase().includes(ql);
      const locOk = !loc || (o.location || '').toLowerCase().includes(loc);
      return textOk && locOk;
    })
    .slice(0, 20);

  const filteredEvents = events
    .filter((e) => {
      const textOk =
        (e.title || '').toLowerCase().includes(ql) ||
        (e.description || '').toLowerCase().includes(ql) ||
        (e.organizer || '').toLowerCase().includes(ql);
      const locOk = !loc || (e.location || '').toLowerCase().includes(loc);
      const dateOk = !fromMs || new Date(e.start_date).getTime() >= fromMs;
      return textOk && locOk && dateOk;
    })
    .slice(0, 20);

  const current_affairs = ca
    .filter(
      (c) =>
        (c.headline || '').toLowerCase().includes(ql) ||
        (c.simplified_explanation || '').toLowerCase().includes(ql) ||
        (c.subject || '').toLowerCase().includes(ql)
    )
    .slice(0, 20);

  return { news, opportunities, events: filteredEvents, current_affairs };
}
