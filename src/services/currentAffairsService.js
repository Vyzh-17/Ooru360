import { addDoc, collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured, isDevFallbackMode } from './firebase';
import { DEV_CURRENT_AFFAIRS, DEV_QUIZ_QUESTIONS } from '../utils/devFallbackData';

export const EXAM_OPTIONS = ['UPSC', 'TNPSC', 'SSC', 'Banking', 'Railway', 'State Govt', 'Other'];

export const CURRENT_AFFAIRS_SUBJECTS = [
  'All Subjects',
  'National Affairs',
  'International Affairs',
  'Polity',
  'Economy',
  'Science & Technology',
  'Environment',
  'Geography',
  'Government Schemes',
  'Awards',
  'Sports',
  'Important Appointments',
  'Important Days',
];

export async function fetchCurrentAffairs({ subject = 'All Subjects', exam = 'All', range = 'all' } = {}) {
  let rows = [];
  if (isFirebaseConfigured) {
    const q = query(collection(db, 'current_affairs'), orderBy('published_date', 'desc'), limit(100));
    const snap = await getDocs(q);
    rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } else if (isDevFallbackMode) {
    rows = [...DEV_CURRENT_AFFAIRS];
  } else {
    throw new Error('Firebase is not configured.');
  }

  const now = Date.now();
  return rows.filter((entry) => {
    if (subject !== 'All Subjects' && entry.subject !== subject) return false;
    if (exam !== 'All' && !(entry.exam_category || []).includes(exam)) return false;
    if (range === 'today') {
      return entry.published_date === new Date().toISOString().slice(0, 10);
    }
    if (range === 'week') {
      return now - new Date(entry.published_date).getTime() <= 7 * 86400 * 1000;
    }
    if (range === 'month') {
      return now - new Date(entry.published_date).getTime() <= 30 * 86400 * 1000;
    }
    return true;
  });
}

export async function fetchDailyQuizQuestions() {
  if (isFirebaseConfigured) {
    const q = query(collection(db, 'quiz_questions'), orderBy('created_at', 'desc'), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  if (isDevFallbackMode) return DEV_QUIZ_QUESTIONS;
  return [];
}

export async function saveQuizAttempt({ userId, quizId, totalQuestions, score, answers }) {
  if (isFirebaseConfigured) {
    if (!userId) return null;
    const record = {
      user_id: userId,
      quiz_id: quizId,
      total_questions: totalQuestions,
      score,
      answers,
      completed_at: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, 'quiz_attempts'), record);
    return { id: docRef.id, ...record };
  }

  if (isDevFallbackMode) {
    const attempt = {
      id: `attempt-${Date.now()}`,
      quiz_id: quizId,
      total_questions: totalQuestions,
      score,
      answers,
      completed_at: new Date().toISOString(),
    };
    const existing = JSON.parse(localStorage.getItem('ooru360_dev_quiz_attempts') || '[]');
    localStorage.setItem('ooru360_dev_quiz_attempts', JSON.stringify([attempt, ...existing]));
    return attempt;
  }
  return null;
}

export async function fetchQuizHistory(userId) {
  if (isFirebaseConfigured) {
    if (!userId) return [];
    const q = query(collection(db, 'quiz_attempts'), where('user_id', '==', userId));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));
  }
  if (isDevFallbackMode) {
    return JSON.parse(localStorage.getItem('ooru360_dev_quiz_attempts') || '[]');
  }
  return [];
}
