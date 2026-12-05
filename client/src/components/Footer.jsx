import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 text-white mb-3">
            <span className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </span>
            <span className="font-display text-xl font-bold">WanderCraft</span>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            Discover remarkable destinations, craft day-by-day travel itineraries, and book verified partner packages with transparent pricing and instant booking references.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Explore
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/destinations" className="hover:text-white transition-colors">
                Destinations
              </Link>
            </li>
            <li>
              <Link to="/packages" className="hover:text-white transition-colors">
                Tour Packages
              </Link>
            </li>
            <li>
              <Link to="/planner" className="hover:text-white transition-colors">
                Trip Planner
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Platform
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/register" className="hover:text-white transition-colors">
                Become a Travel Partner
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white transition-colors">
                Account Sign In
              </Link>
            </li>
            <li>
              <span className="text-slate-500">
                Payments are simulated for demo
              </span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} WanderCraft Travel Planning & Booking Platform.
      </div>
    </footer>
  );
};
