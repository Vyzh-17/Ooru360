// Live RSS & web news collector for Ooru360 (no database storage required).
// Fetches from approved public RSS feeds on demand with a short in-memory cache.

const CACHE_TTL_MS = 5 * 60 * 1000;
const feedCache = new Map();
const articleCache = new Map();

const CATEGORY_META = {
  local: { id: 'cat-local', name: 'Local', name_ta: 'உள்ளூர்', slug: 'local' },
  state: { id: 'cat-state', name: 'State', name_ta: 'மாநிலம்', slug: 'state' },
  national: { id: 'cat-national', name: 'National', name_ta: 'தேசியம்', slug: 'national' },
  international: { id: 'cat-international', name: 'International', name_ta: 'உலகம்', slug: 'international' },
  politics: { id: 'cat-politics', name: 'Politics', name_ta: 'அரசியல்', slug: 'politics' },
  business: { id: 'cat-business', name: 'Business', name_ta: 'வணிகம்', slug: 'business' },
  economy: { id: 'cat-economy', name: 'Economy', name_ta: 'பொருளாதாரம்', slug: 'economy' },
  technology: { id: 'cat-technology', name: 'Technology', name_ta: 'தொழில்நுட்பம்', slug: 'technology' },
  science: { id: 'cat-science', name: 'Science', name_ta: 'அறிவியல்', slug: 'science' },
  environment: { id: 'cat-environment', name: 'Environment', name_ta: 'சுற்றுச்சூழல்', slug: 'environment' },
  health: { id: 'cat-health', name: 'Health', name_ta: 'சுகாதாரம்', slug: 'health' },
  education: { id: 'cat-education', name: 'Education', name_ta: 'கல்வி', slug: 'education' },
  sports: { id: 'cat-sports', name: 'Sports', name_ta: 'விளையாட்டு', slug: 'sports' },
  entertainment: { id: 'cat-entertainment', name: 'Entertainment', name_ta: 'பொழுதுபோக்கு', slug: 'entertainment' },
};

const CATEGORY_IMAGES = {
  local: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=900&q=80',
  state: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
  national: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=900&q=80',
  international: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
  politics: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=900&q=80',
  business: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
  economy: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80',
  technology: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
  science: 'https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?auto=format&fit=crop&w=900&q=80',
  environment: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80',
  health: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80',
  education: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=900&q=80',
  sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80',
  entertainment: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80',
};

function decodeEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)));
}

function stripHtml(input = '') {
  const withoutCdata = input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const text = withoutCdata.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return decodeEntities(text);
}

function extractTag(block, tag) {
  const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(regex);
  return match ? stripHtml(match[1]) : '';
}

function extractImageUrl(block, categorySlug) {
  const mediaMatch =
    block.match(/<media:(?:content|thumbnail)[^>]*url=["']([^"']+)["']/i) ||
    block.match(/<enclosure[^>]*url=["']([^"']+)["']/i) ||
    block.match(/<img[^>]*src=["']([^"']+)["']/i);
  if (mediaMatch && mediaMatch[1] && mediaMatch[1].startsWith('http')) {
    return mediaMatch[1];
  }
  return CATEGORY_IMAGES[categorySlug] || CATEGORY_IMAGES.national;
}

