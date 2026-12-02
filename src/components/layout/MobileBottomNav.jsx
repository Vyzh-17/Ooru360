import { NavLink } from 'react-router-dom';
import { Home, MapPin, Briefcase, BookOpen, Calendar } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDictionary } from '../../utils/i18n';

export default function MobileBottomNav() {
  const { language } = useApp();
  const dict = getDictionary(language);

  const items = [
    { to: '/', label: dict.nav.home, icon: Home, end: true },
    { to: '/local', label: dict.nav.local, icon: MapPin },
    { to: '/opportunities', label: dict.nav.opportunities, icon: Briefcase },
    { to: '/current-affairs', label: dict.nav.currentAffairs, icon: BookOpen },
    { to: '/events', label: dict.nav.events, icon: Calendar },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition ${
                  isActive ? 'text-[#9B1B1B] font-semibold' : 'text-zinc-500 hover:text-zinc-900'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
