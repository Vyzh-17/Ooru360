import { addDoc, collection, doc, getDoc, getDocs, orderBy, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured, isDevFallbackMode } from './firebase';
import { DEV_OPPORTUNITIES } from '../utils/devFallbackData';

export const OPPORTUNITY_TYPES = [
  { value: 'all', label: 'All Opportunities' },
  { value: 'government_job', label: 'Government Jobs' },
  { value: 'private_job', label: 'Private Jobs' },
  { value: 'internship', label: 'Internships' },
  { value: 'apprenticeship', label: 'Apprenticeships' },
  { value: 'scholarship', label: 'Scholarships' },
  { value: 'fellowship', label: 'Fellowships' },
  { value: 'hackathon', label: 'Hackathons' },
  { value: 'training_program', label: 'Training Programs' },
  { value: 'competition', label: 'Competitions' },
  { value: 'higher_education', label: 'Higher Education' },
  { value: 'remote_opportunity', label: 'Remote Opportunities' },
];

export async function fetchOpportunities({
  type = 'all',
  sector = 'all',
  workMode = 'all',
  experienceLevel = 'all',
  location = '',
  qualification = '',
  organization = '',
  search = '',
  showExpired = false,
} = {}) {
  let rows = [];

  if (isFirebaseConfigured) {
    const q = query(
      collection(db, 'opportunities'),
      where('verification_status', 'in', ['officially_verified', 'source_checked', 'expired'])
    );
    const snap = await getDocs(q);
    rows = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.application_deadline || '9999').localeCompare(b.application_deadline || '9999'));
  } else if (isDevFallbackMode) {
    const stored = JSON.parse(localStorage.getItem('ooru360_dev_submitted_opps') || '[]');
    rows = [...stored, ...DEV_OPPORTUNITIES];
  } else {
    throw new Error('Firebase is not configured.');
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  return rows.filter((opp) => {
    const isPastDeadline = opp.application_deadline && opp.application_deadline < todayStr;
    const isExpired = opp.verification_status === 'expired' || isPastDeadline;

    if (showExpired ? !isExpired : isExpired) return false;
    if (type !== 'all' && opp.opportunity_type !== type) return false;
    if (sector !== 'all' && opp.sector !== sector) return false;
    if (workMode !== 'all' && opp.work_mode !== workMode) return false;
    if (experienceLevel !== 'all' && opp.experience_level !== experienceLevel) return false;
    if (location && !(opp.location || '').toLowerCase().includes(location.toLowerCase())) return false;
    if (qualification && !(opp.qualification || '').toLowerCase().includes(qualification.toLowerCase())) return false;
    if (organization && !(opp.organization || '').toLowerCase().includes(organization.toLowerCase())) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${opp.title} ${opp.organization} ${opp.description} ${opp.qualification}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function fetchOpportunityById(id) {
  if (isFirebaseConfigured) {
    const snap = await getDoc(doc(db, 'opportunities', id));
    if (!snap.exists()) throw new Error('Opportunity not found.');
    return { id: snap.id, ...snap.data() };
  }
  if (isDevFallbackMode) {
    const stored = JSON.parse(localStorage.getItem('ooru360_dev_submitted_opps') || '[]');
    const found = [...stored, ...DEV_OPPORTUNITIES].find((o) => o.id === id);
    if (!found) throw new Error('Opportunity not found.');
    return found;
  }
  throw new Error('Firebase is not configured.');
}

export async function submitUserOpportunity(payload, userId) {
  if (isFirebaseConfigured) {
    if (!userId) throw new Error('Please sign in to submit an opportunity.');
    const nowIso = new Date().toISOString();
    const docRef = await addDoc(collection(db, 'opportunities'), {
      ...payload,
      submitted_by: userId,
      verification_status: 'user_submitted',
      created_at: nowIso,
      updated_at: nowIso,
    });
    return { id: docRef.id, ...payload, verification_status: 'user_submitted' };
  }

  if (isDevFallbackMode) {
    const item = {
      ...payload,
      id: `opp-user-${Date.now()}`,
      verification_status: 'user_submitted',
      created_at: new Date().toISOString(),
    };
    const stored = JSON.parse(localStorage.getItem('ooru360_dev_submitted_opps') || '[]');
    localStorage.setItem('ooru360_dev_submitted_opps', JSON.stringify([item, ...stored]));
    return item;
  }

  throw new Error('Firebase is not configured.');
}
