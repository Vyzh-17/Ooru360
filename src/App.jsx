import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import NewsBrowsePage from './pages/NewsBrowsePage';
import ArticlePage from './pages/ArticlePage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import OpportunityDetailPage from './pages/OpportunityDetailPage';
import CurrentAffairsPage from './pages/CurrentAffairsPage';
import EventsPage from './pages/EventsPage';
import SearchPage from './pages/SearchPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-[#9B1B1B]">404</p>
      <h1 className="mt-2 font-editorial text-3xl font-bold text-zinc-950">Page not found</h1>
      <p className="mt-2 text-sm text-zinc-600">
        The story or page you are looking for may have moved or is unavailable.
      </p>
      <Link
        to="/"
        className="mt-5 inline-block rounded-xl bg-[#9B1B1B] px-5 py-2.5 text-xs font-semibold text-white"
      >
        Return to Ooru360 Home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/local" element={<NewsBrowsePage scope="local" />} />
            <Route path="/india" element={<NewsBrowsePage scope="india" />} />
            <Route path="/world" element={<NewsBrowsePage scope="world" />} />
            <Route path="/news" element={<NewsBrowsePage scope="all" />} />
            <Route path="/news/:id" element={<ArticlePage />} />
            <Route path="/opportunities" element={<OpportunitiesPage />} />
            <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
            <Route path="/current-affairs" element={<CurrentAffairsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
