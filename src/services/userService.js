import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage, isFirebaseConfigured, isDevFallbackMode } from './firebase';
import { DEV_NEWS, DEV_OPPORTUNITIES, DEV_CURRENT_AFFAIRS } from '../utils/devFallbackData';

const DEV_STORAGE_KEYS = {
  savedArticles: 'ooru360_dev_saved_articles',
  savedOpps: 'ooru360_dev_saved_opps',
  savedCa: 'ooru360_dev_saved_ca',
  applications: 'ooru360_dev_applications',
  prefs: 'ooru360_dev_prefs',
  notifications: 'ooru360_dev_notifications',
};

function readDevList(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function resolveCollectionDocs(collectionName, ids) {
  if (!ids.length) return [];
  const snaps = await Promise.all(ids.map((id) => getDoc(doc(db, collectionName, id))));
  return snaps.filter((s) => s.exists()).map((s) => ({ id: s.id, ...s.data() }));
}

export async function fetchUserDashboardData(userId) {
  if (isFirebaseConfigured && userId) {
    const [savedArtSnap, savedOppSnap, appsSnap, savedCaSnap, prefsSnap, quizSnap, userNotifSnap, globalNotifSnap] =
      await Promise.all([
        getDocs(query(collection(db, 'saved_articles'), where('user_id', '==', userId))),
        getDocs(query(collection(db, 'saved_opportunities'), where('user_id', '==', userId))),
        getDocs(query(collection(db, 'applications'), where('user_id', '==', userId))),
        getDocs(query(collection(db, 'saved_current_affairs'), where('user_id', '==', userId))),
        getDoc(doc(db, 'user_preferences', userId)),
        getDocs(
          query(
            collection(db, 'quiz_attempts'),
            where('user_id', '==', userId),
            limit(20)
          )
        ),
        getDocs(query(collection(db, 'notifications'), where('user_id', '==', userId), limit(15))),
        getDocs(query(collection(db, 'notifications'), where('user_id', '==', null), limit(10))),
      ]);

    const savedArticleDocs = savedArtSnap.docs.map((d) => d.data());
    const articleIdsToFetch = savedArticleDocs
      .filter((d) => !d.article_snapshot && d.article_id)
      .map((d) => d.article_id);
    const snapshotArticles = savedArticleDocs
      .map((d) => d.article_snapshot)
      .filter(Boolean);

    const oppIds = savedOppSnap.docs.map((d) => d.data().opportunity_id).filter(Boolean);
    const caIds = savedCaSnap.docs.map((d) => d.data().current_affairs_id).filter(Boolean);
    const appDocs = appsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const appOppIds = Array.from(new Set(appDocs.map((a) => a.opportunity_id).filter(Boolean)));

    const [fetchedDbArticles, savedOpportunities, savedCurrentAffairs, appOpps] = await Promise.all([
      resolveCollectionDocs('news_articles', articleIdsToFetch),
      resolveCollectionDocs('opportunities', oppIds),
      resolveCollectionDocs('current_affairs', caIds),
      resolveCollectionDocs('opportunities', appOppIds),
    ]);
    const savedArticles = [...snapshotArticles, ...fetchedDbArticles];

    const oppMap = new Map(appOpps.map((o) => [o.id, o]));
    const applications = appDocs.map((a) => ({
      ...a,
      opportunity: oppMap.get(a.opportunity_id) || null,
    }));

    const notifications = [
      ...userNotifSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      ...globalNotifSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return {
      savedArticles,
      savedOpportunities,
      applications,
      savedCurrentAffairs,
      preferences: prefsSnap.exists() ? prefsSnap.data() : null,
      quizAttempts: quizSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at)),
      notifications,
    };
  }

  if (isDevFallbackMode) {
    const savedArticleObjects = readDevList(DEV_STORAGE_KEYS.savedArticles);
    const savedArticleIds = savedArticleObjects.map((x) => (typeof x === 'string' ? x : x.id));
    const savedOppIds = readDevList(DEV_STORAGE_KEYS.savedOpps);
    const savedCaIds = readDevList(DEV_STORAGE_KEYS.savedCa);
    const applications = readDevList(DEV_STORAGE_KEYS.applications);
    const prefs = readDevList(DEV_STORAGE_KEYS.prefs, {
      preferred_categories: ['local', 'state', 'national', 'international', 'economy'],
      preferred_exam_types: ['TNPSC', 'UPSC'],
      notification_preferences: {
        breaking_news: true,
        local_updates: true,
        opportunity_deadlines: true,
        new_recruitment: true,
        upcoming_events: false,
        current_affairs: true,
        email_digest: true,
      },
    });
    const quizAttempts = readDevList('ooru360_dev_quiz_attempts', []);
    const notifications = readDevList(DEV_STORAGE_KEYS.notifications, [
      {
        id: 'notif-1',
        title: 'Madurai Stormwater Drain Upgrade',
        message: 'Civic works active across 18 wards ahead of monsoon.',
        type: 'local_update',
        link: '/news/news-1',
        is_read: false,
        created_at: new Date().toISOString(),
      },
      {
        id: 'notif-2',
        title: 'ISRO Student Internship Closing Soon',
        message: 'Application deadline is in 4 days. Check official eligibility.',
        type: 'deadline',
        link: '/opportunities/opp-4',
        is_read: false,
        created_at: new Date().toISOString(),
      },
    ]);

    const resolvedSavedArticles = [
      ...savedArticleObjects.filter((x) => typeof x === 'object' && x?.id),
      ...DEV_NEWS.filter(
        (n) => savedArticleIds.includes(n.id) && !savedArticleObjects.some((x) => x?.id === n.id)
      ),
    ];

    return {
      savedArticles: resolvedSavedArticles,
      savedOpportunities: DEV_OPPORTUNITIES.filter((o) => savedOppIds.includes(o.id)),
      applications: applications.map((a) => ({
        ...a,
        opportunity: DEV_OPPORTUNITIES.find((o) => o.id === a.opportunity_id) || a.opportunity,
      })),
      savedCurrentAffairs: DEV_CURRENT_AFFAIRS.filter((c) => savedCaIds.includes(c.id)),
      preferences: prefs,
      quizAttempts,
      notifications,
    };
  }

  return {
    savedArticles: [],
    savedOpportunities: [],
    applications: [],
    savedCurrentAffairs: [],
    preferences: null,
    quizAttempts: [],
    notifications: [],
  };
}

