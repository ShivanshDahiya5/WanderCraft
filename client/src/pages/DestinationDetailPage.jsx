import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Heart,
  Sparkles,
  PlusCircle,
  ArrowLeft,
  Package as PackageIcon,
} from 'lucide-react';
import { destinationService } from '../services/destinationService.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { PackageCard } from '../components/PackageCard.jsx';
import { EmptyState, LoadingSpinner } from '../components/UIStates.jsx';
import { FALLBACK_IMAGE } from '../assets/constants.js';

export const DestinationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isDestinationSaved, toggleSaveDestination } = useAuth();
  const { showToast } = useToast();

  const [destination, setDestination] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDestination = async () => {
      setLoading(true);
      try {
        const res = await destinationService.getById(id);
        setDestination(res.data);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadDestination();
  }, [id, showToast]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      showToast('Please sign in to save destinations.', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = await toggleSaveDestination(destination._id);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading destination details..." />;
  }

  if (!destination) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Destination not found"
          description="This destination may have been removed."
          action={
            <Link
              to="/destinations"
              className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
            >
              Back to Destinations
            </Link>
          }
        />
      </div>
    );
  }

  const saved = isDestinationSaved(destination._id);
  const images = destination.images?.length ? destination.images : [FALLBACK_IMAGE];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/destinations"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Destinations
      </Link>

      {/* Gallery + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="h-80 sm:h-[420px] rounded-3xl overflow-hidden bg-stone-200 shadow-sm">
            <img
              src={images[activeImage] || FALLBACK_IMAGE}
              alt={destination.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-28 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    activeImage === idx
                      ? 'border-teal-700 ring-2 ring-teal-200'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${destination.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 border border-teal-200">
              {destination.category}
            </span>
            <button
              type="button"
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                saved
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-stone-50 text-slate-700 border-stone-200 hover:bg-stone-100'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
              {saved ? 'Saved' : 'Save Destination'}
            </button>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
              <MapPin className="w-4 h-4 text-teal-700" />
              <span>
                {destination.region ? `${destination.region}, ` : ''}
                {destination.country}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
              {destination.name}
            </h1>
          </div>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {destination.description}
          </p>

          <div className="flex items-center gap-2 text-sm text-slate-700 bg-stone-50 px-4 py-3 rounded-xl border border-stone-200">
            <Calendar className="w-4 h-4 text-teal-700 shrink-0" />
            <span>
              <strong>Best Season:</strong> {destination.bestSeason}
            </span>
          </div>

          {destination.highlights?.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Top Highlights
              </h3>
              <ul className="space-y-2">
                {destination.highlights.map((h, i) => (
                  <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-2 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Link
              to={`/planner?destinationId=${destination._id}`}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <PlusCircle className="w-4 h-4" /> Plan a Trip Here
            </Link>
            <Link
              to={`/packages?destinationId=${destination._id}`}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-stone-300 hover:bg-stone-50 text-slate-800 text-sm font-semibold transition-colors"
            >
              Browse Packages
            </Link>
          </div>
        </div>
      </div>

      {/* Packages in this Destination */}
      <section className="mt-14">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Available Packages in {destination.name}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Book verified tours, stays, and experiences offered by our partners.
            </p>
          </div>
        </div>

        {destination.packages?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {destination.packages.map((pkg) => (
              <PackageCard
                key={pkg._id}
                pkg={{ ...pkg, destinationId: destination }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={PackageIcon}
            title="No active packages for this destination yet"
            description="You can still create a custom day-wise trip itinerary for this destination using the Trip Planner."
            action={
              <Link
                to={`/planner?destinationId=${destination._id}`}
                className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
              >
                Plan Custom Trip
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
};
