const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

const geminiApiKey = defineSecret('GEMINI_API_KEY');
const openaiApiKey = defineSecret('OPENAI_API_KEY');
const resendApiKey = defineSecret('RESEND_API_KEY');

const MODE_PROMPTS = {
  simple: 'Explain this news story in plain, everyday language that any citizen can understand without jargon.',
  why_it_matters: 'Explain why this development matters in the broader social, civic, or economic context.',
  ordinary_citizens: 'Explain how this directly affects ordinary citizens in daily life (household costs, jobs, public services, savings, or rights).',
  india_impact: 'Explain what this means for India at the national level (policy, economy, society, or international standing).',
  local_impact: 'Explain the potential impact on the reader\'s state or city.',
  students: 'Explain what students, college learners, and young professionals should understand or watch out for from this news.',
  exam_aspirants: 'Summarize key facts, constitutional/policy links, and takeaways government exam aspirants (UPSC, TNPSC, SSC, Banking) should remember.',
};

const APPROVED_RSS_FEEDS = [
  {
    name: 'Press Information Bureau (PIB India)',
    url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
    category: { id: 'cat-national', name: 'National', name_ta: 'தேசியம்', slug: 'national' },
    location: { country: 'India', state: '', district: '', city: '', region: 'Asia' },
  },
  {
    name: 'BBC World News',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    category: { id: 'cat-international', name: 'International', name_ta: 'உலகம்', slug: 'international' },
    location: { country: 'United Kingdom', state: '', district: '', city: 'London', region: 'Europe' },
  },
];

