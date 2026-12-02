import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Bell,
  Menu,
  X,
  User,
  Globe,
  LogOut,
  Shield,
  LayoutDashboard,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDictionary } from '../../utils/i18n';
import { formatRelativeTime } from '../../utils/formatters';

export default function Header({ onOpenLocation }) {
  const {
    user,
    profile,
    language,
    setLanguage,
    location,
    dashboardData,
    handleMarkNotificationRead,
    signOut,
    isAdmin,
  } = useApp();

  const dict = getDictionary(language);
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  const unreadCount = (dashboardData.notifications || []).filter((n) => !n.is_read).length;

  const navLinks = [
    { to: '/', label: dict.nav.home, end: true },
    { to: '/local', label: dict.nav.local },
    { to: '/india', label: dict.nav.india },
    { to: '/world', label: dict.nav.world },
    { to: '/opportunities', label: dict.nav.opportunities },
    { to: '/current-affairs', label: dict.nav.currentAffairs },
    { to: '/events', label: dict.nav.events },
  ];

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (!searchInput.trim()) {
      navigate('/search');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
    setMobileMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-[#FAF8F5]/95 backdrop-blur-md">
      {/* Top utility masthead */}
      <div className="border-b border-zinc-200/70 bg-white/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-xs text-zinc-600 sm:px-6">
          <div className="flex items-center gap-2 truncate">
            <span className="hidden sm:inline font-medium text-zinc-500">
              {new Date().toLocaleDateString(language === 'ta' ? 'ta-IN' : 'en-IN', {
                weekday: 'long',
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            <span className="hidden sm:inline text-zinc-300">|</span>
            <button
              type="button"
              onClick={onOpenLocation}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 font-medium text-zinc-800 transition hover:bg-[#9B1B1B]/10 hover:text-[#9B1B1B]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#9B1B1B]" />
              <span className="truncate max-w-[180px] sm:max-w-none">
                {location?.city || location?.district || location?.state || location?.country || 'Select Location'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Bilingual English / Tamil Switcher */}
            <div
              className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 p-0.5"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  language === 'en' ? 'bg-[#9B1B1B] text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ta')}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                  language === 'ta' ? 'bg-[#9B1B1B] text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                தமிழ்
              </button>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative rounded-full p-1.5 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#9B1B1B] text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-zinc-200 bg-white p-3 shadow-xl">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-800">
                      Alerts & Reminders
                    </span>
                    <Link
                      to="/dashboard?tab=preferences"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-semibold text-[#9B1B1B] hover:underline"
                    >
                      Preferences
                    </Link>
                  </div>
                  <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {(dashboardData.notifications || []).length === 0 ? (
                      <p className="py-6 text-center text-xs text-zinc-500">No new alerts right now.</p>
                    ) : (
                      dashboardData.notifications.slice(0, 6).map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-xl p-2.5 text-xs transition ${
                            n.is_read ? 'bg-zinc-50 text-zinc-600' : 'bg-[#9B1B1B]/5 text-zinc-900'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={n.link || '/'}
                              onClick={() => {
                                setNotifOpen(false);
                                if (!n.is_read) handleMarkNotificationRead(n.id);
                              }}
                              className="font-semibold hover:text-[#9B1B1B]"
                            >
                              {n.title}
                            </Link>
                            {!n.is_read && (
                              <button
                                type="button"
                                title="Mark read"
                                onClick={() => handleMarkNotificationRead(n.id)}
                                className="rounded p-0.5 text-zinc-400 hover:text-emerald-700"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-zinc-600">{n.message}</p>
                          <p className="mt-1 text-[10px] text-zinc-400">{formatRelativeTime(n.created_at, language)}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Editorial Navbar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-1.5 text-zinc-700 hover:bg-zinc-200/60 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#9B1B1B] text-white shadow-xs">
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <span className="font-editorial text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                Ooru<span className="text-[#9B1B1B]">360</span>
              </span>
              <span className="hidden sm:block text-[10px] font-medium uppercase tracking-widest text-zinc-500">
                {dict.brandTagline}
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#9B1B1B]/10 text-[#9B1B1B] font-semibold'
                    : 'text-zinc-700 hover:bg-zinc-200/50 hover:text-zinc-950'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Search + Auth / Profile */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={`${dict.nav.search}...`}
              className="w-44 rounded-full border border-zinc-300 bg-white py-1.5 pl-9 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 transition focus:w-56 focus:border-[#9B1B1B] focus:outline-none"
            />
          </form>

          <Link
            to="/search"
            aria-label="Global Search"
            className="rounded-full p-2 text-zinc-700 hover:bg-zinc-200/60 md:hidden"
          >
            <Search className="h-4 w-4" />
          </Link>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white py-1 pl-1.5 pr-3 text-xs font-semibold text-zinc-800 transition hover:border-[#9B1B1B]"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#9B1B1B] text-[11px] font-bold text-white">
                    {(profile?.full_name || user.email || 'U')[0].toUpperCase()}
                  </span>
                )}
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {profile?.full_name || 'Account'}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl">
                  <Link
                    to="/dashboard"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#9B1B1B]" />
                    {dict.nav.profile}
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
                    >
                      <Shield className="h-4 w-4 text-[#9B1B1B]" />
                      {dict.nav.admin} Panel
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      signOut();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                to="/dashboard"
                title="Saved & Preferences"
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>{dict.nav.profile}</span>
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#9B1B1B] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#7F1515]"
              >
                <User className="h-3.5 w-3.5" />
                <span>{dict.nav.signIn}</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search news, jobs, exams, events..."
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 py-2 pl-9 pr-3 text-sm"
            />
          </form>
          <div className="grid grid-cols-2 gap-1.5">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-[#9B1B1B]/10 text-[#9B1B1B] font-semibold' : 'text-zinc-700 hover:bg-zinc-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-[#9B1B1B] hover:bg-zinc-100"
              >
                Admin Panel
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
