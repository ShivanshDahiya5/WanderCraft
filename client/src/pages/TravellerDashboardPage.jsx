import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Map,
  CalendarCheck,
  Heart,
  Plus,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { tripService } from '../services/tripService.js';
import { bookingService } from '../services/bookingService.js';
import { authService } from '../services/authService.js';
import { DestinationCard } from '../components/DestinationCard.jsx';
import { EmptyState, LoadingSpinner, StatusBadge } from '../components/UIStates.jsx';
import { formatCurrency, formatDate } from '../assets/constants.js';

export const TravellerDashboardPage = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [savedDestinations, setSavedDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [tripRes, bookingRes, savedRes] = await Promise.all([
          tripService.getMine(),
          bookingService.getMine(),
          authService.getSavedDestinations().catch(() => ({ data: [] })),
        ]);
        setTrips(tripRes.data || []);
        setBookings(bookingRes.data || []);
        if (savedRes.data && savedRes.data.length > 0) {
          setSavedDestinations(savedRes.data);
        } else if (user?.savedDestinations && user.savedDestinations.length > 0) {
          const valid = user.savedDestinations.filter(
            (d) => d && typeof d === 'object' && d._id
          );
          setSavedDestinations(valid);
        }
      } catch {
        // Handled cleanly
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [user]);

  useEffect(() => {
    if (user?.savedDestinations) {
      const valid = user.savedDestinations.filter(
        (d) => d && typeof d === 'object' && d._id
      );
      if (valid.length > 0 || user.savedDestinations.length === 0) {
        setSavedDestinations(valid);
      }
    }
  }, [user?.savedDestinations]);

  const activeBookingsCount = bookings.filter((b) =>
    ['Pending', 'Confirmed'].includes(b.status)
  ).length;

  if (loading) {
    return <LoadingSpinner label="Loading your travel workspace..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Traveller Workspace
          </span>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/planner"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" /> Plan New Trip
          </Link>
          <Link
            to="/packages"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-slate-800 text-sm font-semibold"
          >
            Explore Packages
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Map className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Planned Trips
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{trips.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Bookings
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">
              {activeBookingsCount}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Saved Destinations
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">
              {savedDestinations.length}
            </p>
          </div>
        </div>
      </div>

      {/* Upcoming Trips & Recent Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Your Trip Itineraries
            </h2>
            <Link
              to="/trips"
              className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {trips.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="No trips planned yet"
              description="Start building a day-by-day itinerary for your next getaway."
              action={
                <Link
                  to="/planner"
                  className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold"
                >
                  Create Your First Trip
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {trips.slice(0, 4).map((trip) => (
                <Link
                  key={trip._id}
                  to={`/trips/${trip._id}`}
                  className="block p-4 rounded-2xl border border-stone-200 hover:border-teal-600 hover:bg-stone-50 transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{trip.title}</h3>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800">
                      {trip.itineraryCount || 0} activities
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {trip.destinationId?.name} · {formatDate(trip.startDate)} –{' '}
                    {formatDate(trip.endDate)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-slate-900">
              Recent Bookings
            </h2>
            <Link
              to="/trips?tab=bookings"
              className="text-xs font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
            >
              Manage bookings <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No bookings yet"
              description="Explore curated tour packages and submit your first booking request."
              action={
                <Link
                  to="/packages"
                  className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold"
                >
                  Browse Packages
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {bookings.slice(0, 4).map((b) => (
                <Link
                  key={b._id}
                  to={`/bookings/${b._id}`}
                  className="block p-4 rounded-2xl border border-stone-200 hover:border-teal-600 hover:bg-stone-50 transition-all"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm text-slate-900 truncate">
                      {b.packageId?.title || 'Package'}
                    </h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                    <span>
                      Ref: <strong className="text-slate-700">{b.bookingRef}</strong> ·{' '}
                      {formatDate(b.startDate)}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(b.totalAmount)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Saved Destinations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Saved Destinations Wishlist
          </h2>
          <Link
            to="/destinations"
            className="text-sm font-semibold text-teal-700 hover:underline"
          >
            Discover more
          </Link>
        </div>

        {savedDestinations.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any destination to save it here for future trip planning."
            action={
              <Link
                to="/destinations"
                className="px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold"
              >
                Explore Destinations
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedDestinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
