import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  CalendarDays,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Compass,
  MapPin,
} from 'lucide-react';
import { destinationService } from '../services/destinationService.js';
import { packageService } from '../services/packageService.js';
import { DestinationCard } from '../components/DestinationCard.jsx';
import { PackageCard } from '../components/PackageCard.jsx';
import { LoadingSpinner } from '../components/UIStates.jsx';
import { CATEGORIES } from '../assets/constants.js';

export const HomePage = () => {
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [destRes, pkgRes] = await Promise.all([
          destinationService.getAll({ limit: 4 }),
          packageService.getAll({ limit: 3, sort: 'rating' }),
        ]);
        setDestinations(destRes.data || []);
        setPackages(pkgRes.data || []);
      } catch {
        // Handled gracefully with empty states
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/destinations?q=${encodeURIComponent(q)}` : '/destinations');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1800&q=80"
          alt="Scenic mountain lake"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-900/40" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-200 text-xs font-semibold tracking-wide uppercase mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Plan · Customize · Book with Confidence
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              Craft journeys worth remembering.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed">
              Explore handpicked destinations, organize day-by-day trip itineraries, and book verified partner packages—all in one seamless travel workspace.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 bg-white rounded-2xl p-2 shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <div className="flex items-center gap-2.5 px-3 flex-1">
                <Search className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Where do you want to go? (e.g. Kerala, Manali, Goa, Ladakh, Kyoto)"
                  className="w-full py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors shrink-0"
              >
                Explore Destinations
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2">
              {CATEGORIES.slice(1, 6).map((cat) => (
                <Link
                  key={cat}
                  to={`/destinations?category=${encodeURIComponent(cat)}`}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Curated Destinations</h3>
              <p className="mt-1 text-sm text-slate-600">
                Browse seasonal highlights, categories, and verified local partner experiences.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Day-Wise Trip Builder</h3>
              <p className="mt-1 text-sm text-slate-600">
                Build custom itineraries by day, reorder activities, and keep traveller notes tidy.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Transparent Bookings</h3>
              <p className="mt-1 text-sm text-slate-600">
                Real-time capacity checks, clear inclusions, and instant booking reference tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Handpicked Places
            </span>
            <h2 className="font-display text-3xl font-bold text-slate-900 mt-1">
              Featured Destinations
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading featured destinations..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </section>

      {/* Top Rated Packages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Verified Partners
            </span>
            <h2 className="font-display text-3xl font-bold text-slate-900 mt-1">
              Popular Travel Packages
            </h2>
          </div>
          <Link
            to="/packages"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            Browse packages <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading packages..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <PackageCard key={pkg._id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="bg-teal-900 rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-teal-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Compass className="w-4 h-4" /> Ready for takeoff?
            </div>
            <h2 className="font-display text-3xl font-bold">
              Build your personalized trip itinerary today.
            </h2>
            <p className="mt-2 text-teal-100 text-sm sm:text-base">
              Create a free traveller account to save destinations and organize day-by-day plans, or join as a travel partner to publish your own tours.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/planner"
              className="px-6 py-3 rounded-xl bg-white text-teal-900 font-semibold text-sm hover:bg-stone-100 transition-colors"
            >
              Open Trip Planner
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-teal-800 border border-teal-600 text-white font-semibold text-sm hover:bg-teal-700 transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
