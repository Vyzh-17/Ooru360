import { Link } from 'react-router-dom';
import { Globe } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getDictionary } from '../../utils/i18n';

export default function Footer() {
  const { language } = useApp();
  const dict = getDictionary(language);

  return (
    <footer className="border-t border-zinc-200 bg-white pb-20 lg:pb-10">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#9B1B1B] text-white">
                <Globe className="h-4 w-4" />
              </span>
              <span className="font-editorial text-xl font-bold text-zinc-950">
                Ooru<span className="text-[#9B1B1B]">360</span>
              </span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600">{dict.philosophy}</p>
            <p className="mt-2 text-xs text-zinc-500">
              Verified public journalism links, local civic updates, career opportunities, and exam readiness — built for citizens first.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900">Coverage</h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li><Link to="/local" className="hover:text-[#9B1B1B]">Local & Nearby News</Link></li>
              <li><Link to="/india" className="hover:text-[#9B1B1B]">India & State News</Link></li>
              <li><Link to="/world" className="hover:text-[#9B1B1B]">World & Geopolitics</Link></li>
              <li><Link to="/news" className="hover:text-[#9B1B1B]">All Categories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900">Discover</h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-600">
              <li><Link to="/opportunities" className="hover:text-[#9B1B1B]">Jobs & Scholarships</Link></li>
              <li><Link to="/current-affairs" className="hover:text-[#9B1B1B]">Current Affairs & Quiz</Link></li>
              <li><Link to="/events" className="hover:text-[#9B1B1B]">Events & Workshops</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#9B1B1B]">My Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-zinc-100 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Ooru360. Source attribution preserved for all external publishers.</p>
          <p>English & தமிழ் • Built with React, Vite & Firebase</p>
        </div>
      </div>
    </footer>
  );
}
