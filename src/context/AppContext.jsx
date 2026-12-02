import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { collection, doc, getDoc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, isDevFallbackMode } from '../services/firebase';
import {
  fetchUserDashboardData,
  toggleSavedArticle,
  toggleSavedOpportunity,
  toggleSavedCurrentAffairs,
  updateUserProfile,
  markNotificationRead,
} from '../services/userService';

const AppContext = createContext(null);

const DEFAULT_LOCATION = {
  country: 'India',
  state: 'Tamil Nadu',
  district: 'Madurai',
  city: 'Madurai',
};

function loadStoredJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [language, setLanguageState] = useState(() => localStorage.getItem('ooru360_lang') || 'en');
  const [location, setLocationState] = useState(() => loadStoredJson('ooru360_location', DEFAULT_LOCATION));

  const [dashboardData, setDashboardData] = useState({
    savedArticles: [],
    savedOpportunities: [],
    applications: [],
    savedCurrentAffairs: [],
    preferences: null,
    quizAttempts: [],
    notifications: [],
  });

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  }, []);

  const refreshDashboard = useCallback(async (uid) => {
    try {
      const data = await fetchUserDashboardData(uid);
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard state:', err);
    }
  }, []);

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser || !isFirebaseConfigured) {
      setProfile(null);
      return;
    }
    const snap = await getDoc(doc(db, 'profiles', authUser.uid));
    if (snap.exists()) {
      const data = { id: snap.id, ...snap.data() };
      setProfile(data);
      if (data.preferred_language) {
        setLanguageState(data.preferred_language);
        localStorage.setItem('ooru360_lang', data.preferred_language);
      }
      if (data.city || data.state || data.country) {
        const nextLoc = {
          country: data.country || 'India',
          state: data.state || '',
          district: data.district || '',
          city: data.city || '',
        };
        setLocationState(nextLoc);
        localStorage.setItem('ooru360_location', JSON.stringify(nextLoc));
      }
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      if (isDevFallbackMode) {
        refreshDashboard(null);
      }
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      const normalized = nextUser ? { id: nextUser.uid, ...nextUser } : null;
      setUser(normalized);
      if (normalized) {
        await Promise.all([loadProfile(normalized), refreshDashboard(normalized.id)]);
      } else {
        setProfile(null);
        await refreshDashboard(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [loadProfile, refreshDashboard]);

  // Real-time Firestore listener for breaking news alerts
  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    let initialLoad = true;
    const q = query(
      collection(db, 'news_articles'),
      where('is_breaking', '==', true),
      limit(5)
    );
    const unsub = onSnapshot(q, (snapshot) => {
      if (initialLoad) {
        initialLoad = false;
        return;
      }
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          showToast(`Breaking: ${change.doc.data().title}`, 'breaking');
        }
      });
    });
    return () => unsub();
  }, [showToast]);

  const setLanguage = async (nextLang) => {
    setLanguageState(nextLang);
    localStorage.setItem('ooru360_lang', nextLang);
    if (user && isFirebaseConfigured) {
      try {
        const updated = await updateUserProfile(user.id, { preferred_language: nextLang });
        setProfile(updated);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const setLocation = async (nextLoc) => {
    setLocationState(nextLoc);
    localStorage.setItem('ooru360_location', JSON.stringify(nextLoc));
    showToast(`Location updated to ${nextLoc.city || nextLoc.state || nextLoc.country}`);
    if (user && isFirebaseConfigured) {
      try {
        const updated = await updateUserProfile(user.id, {
          country: nextLoc.country,
          state: nextLoc.state,
          district: nextLoc.district,
          city: nextLoc.city,
        });
        setProfile(updated);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleBookmarkArticle = async (articleOrId) => {
    const articleId = typeof articleOrId === 'object' ? articleOrId.id : articleOrId;
    const isSaved = dashboardData.savedArticles.some((a) => a.id === articleId);
    try {
      const nextState = await toggleSavedArticle(articleOrId, user?.id, isSaved);
      await refreshDashboard(user?.id);
      showToast(nextState ? 'Article saved to your dashboard' : 'Removed from saved articles');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBookmarkOpportunity = async (oppId) => {
    const isSaved = dashboardData.savedOpportunities.some((o) => o.id === oppId);
    try {
      const nextState = await toggleSavedOpportunity(oppId, user?.id, isSaved);
      await refreshDashboard(user?.id);
      showToast(nextState ? 'Opportunity saved' : 'Removed from saved opportunities');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBookmarkCurrentAffairs = async (caId) => {
    const isSaved = dashboardData.savedCurrentAffairs.some((c) => c.id === caId);
    try {
      const nextState = await toggleSavedCurrentAffairs(caId, user?.id, isSaved);
      await refreshDashboard(user?.id);
      showToast(nextState ? 'Topic bookmarked for revision' : 'Removed from revision bookmarks');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMarkNotificationRead = async (notifId) => {
    await markNotificationRead(notifId);
    await refreshDashboard(user?.id);
  };

  const signOut = async () => {
    if (isFirebaseConfigured) {
      await firebaseSignOut(auth);
    }
    setUser(null);
    setProfile(null);
    showToast('Signed out');
  };

  const value = {
    user,
    profile,
    authLoading,
    language,
    setLanguage,
    location,
    setLocation,
    dashboardData,
    refreshDashboard: () => refreshDashboard(user?.id),
    refreshProfile: () => loadProfile(user),
    handleBookmarkArticle,
    handleBookmarkOpportunity,
    handleBookmarkCurrentAffairs,
    handleMarkNotificationRead,
    signOut,
    toast,
    showToast,
    isAdmin: profile?.role === 'admin' || profile?.role === 'moderator',
    isFirebaseConfigured,
    isDevFallbackMode,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