function normalizeTitleKey(title = '') {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\u0B80-\u0BFF\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSignificantTokens(title = '') {
  const stopWords = new Set([
    'with', 'from', 'that', 'this', 'have', 'will', 'after', 'over', 'into', 'says',
    'amid', 'under', 'about', 'more', 'than', 'near', 'india', 'tamil', 'nadu', 'news',
  ]);
  return new Set(
    normalizeTitleKey(title)
      .split(' ')
      .filter((w) => w.length > 3 && !stopWords.has(w))
  );
}

function isNearDuplicateTitle(tokensA, tokensB) {
  if (tokensA.size < 3 || tokensB.size < 3) return false;
  let overlap = 0;
  for (const word of tokensA) {
    if (tokensB.has(word)) overlap += 1;
  }
  const minSize = Math.min(tokensA.size, tokensB.size);
  return overlap / minSize >= 0.65;
}

function makeStableId(url) {
  let hash = 2166136261;
  for (let i = 0; i < url.length; i += 1) {
    hash ^= url.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `live-${(hash >>> 0).toString(36)}`;
}

function buildGoogleNewsUrl(queryText, language = 'en', dateWindow = null) {
  let q = queryText;
  if (dateWindow?.after && dateWindow?.before) {
    q = `${queryText} after:${dateWindow.after} before:${dateWindow.before}`;
  }
  const hl = language === 'ta' ? 'ta' : 'en-IN';
  const ceid = language === 'ta' ? 'IN:ta' : 'IN:en';
  return `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=${hl}&gl=IN&ceid=${ceid}`;
}

function getDateWindow(dateRange, customDate) {
  const fmt = (d) => d.toISOString().slice(0, 10);
  if (customDate && /^\d{4}-\d{2}-\d{2}$/.test(customDate)) {
    const start = new Date(`${customDate}T00:00:00Z`);
    const end = new Date(start.getTime() + 86400 * 1000);
    return { after: fmt(start), before: fmt(end), targetDay: customDate };
  }
  if (dateRange === 'yesterday') {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const yesterday = new Date(today.getTime() - 86400 * 1000);
    return { after: fmt(yesterday), before: fmt(today), targetDay: fmt(yesterday) };
  }
  if (dateRange === 'today') {
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 86400 * 1000);
    return { after: fmt(today), before: fmt(tomorrow), targetDay: fmt(today) };
  }
  return null;
}

async function fetchSingleFeed(feedConfig) {
  const cacheKey = feedConfig.url;
  const cached = feedCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.items;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(feedConfig.url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Ooru360-LiveNews/1.0 (+https://ooru360.app)' },
    });
    if (!res.ok) return [];
    const xml = await res.text();

    const rawItems = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
    const parsed = [];

    for (const block of rawItems.slice(0, feedConfig.limit || 18)) {
      let title = extractTag(block, 'title');
      const link = extractTag(block, 'link');
      if (!title || !link) continue;

      let sourceName = extractTag(block, 'source') || feedConfig.sourceName;
      if (feedConfig.isGoogleNews && title.includes(' - ')) {
        const parts = title.split(' - ');
        const trailingSource = parts.pop();
        if (trailingSource && trailingSource.length < 55) {
          sourceName = trailingSource;
          title = parts.join(' - ');
        }
      }

      let summary = extractTag(block, 'description');
      if (!summary || summary === title || summary.length < 25) {
        summary = `${title} — Reported by ${sourceName}. Open the original publisher link for full coverage or click Explain This for an instant summary.`;
      } else if (summary.length > 320) {
        summary = `${summary.slice(0, 317)}...`;
      }

      const pubStr = extractTag(block, 'pubDate');
      const pubDate = pubStr ? new Date(pubStr) : new Date();
      const published_at = Number.isNaN(pubDate.getTime())
        ? new Date().toISOString()
        : pubDate.toISOString();

      const id = makeStableId(link);
      const article = {
        id,
        title,
        summary,
        content: null,
        image_url: extractImageUrl(block, feedConfig.category.slug),
        source_name: sourceName,
        source_url: link,
        category: feedConfig.category,
        location: feedConfig.location,
        language: feedConfig.language || 'en',
        published_at,
        is_breaking: Boolean(feedConfig.markBreaking && parsed.length < 2),
        verification_status: feedConfig.verificationStatus || 'source_checked',
        is_live_web: true,
      };

      articleCache.set(id, article);
      parsed.push(article);
    }

    feedCache.set(cacheKey, { ts: Date.now(), items: parsed });
    return parsed;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function handleLiveNewsRequest(params = {}) {
  const {
    id = '',
    city = 'Madurai',
    state = 'Tamil Nadu',
    country = 'India',
    category = 'all',
    region = 'All Regions',
    dateRange = 'all',
    date = '',
    search = '',
    language = 'en',
  } = params;

  if (id && articleCache.has(id)) {
    return { articles: [articleCache.get(id)], total: 1 };
  }

  const dateWindow = getDateWindow(dateRange, date);
  const feeds = [];

  const localQuery = [city, state].filter(Boolean).join(' ');
  const userLoc = { country, state, district: city, city, region: 'Asia' };

  // When searching or looking at a specific past date, include targeted Google News RSS queries
  if (search.trim()) {
    feeds.push({
      url: buildGoogleNewsUrl(search.trim(), language, dateWindow),
      sourceName: 'Google News',
      category: CATEGORY_META[category] || CATEGORY_META.national,
      location: { country, state, district: '', city: '', region: 'Asia' },
      language,
      isGoogleNews: true,
      limit: 30,
    });
  } else if (dateWindow && (dateRange === 'yesterday' || date)) {
    // Previous-day news explicitly fetched via date-bounded Google News RSS
    feeds.push(
      {
        url: buildGoogleNewsUrl(`${localQuery || 'India'}`, language, dateWindow),
        sourceName: 'Google News Local',
        category: CATEGORY_META.local,
        location: userLoc,
        language,
        isGoogleNews: true,
        limit: 18,
      },
      {
        url: buildGoogleNewsUrl('India national news', language, dateWindow),
        sourceName: 'Google News India',
        category: CATEGORY_META.national,
        location: { country: 'India', state: '', district: '', city: '', region: 'Asia' },
        language,
        isGoogleNews: true,
        limit: 18,
      },
      {
        url: buildGoogleNewsUrl('World international news', 'en', dateWindow),
        sourceName: 'Google News World',
        category: CATEGORY_META.international,
        location: { country: 'Global', state: '', district: '', city: '', region: 'Europe' },
        language: 'en',
        isGoogleNews: true,
        limit: 18,
      }
    );
  }

  // Always include live RSS feeds matching category/scope (which naturally include today & recent days)
  const wantAll = category === 'all';

  if (wantAll || category === 'local') {
    feeds.push({
      url: buildGoogleNewsUrl(localQuery || 'India local news', language, dateWindow),
      sourceName: `${city || state} News Desk`,
      category: CATEGORY_META.local,
      location: userLoc,
      language,
      isGoogleNews: true,
      limit: 15,
    });
  }

  if (wantAll || category === 'state') {
    if ((state || '').toLowerCase() === 'tamil nadu') {
      feeds.push({
        url: 'https://www.thehindu.com/news/national/tamil-nadu/feeder/default.rss',
        sourceName: 'The Hindu — Tamil Nadu',
        category: CATEGORY_META.state,
        location: { country: 'India', state: 'Tamil Nadu', district: '', city: '', region: 'Asia' },
        language: 'en',
        markBreaking: false,
        limit: 20,
      });
    } else {
      feeds.push({
        url: buildGoogleNewsUrl(`${state || country} state news`, language, dateWindow),
        sourceName: `${state || country} News`,
        category: CATEGORY_META.state,
        location: { country, state, district: '', city: '', region: 'Asia' },
        language,
        isGoogleNews: true,
        limit: 15,
      });
    }
  }

  if (wantAll || category === 'national' || category === 'politics') {
    feeds.push({
      url: 'https://www.thehindu.com/news/national/feeder/default.rss',
      sourceName: 'The Hindu — National',
      category: category === 'politics' ? CATEGORY_META.politics : CATEGORY_META.national,
      location: { country: 'India', state: '', district: '', city: 'New Delhi', region: 'Asia' },
      language: 'en',
      markBreaking: true,
      limit: 20,
    });
  }

  if (wantAll || category === 'international') {
    if (region && region !== 'All Regions') {
      feeds.push({
        url: buildGoogleNewsUrl(`${region} world news`, 'en', dateWindow),
        sourceName: `${region} Wire`,
        category: CATEGORY_META.international,
        location: { country: region, state: '', district: '', city: '', region },
        language: 'en',
        isGoogleNews: true,
        limit: 22,
      });
    } else {
      feeds.push({
        url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
        sourceName: 'BBC World News',
        category: CATEGORY_META.international,
        location: { country: 'United Kingdom', state: '', district: '', city: 'London', region: 'Europe' },
        language: 'en',
        markBreaking: true,
        limit: 20,
      });
    }
  }

  if (wantAll || category === 'business' || category === 'economy') {
    feeds.push({
      url: 'https://www.thehindu.com/business/feeder/default.rss',
      sourceName: 'The Hindu — Business',
      category: category === 'economy' ? CATEGORY_META.economy : CATEGORY_META.business,
      location: { country: 'India', state: 'Maharashtra', district: 'Mumbai', city: 'Mumbai', region: 'Asia' },
      language: 'en',
      limit: 16,
    });
  }

  if (wantAll || category === 'technology') {
    feeds.push({
      url: 'https://feeds.bbci.co.uk/news/technology/rss.xml',
      sourceName: 'BBC Technology',
      category: CATEGORY_META.technology,
      location: { country: 'Global', state: '', district: '', city: '', region: 'Europe' },
      language: 'en',
      limit: 14,
    });
  }

  if (wantAll || category === 'science' || category === 'environment') {
    feeds.push({
      url: 'https://www.thehindu.com/sci-tech/feeder/default.rss',
      sourceName: 'The Hindu — Sci-Tech',
      category: category === 'environment' ? CATEGORY_META.environment : CATEGORY_META.science,
      location: { country: 'India', state: '', district: '', city: '', region: 'Asia' },
      language: 'en',
      limit: 16,
    });
  }

  if (category === 'environment') {
    feeds.push({
      url: buildGoogleNewsUrl('climate environment India world', 'en', dateWindow),
      sourceName: 'Climate & Environment Wire',
      category: CATEGORY_META.environment,
      location: { country: 'India', state: '', district: '', city: '', region: 'Asia' },
      language: 'en',
      isGoogleNews: true,
      limit: 14,
    });
  }

  if (wantAll || category === 'health') {
    feeds.push({
      url: buildGoogleNewsUrl('India public health medical news', language, dateWindow),
      sourceName: 'Health Wire',
      category: CATEGORY_META.health,
      location: { country: 'India', state: '', district: '', city: '', region: 'Asia' },
      language,
      isGoogleNews: true,
      limit: 12,
    });
  }

  if (wantAll || category === 'education') {
    feeds.push({
      url: buildGoogleNewsUrl('India education UGC schools universities exams', language, dateWindow),
      sourceName: 'Education Desk',
      category: CATEGORY_META.education,
      location: { country: 'India', state: '', district: '', city: '', region: 'Asia' },
      language,
      isGoogleNews: true,
      limit: 12,
    });
  }

  if (wantAll || category === 'sports') {
    feeds.push({
      url: 'https://www.thehindu.com/sport/feeder/default.rss',
      sourceName: 'The Hindu — Sport',
      category: CATEGORY_META.sports,
      location: { country: 'India', state: '', district: '', city: '', region: 'Asia' },
      language: 'en',
      limit: 15,
    });
  }

  if (wantAll || category === 'entertainment') {
    feeds.push({
      url: 'https://www.thehindu.com/entertainment/feeder/default.rss',
      sourceName: 'The Hindu — Entertainment',
      category: CATEGORY_META.entertainment,
      location: { country: 'India', state: 'Tamil Nadu', district: 'Chennai', city: 'Chennai', region: 'Asia' },
      language: 'en',
      limit: 12,
    });
  }

  // If Tamil language is active, also include live Tamil headlines from Google News Tamil
  if (language === 'ta' && (wantAll || category === 'local' || category === 'state')) {
    feeds.push({
      url: buildGoogleNewsUrl(`${city || 'தமிழ்நாடு'} செய்திகள்`, 'ta', dateWindow),
      sourceName: 'தமிழ் செய்திகள்',
      category: CATEGORY_META.state,
      location: userLoc,
      language: 'ta',
      isGoogleNews: true,
      limit: 15,
    });
  }

  const results = await Promise.all(feeds.map(fetchSingleFeed));
  const seenUrls = new Set();
  const seenTitleKeys = new Set();
  const keptTokens = [];
  const uniqueArticles = [];

  // Flatten and sort newest-first before deduplicating so the freshest/richest item wins
  const allCandidates = results
    .flat()
    .sort((a, b) => new Date(b.published_at) - new Date(a.published_at));

  for (const item of allCandidates) {
    if (seenUrls.has(item.source_url)) continue;
    const titleKey = normalizeTitleKey(item.title);
    if (!titleKey || seenTitleKeys.has(titleKey)) continue;

    const tokens = getSignificantTokens(item.title);
    const tooSimilar = keptTokens.some((existingTokens) =>
      isNearDuplicateTitle(tokens, existingTokens)
    );
    if (tooSimilar) continue;

    seenUrls.add(item.source_url);
    seenTitleKeys.add(titleKey);
    keptTokens.push(tokens);
    uniqueArticles.push(item);
  }

  let articles = uniqueArticles;

  if (dateWindow?.targetDay) {
    articles = articles.filter((a) => {
      const localDay = new Date(a.published_at).toLocaleDateString('en-CA', {
        timeZone: 'Asia/Kolkata',
      });
      return localDay === dateWindow.targetDay;
    });
  }

  return { articles, total: articles.length, live: true };
}
