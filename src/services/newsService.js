import { collection, doc, getDoc, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured, isDevFallbackMode } from './firebase';
import { DEV_CATEGORIES, DEV_NEWS } from '../utils/devFallbackData';
import { getLocationPriorityScore } from '../utils/locationHelpers';

const SESSION_CACHE_KEY = 'ooru360_live_article_cache';

function cacheLiveArticles(articles = []) {
  try {
    const existing = JSON.parse(sessionStorage.getItem(SESSION_CACHE_KEY) || '{}');
    articles.forEach((a) => {
      if (a?.id) existing[a.id] = a;
    });
    // Keep cache compact (latest 150 items)
    const entries = Object.entries(existing).slice(-150);
    sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore storage quota errors
  }
}

function readCachedArticle(id) {
  try {
    const existing = JSON.parse(sessionStorage.getItem(SESSION_CACHE_KEY) || '{}');
    return existing[id] || null;
  } catch {
    return null;
  }
}

export async function fetchCategories() {
  if (isFirebaseConfigured) {
    try {
      const q = query(collection(db, 'news_categories'), orderBy('name'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
    } catch {
      // Fallback to standard editorial categories
    }
  }
  return DEV_CATEGORIES;
}

export async function fetchNewsArticles({
  categorySlug = 'all',
  region = '',
  search = '',
  dateRange = 'all',
  customDate = '',
  sortBy = 'latest',
  userLocation = null,
  language = 'en',
  breakingOnly = false,
  page = 1,
  pageSize = 24,
} = {}) {
  let articles = [];

  // 1. Collect live news dynamically from web RSS feeds via /api/live-news
  try {
    const qs = new URLSearchParams({
      category: categorySlug || 'all',
      region: region || 'All Regions',
      dateRange: dateRange || 'all',
      date: customDate || '',
      search: search || '',
      city: userLocation?.city || 'Madurai',
      state: userLocation?.state || 'Tamil Nadu',
      country: userLocation?.country || 'India',
      language: language || 'en',
    });

    const res = await fetch(`/api/live-news?${qs.toString()}`);
    if (res.ok) {
      const payload = await res.json();
      if (Array.isArray(payload.articles)) {
        articles = payload.articles;
        cacheLiveArticles(articles);
      }
    }
  } catch {
    // Will merge Firestore / offline fallback below if live endpoint unavailable
  }

  // 2. Optionally merge any admin-published breaking/curated stories from Firestore (if any exist)
  if (isFirebaseConfigured) {
    try {
      const q = query(
        collection(db, 'news_articles'),
        where('verification_status', 'in', ['officially_verified', 'source_checked']),
        limit(40)
      );
      const snap = await getDocs(q);
      const dbArticles = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const seenUrls = new Set(articles.map((a) => a.source_url));
      const seenTitles = new Set(articles.map((a) => (a.title || '').toLowerCase().trim()));
      dbArticles.forEach((a) => {
        const titleKey = (a.title || '').toLowerCase().trim();
        if (!seenUrls.has(a.source_url) && !seenTitles.has(titleKey)) {
          seenUrls.add(a.source_url);
          seenTitles.add(titleKey);
          articles.push(a);
        }
      });
    } catch {
      // Firestore rules or offline should not block live web news
    }
  }

  // 3. Offline dev fallback if live network feeds failed completely
  if (articles.length === 0 && isDevFallbackMode) {
    articles = [...DEV_NEWS];
  }

  if (breakingOnly) {
    articles = articles.filter((a) => a.is_breaking);
  }

  if (search.trim()) {
    const ql = search.trim().toLowerCase();
    articles = articles.filter(
      (a) =>
        (a.title || '').toLowerCase().includes(ql) ||
        (a.summary || '').toLowerCase().includes(ql) ||
        (a.source_name || '').toLowerCase().includes(ql)
    );
  }

  // Filter by exact previous date, yesterday, today, week, or month
  if (customDate && /^\d{4}-\d{2}-\d{2}$/.test(customDate)) {
    const dayStart = new Date(`${customDate}T00:00:00`);
    const dayEnd = new Date(dayStart.getTime() + 86400 * 1000);
    articles = articles.filter((a) => {
      const t = new Date(a.published_at);
      return t >= dayStart && t < dayEnd;
    });
  } else if (dateRange === 'today') {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    articles = articles.filter((a) => new Date(a.published_at) >= start);
  } else if (dateRange === 'yesterday') {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const yesterdayStart = new Date(todayStart.getTime() - 86400 * 1000);
    articles = articles.filter((a) => {
      const t = new Date(a.published_at);
      return t >= yesterdayStart && t < todayStart;
    });
  } else if (dateRange === 'week') {
    const start = Date.now() - 7 * 86400 * 1000;
    articles = articles.filter((a) => new Date(a.published_at).getTime() >= start);
  } else if (dateRange === 'month') {
    const start = Date.now() - 30 * 86400 * 1000;
    articles = articles.filter((a) => new Date(a.published_at).getTime() >= start);
  }

  if (categorySlug && categorySlug !== 'all') {
    articles = articles.filter((a) => a.category?.slug === categorySlug);
  }

  if (region && region !== 'All Regions') {
    articles = articles.filter((a) => a.location?.region?.toLowerCase() === region.toLowerCase());
  }

  if (sortBy === 'relevance' && userLocation) {
    articles.sort((a, b) => {
      const scoreDiff =
        getLocationPriorityScore(b.location, userLocation) -
        getLocationPriorityScore(a.location, userLocation);
      if (scoreDiff !== 0) return scoreDiff;
      return new Date(b.published_at) - new Date(a.published_at);
    });
  } else {
    articles.sort((a, b) => new Date(b.published_at) - new Date(a.published_at));
  }

  const total = articles.length;
  const startIdx = (page - 1) * pageSize;
  const paginated = articles.slice(startIdx, startIdx + pageSize);

  return { articles: paginated, allArticles: articles, total };
}

export async function fetchArticleById(id) {
  const cached = readCachedArticle(id);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/live-news?id=${encodeURIComponent(id)}`);
    if (res.ok) {
      const payload = await res.json();
      if (payload.articles?.[0]) {
        cacheLiveArticles([payload.articles[0]]);
        return payload.articles[0];
      }
    }
  } catch {
    // Fall through
  }

  if (isFirebaseConfigured) {
    try {
      const snap = await getDoc(doc(db, 'news_articles', id));
      if (snap.exists()) return { id: snap.id, ...snap.data() };
    } catch {
      // Fall through
    }
  }

  const devFound = DEV_NEWS.find((n) => n.id === id);
  if (devFound) return devFound;

  throw new Error('Article session expired. Return to News to reload live stories.');
}

export async function fetchRelatedArticles(article) {
  if (!article) return [];
  const { allArticles } = await fetchNewsArticles({
    categorySlug: article.category?.slug || 'all',
    pageSize: 12,
  });
  return allArticles.filter((item) => item.id !== article.id).slice(0, 3);
}