async function callGemini(apiKey, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 500 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function callOpenAI(apiKey, prompt) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      max_tokens: 500,
      messages: [
        {
          role: 'system',
          content: 'You are an objective civic news explainer for Ooru360. Never invent facts outside the provided article context.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI API error: ${res.status}`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || '';
}

function stripHtml(input = '') {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tag) {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const match = block.match(regex);
  return match ? stripHtml(match[1]) : '';
}

function parseRssItems(xmlText) {
  const items = [];
  const itemMatches = xmlText.match(/<item[\s\S]*?<\/item>/gi) || [];
  for (const rawItem of itemMatches.slice(0, 12)) {
    const title = extractTag(rawItem, 'title');
    const link = extractTag(rawItem, 'link');
    const description = extractTag(rawItem, 'description');
    const pubDate = extractTag(rawItem, 'pubDate');
    if (title && link) {
      items.push({
        title,
        source_url: link,
        summary: description ? description.slice(0, 380) : title,
        published_at: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
      });
    }
  }
  return items;
}

async function runIngestionPipeline() {
  const today = new Date().toISOString().slice(0, 10);
  const oppsSnap = await db.collection('opportunities').get();
  let expiredMarked = 0;

  const batch = db.batch();
  oppsSnap.forEach((docSnap) => {
    const opp = docSnap.data();
    if (
      opp.application_deadline &&
      opp.application_deadline < today &&
      opp.verification_status !== 'expired'
    ) {
      batch.update(docSnap.ref, {
        verification_status: 'expired',
        updated_at: new Date().toISOString(),
      });
      expiredMarked += 1;
    }
  });
  if (expiredMarked > 0) await batch.commit();

  let ingestedArticlesChecked = 0;
  const feedErrors = [];

  for (const feed of APPROVED_RSS_FEEDS) {
    try {
      const res = await fetch(feed.url, {
        headers: { 'User-Agent': 'Ooru360-Aggregator/1.0 (+https://ooru360.app)' },
      });
      if (!res.ok) {
        feedErrors.push(`${feed.name}: HTTP ${res.status}`);
        continue;
      }
      const xml = await res.text();
      const parsed = parseRssItems(xml);

      for (const item of parsed) {
        const docId = Buffer.from(item.source_url).toString('base64url').slice(0, 80);
        const ref = db.collection('news_articles').doc(docId);
        const existing = await ref.get();
        if (!existing.exists) {
          await ref.set({
            title: item.title,
            summary: item.summary,
            source_name: feed.name,
            source_url: item.source_url,
            category: feed.category,
            location: feed.location,
            language: 'en',
            published_at: item.published_at,
            is_breaking: false,
            verification_status: 'source_checked',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
          ingestedArticlesChecked += 1;
        }
      }
    } catch (err) {
      feedErrors.push(`${feed.name}: ${err.message}`);
    }
  }

  return {
    success: true,
    ingestedArticlesChecked,
    expiredOpportunitiesMarked: expiredMarked,
    feedErrors,
    timestamp: new Date().toISOString(),
  };
}

exports.explainArticle = onCall(
  { secrets: [geminiApiKey, openaiApiKey], cors: true },
  async (request) => {
    const { title, summary, content, mode = 'simple', language = 'en', locationLabel = 'India' } =
      request.data || {};
    if (!title || !summary) {
      throw new HttpsError('invalid-argument', 'Article title and summary are required.');
    }

    const gKey = geminiApiKey.value() || process.env.GEMINI_API_KEY;
    const oKey = openaiApiKey.value() || process.env.OPENAI_API_KEY;

    if (!gKey && !oKey) {
      return {
        configured: false,
        ai_generated: true,
        disclaimer:
          'AI explanation service requires GEMINI_API_KEY or OPENAI_API_KEY in Firebase Functions secrets.',
        explanation: null,
      };
    }

    const instruction = MODE_PROMPTS[mode] || MODE_PROMPTS.simple;
    const langInstruction =
      language === 'ta'
        ? 'Write the response in clear, natural Tamil (தமிழ்) suitable for general readers.'
        : 'Write the response in clear, accessible English.';

    const prompt = [
      `Task: ${instruction}`,
      `Reader Location Context: ${locationLabel}`,
      langInstruction,
      'Be concise (3-5 bullet points or 2 short paragraphs). Do not fabricate facts outside the article.',
      '',
      `Headline: ${title}`,
      `Summary: ${summary}`,
      content ? `Context: ${String(content).slice(0, 2000)}` : '',
    ].join('\n');

    const explanation = gKey ? await callGemini(gKey, prompt) : await callOpenAI(oKey, prompt);

    return {
      configured: true,
      ai_generated: true,
      disclaimer:
        'AI-generated explanation for general understanding. Refer to the original publisher link for verified reporting.',
      mode,
      language,
      explanation: explanation.trim(),
    };
  }
);

exports.translateContent = onCall(
  { secrets: [geminiApiKey, openaiApiKey], cors: true },
  async (request) => {
    const { text, targetLanguage = 'ta', sourceLanguage = 'en' } = request.data || {};
    if (!text || typeof text !== 'string') {
      throw new HttpsError('invalid-argument', 'Text to translate is required.');
    }
    if (targetLanguage === sourceLanguage) {
      return { translatedText: text, configured: true };
    }

    const gKey = geminiApiKey.value() || process.env.GEMINI_API_KEY;
    const oKey = openaiApiKey.value() || process.env.OPENAI_API_KEY;
    if (!gKey && !oKey) {
      return {
        configured: false,
        translatedText: null,
        message: 'Translation API secret (GEMINI_API_KEY or OPENAI_API_KEY) is not configured.',
      };
    }

    const targetLabel = targetLanguage === 'ta' ? 'Tamil (தமிழ்)' : 'English';
    const prompt = `Translate accurately into ${targetLabel}, preserving proper nouns, numbers, dates, and exact factual meaning. Return only the translated text.\n\n${text}`;
    const translatedText = gKey ? await callGemini(gKey, prompt) : await callOpenAI(oKey, prompt);

    return {
      configured: true,
      targetLanguage,
      translatedText: translatedText.trim(),
    };
  }
);

exports.ingestContent = onCall({ cors: true }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication required.');
  }
  const profileSnap = await db.collection('profiles').doc(request.auth.uid).get();
  const role = profileSnap.exists ? profileSnap.data().role : 'citizen';
  if (!['admin', 'moderator'].includes(role)) {
    throw new HttpsError('permission-denied', 'Administrator role required.');
  }
  return runIngestionPipeline();
});

exports.scheduledIngest = onSchedule('every 4 hours', async () => {
  await runIngestionPipeline();
});

exports.scheduledDeadlineAlerts = onSchedule(
  { schedule: 'every day 08:00', timeZone: 'Asia/Kolkata', secrets: [resendApiKey] },
  async () => {
    const today = new Date().toISOString().slice(0, 10);
    const threeDays = new Date(Date.now() + 3 * 86400 * 1000).toISOString().slice(0, 10);

    const appsSnap = await db.collection('applications').where('reminder_enabled', '==', true).get();
    const rKey = resendApiKey.value() || process.env.RESEND_API_KEY;

    for (const appDoc of appsSnap.docs) {
      const appData = appDoc.data();
      const oppSnap = await db.collection('opportunities').doc(appData.opportunity_id).get();
      if (!oppSnap.exists) continue;
      const opp = oppSnap.data();
      if (!opp.application_deadline || opp.application_deadline < today || opp.application_deadline > threeDays) {
        continue;
      }

      const prefsSnap = await db.collection('user_preferences').doc(appData.user_id).get();
      const prefs = prefsSnap.exists ? prefsSnap.data().notification_preferences || {} : {};
      if (!prefs.opportunity_deadlines) continue;

      await db.collection('notifications').add({
        user_id: appData.user_id,
        title: `Deadline approaching: ${opp.title}`,
        message: `${opp.organization} application closes on ${opp.application_deadline}.`,
        type: 'deadline',
        link: `/opportunities/${appData.opportunity_id}`,
        is_read: false,
        created_at: new Date().toISOString(),
      });

      if (rKey && prefs.email_digest) {
        const userRecord = await admin.auth().getUser(appData.user_id);
        if (userRecord.email) {
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${rKey}`,
            },
            body: JSON.stringify({
              from: process.env.NOTIFICATION_FROM_EMAIL || 'Ooru360 <alerts@ooru360.app>',
              to: [userRecord.email],
              subject: `Ooru360 Deadline Reminder: ${opp.title}`,
              html: `<p>The deadline for <strong>${opp.title}</strong> (${opp.organization}) is <strong>${opp.application_deadline}</strong>.</p><p><a href="${opp.application_url}">Open Official Application Link</a></p>`,
            }),
          });
        }
      }
    }
  }
);
