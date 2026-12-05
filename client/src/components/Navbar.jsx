import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  Menu,
  X,
  User,
  LogOut,
  Map,
  Briefcase,
  ShieldCheck,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showToast('You have been logged out.', 'info');
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? 'text-teal-700 font-semibold'
        : 'text-slate-600 hover:text-slate-900'
    }`;

  const getDashboardPath = () => {
    if (!user) return '/dashboard';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'provider') return '/provider';
    return '/dashboard';
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-slate-900 group"
          onClick={() => setMobileOpen(false)}
        >
          <span className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm group-hover:bg-teal-800 transition-colors">
            <Compass className="w-5 h-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            WanderCraft
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/destinations" className={navLinkClass}>
            Destinations
          </NavLink>
          <NavLink to="/packages" className={navLinkClass}>
            Packages
          </NavLink>
          {isAuthenticated && user?.role === 'traveller' && (
            <>
              <NavLink to="/trips" className={navLinkClass}>
                My Trips & Bookings
              </NavLink>
              <NavLink to="/planner" className={navLinkClass}>
                Trip Planner
              </NavLink>
            </>
          )}
          {isAuthenticated && user?.role === 'provider' && (
            <NavLink to="/provider" className={navLinkClass}>
              Partner Portal
            </NavLink>
          )}
          {isAuthenticated && user?.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin Console
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-stone-100 transition-colors"
              >
                {user.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4 text-teal-700" />
                ) : user.role === 'provider' ? (
                  <Briefcase className="w-4 h-4 text-teal-700" />
                ) : (
                  <LayoutDashboard className="w-4 h-4 text-teal-700" />
                )}
                <span>Dashboard</span>
              </Link>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-sm font-medium text-slate-800 transition-colors"
              >
                <User className="w-4 h-4 text-teal-700" />
                <span className="max-w-[120px] truncate">{user.name}</span>
                <span className="text-[11px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white text-teal-800 font-semibold border border-stone-200">
                  {user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm transition-colors"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-stone-100"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col gap-2">
            <Link
              to="/destinations"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-stone-100"
            >
              Destinations
            </Link>
            <Link
              to="/packages"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-stone-100"
            >
              Packages
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-stone-100 flex items-center gap-2"
                >
                  <Map className="w-4 h-4 text-teal-700" />
                  Dashboard
                </Link>
                {user.role === 'traveller' && (
                  <>
                    <Link
                      to="/trips"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-stone-100"
                    >
                      My Trips & Bookings
                    </Link>
                    <Link
                      to="/planner"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-stone-100"
                    >
                      Trip Planner
                    </Link>
                  </>
                )}
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-stone-100"
                >
                  Profile & Settings
                </Link>
              </>
            )}
          </div>
          <div className="pt-2 border-t border-stone-200 flex items-center gap-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-700 font-semibold text-sm"
              >
                Sign Out ({user.name})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl border border-stone-300 text-sm font-semibold text-slate-700"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
