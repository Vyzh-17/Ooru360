import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, functions, storage, isFirebaseConfigured, isDevFallbackMode } from './firebase';
import {
  DEV_CATEGORIES,
  DEV_NEWS,
  DEV_OPPORTUNITIES,
  DEV_EVENTS,
  DEV_CURRENT_AFFAIRS,
  DEV_QUIZ_QUESTIONS,
} from '../utils/devFallbackData';

export async function fetchAdminDashboardSnapshot() {
  if (isFirebaseConfigured) {
    const [newsSnap, catsSnap, oppsSnap, eventsSnap, reportsSnap, usersSnap] = await Promise.all([
      getDocs(query(collection(db, 'news_articles'), orderBy('published_at', 'desc'), limit(100))),
      getDocs(query(collection(db, 'news_categories'), orderBy('name'))),
      getDocs(query(collection(db, 'opportunities'), orderBy('created_at', 'desc'), limit(100))),
      getDocs(query(collection(db, 'events'), orderBy('start_date', 'desc'), limit(100))),
      getDocs(query(collection(db, 'reports'), orderBy('created_at', 'desc'), limit(100))),
      getDocs(query(collection(db, 'profiles'), orderBy('created_at', 'desc'), limit(100))),
    ]);

    return {
      news: newsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      categories: catsSnap.empty ? DEV_CATEGORIES : catsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      opportunities: oppsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      events: eventsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      reports: reportsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      users: usersSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    };
  }

  if (isDevFallbackMode) {
    return {
      news: DEV_NEWS,
      categories: DEV_CATEGORIES,
      opportunities: [
        ...JSON.parse(localStorage.getItem('ooru360_dev_submitted_opps') || '[]'),
        ...DEV_OPPORTUNITIES,
      ],
      events: [
        ...JSON.parse(localStorage.getItem('ooru360_dev_submitted_events') || '[]'),
        ...DEV_EVENTS,
      ],
      reports: JSON.parse(localStorage.getItem('ooru360_dev_reports') || '[]'),
      users: [
        {
          id: 'dev-admin',
          full_name: 'Development Admin',
          city: 'Madurai',
          state: 'Tamil Nadu',
          role: 'admin',
          created_at: new Date().toISOString(),
        },
      ],
    };
  }

  throw new Error('Firebase is not configured.');
}

export async function adminCreateNewsArticle(payload) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to publish articles to Firestore.');
  const nowIso = new Date().toISOString();
  const record = {
    ...payload,
    published_at: payload.published_at || nowIso,
    created_at: nowIso,
    updated_at: nowIso,
  };
  const docRef = await addDoc(collection(db, 'news_articles'), record);
  return { id: docRef.id, ...record };
}

export async function adminUpdateNewsArticle(id, updates) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to edit articles.');
  await updateDoc(doc(db, 'news_articles', id), {
    ...updates,
    updated_at: new Date().toISOString(),
  });
}

export async function adminDeleteNewsArticle(id) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to delete articles.');
  await deleteDoc(doc(db, 'news_articles', id));
}

export async function adminCreateCategory({ name, name_ta, slug }) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to manage categories.');
  const record = { name, name_ta, slug, created_at: new Date().toISOString() };
  const docRef = await addDoc(collection(db, 'news_categories'), record);
  return { id: docRef.id, ...record };
}

export async function adminCreateOpportunity(payload) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to publish opportunities.');
  const nowIso = new Date().toISOString();
  const record = { ...payload, created_at: nowIso, updated_at: nowIso };
  const docRef = await addDoc(collection(db, 'opportunities'), record);
  return { id: docRef.id, ...record };
}

export async function adminUpdateOpportunity(id, updates) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to update opportunities.');
  await updateDoc(doc(db, 'opportunities', id), {
    ...updates,
    updated_at: new Date().toISOString(),
  });
}

export async function adminDeleteOpportunity(id) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to delete opportunities.');
  await deleteDoc(doc(db, 'opportunities', id));
}

export async function adminCreateEvent(payload) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to publish events.');
  const record = { ...payload, created_at: new Date().toISOString() };
  const docRef = await addDoc(collection(db, 'events'), record);
  return { id: docRef.id, ...record };
}

export async function adminUpdateEvent(id, updates) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to update events.');
  await updateDoc(doc(db, 'events', id), updates);
}

export async function adminUpdateReportStatus(id, status) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to moderate reports.');
  await updateDoc(doc(db, 'reports', id), { status });
}

export async function adminUpdateUserRole(userId, role) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase to update user roles.');
  await updateDoc(doc(db, 'profiles', userId), {
    role,
    updated_at: new Date().toISOString(),
  });
}

export async function adminUploadEditorialFile(bucket, file) {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase Storage to upload files.');
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `${bucket}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function adminTriggerIngestion() {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase Cloud Functions to run ingestion.');
  const callable = httpsCallable(functions, 'ingestContent');
  const result = await callable({});
  return result.data;
}

export async function adminSeedStarterData() {
  if (!isFirebaseConfigured) throw new Error('Connect Firebase first to seed Firestore.');
  const batch = writeBatch(db);
  const nowIso = new Date().toISOString();

  DEV_CATEGORIES.forEach((cat) => {
    batch.set(doc(db, 'news_categories', cat.id), { ...cat, created_at: nowIso });
  });
  DEV_NEWS.forEach((item) => {
    batch.set(doc(db, 'news_articles', item.id), { ...item, created_at: nowIso, updated_at: nowIso });
  });
  DEV_OPPORTUNITIES.forEach((opp) => {
    batch.set(doc(db, 'opportunities', opp.id), { ...opp, created_at: nowIso, updated_at: nowIso });
  });
  DEV_EVENTS.forEach((evt) => {
    batch.set(doc(db, 'events', evt.id), { ...evt, created_at: nowIso });
  });
  DEV_CURRENT_AFFAIRS.forEach((ca) => {
    batch.set(doc(db, 'current_affairs', ca.id), { ...ca, created_at: nowIso });
  });
  DEV_QUIZ_QUESTIONS.forEach((q) => {
    batch.set(doc(db, 'quiz_questions', q.id), { ...q, created_at: nowIso });
  });

  await batch.commit();
  return {
    categories: DEV_CATEGORIES.length,
    news: DEV_NEWS.length,
    opportunities: DEV_OPPORTUNITIES.length,
    events: DEV_EVENTS.length,
    currentAffairs: DEV_CURRENT_AFFAIRS.length,
    quizQuestions: DEV_QUIZ_QUESTIONS.length,
  };
}