export async function toggleSavedArticle(articleOrId, userId, currentlySaved) {
  const articleObj = typeof articleOrId === 'object' ? articleOrId : null;
  const articleId = articleObj ? articleObj.id : articleOrId;

  if (isFirebaseConfigured) {
    if (!userId) throw new Error('Please sign in to save articles.');
    const docRef = doc(db, 'saved_articles', `${userId}_${articleId}`);
    if (currentlySaved) {
      await deleteDoc(docRef);
      return false;
    }
    await setDoc(docRef, {
      user_id: userId,
      article_id: articleId,
      article_snapshot: articleObj
        ? {
            id: articleObj.id,
            title: articleObj.title,
            title_ta: articleObj.title_ta || null,
            summary: articleObj.summary,
            summary_ta: articleObj.summary_ta || null,
            image_url: articleObj.image_url || null,
            source_name: articleObj.source_name,
            source_url: articleObj.source_url,
            category: articleObj.category || null,
            location: articleObj.location || null,
            published_at: articleObj.published_at,
            verification_status: articleObj.verification_status || 'source_checked',
          }
        : null,
      created_at: new Date().toISOString(),
    });
    return true;
  }

  if (isDevFallbackMode) {
    const items = readDevList(DEV_STORAGE_KEYS.savedArticles);
    const next = currentlySaved
      ? items.filter((item) => (typeof item === 'string' ? item !== articleId : item.id !== articleId))
      : [articleObj || articleId, ...items];
    localStorage.setItem(DEV_STORAGE_KEYS.savedArticles, JSON.stringify(next));
    return !currentlySaved;
  }
  throw new Error('Firebase is not configured.');
}

export async function toggleSavedOpportunity(opportunityId, userId, currentlySaved) {
  if (isFirebaseConfigured) {
    if (!userId) throw new Error('Please sign in to save opportunities.');
    const docRef = doc(db, 'saved_opportunities', `${userId}_${opportunityId}`);
    if (currentlySaved) {
      await deleteDoc(docRef);
      return false;
    }
    await setDoc(docRef, {
      user_id: userId,
      opportunity_id: opportunityId,
      created_at: new Date().toISOString(),
    });
    return true;
  }

  if (isDevFallbackMode) {
    const ids = readDevList(DEV_STORAGE_KEYS.savedOpps);
    const next = currentlySaved ? ids.filter((id) => id !== opportunityId) : [opportunityId, ...ids];
    localStorage.setItem(DEV_STORAGE_KEYS.savedOpps, JSON.stringify(next));
    return !currentlySaved;
  }
  throw new Error('Firebase is not configured.');
}

