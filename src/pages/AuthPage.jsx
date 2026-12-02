import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Mail, Lock, User, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../services/firebase';
import { useApp } from '../context/AppContext';
import { setPageTitle } from '../utils/formatters';
import { LOCATION_DIRECTORY } from '../utils/locationHelpers';

export default function AuthPage() {
  const { language: appLanguage, location: appLocation, showToast } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState(appLanguage || 'en');
  const [selectedCity, setSelectedCity] = useState(appLocation?.city || 'Madurai');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  setPageTitle(mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!isFirebaseConfigured) {
      setError(
        'Firebase Auth is not configured yet. Add VITE_FIREBASE_* keys to your .env file to enable live sign-in and registration.'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
        showToast('Welcome back to Ooru360!');
        navigate('/dashboard');
      } else if (mode === 'register') {
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters long.');
        }
        const locObj =
          LOCATION_DIRECTORY.find((l) => l.city === selectedCity) || {
            country: 'India',
            state: 'Tamil Nadu',
            district: selectedCity,
            city: selectedCity,
          };

        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: fullName.trim() });

        const nowIso = new Date().toISOString();
        await setDoc(doc(db, 'profiles', cred.user.uid), {
          id: cred.user.uid,
          full_name: fullName.trim(),
          preferred_language: preferredLanguage,
          country: locObj.country,
          state: locObj.state,
          district: locObj.district,
          city: locObj.city,
          role: 'citizen',
          created_at: nowIso,
          updated_at: nowIso,
        });

        await setDoc(doc(db, 'user_preferences', cred.user.uid), {
          user_id: cred.user.uid,
          preferred_categories: ['local', 'state', 'national', 'international'],
          preferred_exam_types: [],
          notification_preferences: {
            breaking_news: true,
            local_updates: true,
            opportunity_deadlines: true,
            new_recruitment: true,
            upcoming_events: false,
            current_affairs: false,
            email_digest: true,
          },
          created_at: nowIso,
          updated_at: nowIso,
        });

        await sendEmailVerification(cred.user).catch(() => {});
        showToast('Account created! Verification email sent.');
        navigate('/dashboard');
      } else {
        await sendPasswordResetEmail(auth, email);
        setSuccessMsg('Password reset link sent! Check your email inbox.');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#9B1B1B] text-white">
            <Globe className="h-6 w-6" />
          </div>
          <h1 className="mt-3 font-editorial text-2xl font-bold text-zinc-950">
            {mode === 'login'
              ? 'Sign in to Ooru360'
              : mode === 'register'
              ? 'Create your Ooru360 account'
              : 'Reset your password'}
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Save news, track job applications, customize your city, and save quiz progress.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-xl bg-zinc-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setSuccessMsg('');
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'login' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
              setSuccessMsg('');
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'register' ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-600'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700">Full Name</label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-zinc-300 py-2.5 pl-9 pr-3 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-700">Email Address</label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-zinc-300 py-2.5 pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700">Password</label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-zinc-300 py-2.5 pl-9 pr-3 text-sm"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Preferred Language</label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="en">English</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700">Primary City</label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
                >
                  {LOCATION_DIRECTORY.filter((l) => l.city).map((l) => (
                    <option key={`${l.country}-${l.city}`} value={l.city}>
                      {l.city}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#9B1B1B] py-2.5 text-sm font-semibold text-white transition hover:bg-[#7F1515] disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create Account'
              : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-zinc-500">
          {mode !== 'reset' ? (
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setError('');
                setSuccessMsg('');
              }}
              className="font-semibold text-[#9B1B1B] hover:underline"
            >
              Forgot your password?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="font-semibold text-[#9B1B1B] hover:underline"
            >
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
