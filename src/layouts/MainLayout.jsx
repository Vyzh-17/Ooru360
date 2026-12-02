import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Info } from 'lucide-react';
import Header from '../components/layout/Header';
import MobileBottomNav from '../components/layout/MobileBottomNav';
import Footer from '../components/layout/Footer';
import LocationModal from '../components/ui/LocationModal';
import { useApp } from '../context/AppContext';

export default function MainLayout() {
  const { location, setLocation, toast, isFirebaseConfigured, isDevFallbackMode } = useApp();
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-zinc-900">
      <Header onOpenLocation={() => setLocationModalOpen(true)} />

      {!isFirebaseConfigured && (
        <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-center text-xs text-amber-950">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Info className="h-3.5 w-3.5 shrink-0 text-amber-700" />
            {isDevFallbackMode
              ? 'Development Preview Mode: Firebase credentials are not set in .env yet, so sample starter data is active. See README.md to connect your live Firestore database.'
              : 'Firebase environment variables are missing. Configure VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID.'}
          </span>
        </div>
      )}

      <main className="flex-1">
        <Outlet context={{ openLocationModal: () => setLocationModalOpen(true) }} />
      </main>

      <Footer />
      <MobileBottomNav />

      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        currentLocation={location}
        onSelectLocation={setLocation}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-16 right-4 z-50 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-lg transition lg:bottom-6 ${
            toast.tone === 'error'
              ? 'bg-rose-700'
              : toast.tone === 'breaking'
              ? 'bg-[#9B1B1B]'
              : 'bg-zinc-900'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