export async function toggleSavedCurrentAffairs(caId, userId, currentlySaved) {
  if (isFirebaseConfigured) {
    if (!userId) throw new Error('Please sign in to bookmark current affairs notes.');
    const docRef = doc(db, 'saved_current_affairs', `${userId}_${caId}`);
    if (currentlySaved) {
      await deleteDoc(docRef);
      return false;
    }
    await setDoc(docRef, {
      user_id: userId,
      current_affairs_id: caId,
      created_at: new Date().toISOString(),
    });
    return true;
  }

  if (isDevFallbackMode) {
    const ids = readDevList(DEV_STORAGE_KEYS.savedCa);
    const next = currentlySaved ? ids.filter((id) => id !== caId) : [caId, ...ids];
    localStorage.setItem(DEV_STORAGE_KEYS.savedCa, JSON.stringify(next));
    return !currentlySaved;
  }
  throw new Error('Firebase is not configured.');
}

export async function upsertApplication({
  userId,
  opportunityId,
  applicationStatus = 'applied',
  notes = '',
  reminderEnabled = true,
}) {
  if (isFirebaseConfigured) {
    if (!userId) throw new Error('Please sign in to track applications.');
    const nowIso = new Date().toISOString();
    const record = {
      user_id: userId,
      opportunity_id: opportunityId,
      application_status: applicationStatus,
      notes,
      reminder_enabled: reminderEnabled,
      applied_at: nowIso,
      updated_at: nowIso,
    };
    const docRef = doc(db, 'applications', `${userId}_${opportunityId}`);
    await setDoc(docRef, record, { merge: true });
    return { id: docRef.id, ...record };
  }

  if (isDevFallbackMode) {
    const list = readDevList(DEV_STORAGE_KEYS.applications);
    const existingIdx = list.findIndex((a) => a.opportunity_id === opportunityId);
    const record = {
      id: existingIdx >= 0 ? list[existingIdx].id : `app-${Date.now()}`,
      opportunity_id: opportunityId,
      application_status: applicationStatus,
      notes,
      reminder_enabled: reminderEnabled,
      applied_at: new Date().toISOString(),
    };
    const next =
      existingIdx >= 0
        ? list.map((item, idx) => (idx === existingIdx ? record : item))
        : [record, ...list];
    localStorage.setItem(DEV_STORAGE_KEYS.applications, JSON.stringify(next));
    return record;
  }

  throw new Error('Firebase is not configured.');
}

export async function updateUserProfile(userId, updates) {
  if (isFirebaseConfigured) {
    const refDoc = doc(db, 'profiles', userId);
    const payload = { ...updates, updated_at: new Date().toISOString() };
    await setDoc(refDoc, payload, { merge: true });
    const snap = await getDoc(refDoc);
    return { id: snap.id, ...snap.data() };
  }
  return updates;
}

export async function updateUserPreferences(userId, preferences) {
  if (isFirebaseConfigured) {
    const refDoc = doc(db, 'user_preferences', userId);
    const payload = { user_id: userId, ...preferences, updated_at: new Date().toISOString() };
    await setDoc(refDoc, payload, { merge: true });
    return payload;
  }
  if (isDevFallbackMode) {
    localStorage.setItem(DEV_STORAGE_KEYS.prefs, JSON.stringify(preferences));
    return preferences;
  }
  return preferences;
}

export async function uploadUserAvatar(userId, file) {
  if (!isFirebaseConfigured) {
    throw new Error('Avatar upload requires Firebase Storage to be configured.');
  }
  const ext = file.name.split('.').pop();
  const storageRef = ref(storage, `avatars/${userId}/avatar-${Date.now()}.${ext}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function markNotificationRead(notificationId) {
  if (isFirebaseConfigured) {
    await updateDoc(doc(db, 'notifications', notificationId), { is_read: true });
    return;
  }
  if (isDevFallbackMode) {
    const list = readDevList(DEV_STORAGE_KEYS.notifications);
    const next = list.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n));
    localStorage.setItem(DEV_STORAGE_KEYS.notifications, JSON.stringify(next));
  }
}

export async function submitContentReport({ userId, contentType, contentId, reason, details }) {
  if (isFirebaseConfigured) {
    if (!userId) throw new Error('Please sign in to submit a report.');
    await addDoc(collection(db, 'reports'), {
      user_id: userId,
      content_type: contentType,
      content_id: contentId,
      reason,
      details,
      status: 'open',
      created_at: new Date().toISOString(),
    });
    return true;
  }

  if (isDevFallbackMode) {
    const reports = readDevList('ooru360_dev_reports', []);
    localStorage.setItem(
      'ooru360_dev_reports',
      JSON.stringify([
        {
          id: `rep-${Date.now()}`,
          content_type: contentType,
          content_id: contentId,
          reason,
          details,
          status: 'open',
          created_at: new Date().toISOString(),
        },
        ...reports,
      ])
    );
    return true;
  }
  throw new Error('Firebase is not configured.');
}
