import { addDoc, collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured, isDevFallbackMode } from './firebase';
import { DEV_EVENTS } from '../utils/devFallbackData';

export const EVENT_TYPES = [
  { value: 'all', label: 'All Events' },
  { value: 'local_festival', label: 'Local Festivals' },
  { value: 'exhibition', label: 'Exhibitions' },
  { value: 'college_event', label: 'College Events' },
  { value: 'workshop', label: 'Workshops' },
  { value: 'conference', label: 'Conferences' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'tech_meetup', label: 'Technology Meetups' },
  { value: 'public_event', label: 'Public Events' },
  { value: 'cultural_event', label: 'Cultural Events' },
  { value: 'sports_event', label: 'Sports Events' },
];

export async function fetchEvents({ eventType = 'all', location = '', dateFilter = 'upcoming' } = {}) {
  let rows = [];
  if (isFirebaseConfigured) {
    const q = query(
      collection(db, 'events'),
      where('verification_status', 'in', ['officially_verified', 'source_checked'])
    );
    const snap = await getDocs(q);
    rows = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => new Date(a.start_date) - new Date(b.start_date));
  } else if (isDevFallbackMode) {
    const stored = JSON.parse(localStorage.getItem('ooru360_dev_submitted_events') || '[]');
    rows = [...stored, ...DEV_EVENTS];
  } else {
    throw new Error('Firebase is not configured.');
  }

  const now = Date.now();
  return rows.filter((evt) => {
    if (eventType !== 'all' && evt.event_type !== eventType) return false;
    if (location && !(evt.location || '').toLowerCase().includes(location.toLowerCase())) return false;
    const startMs = new Date(evt.start_date).getTime();
    if (dateFilter === 'upcoming' && startMs < now - 86400 * 1000) return false;
    if (dateFilter === 'week' && (startMs < now - 86400 * 1000 || startMs > now + 7 * 86400 * 1000)) {
      return false;
    }
    if (dateFilter === 'month' && (startMs < now - 86400 * 1000 || startMs > now + 30 * 86400 * 1000)) {
      return false;
    }
    return true;
  });
}

export async function submitUserEvent(payload, userId) {
  if (isFirebaseConfigured) {
    if (!userId) throw new Error('Please sign in to submit an event.');
    const record = {
      ...payload,
      submitted_by: userId,
      verification_status: 'user_submitted',
      created_at: new Date().toISOString(),
    };
    const docRef = await addDoc(collection(db, 'events'), record);
    return { id: docRef.id, ...record };
  }

  if (isDevFallbackMode) {
    const item = {
      ...payload,
      id: `evt-user-${Date.now()}`,
      verification_status: 'user_submitted',
      created_at: new Date().toISOString(),
    };
    const stored = JSON.parse(localStorage.getItem('ooru360_dev_submitted_events') || '[]');
    localStorage.setItem('ooru360_dev_submitted_events', JSON.stringify([item, ...stored]));
    return item;
  }

  throw new Error('Firebase is not configured.');
}
