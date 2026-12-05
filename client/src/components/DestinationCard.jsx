import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Calendar } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { FALLBACK_IMAGE, SVG_FALLBACK, formatCurrency } from '../assets/constants.js';

export const DestinationCard = ({ destination }) => {
  if (!destination || typeof destination !== 'object' || !destination._id) {
    return null;
  }

  const { isAuthenticated, isDestinationSaved, toggleSaveDestination } = useAuth();
  const { showToast } = useToast();
  const saved = isDestinationSaved(destination._id);

  const rawImage =
    (Array.isArray(destination.images) && destination.images[0]) ||
    (typeof destination.images === 'string' && destination.images) ||
    FALLBACK_IMAGE;

  const [imgSrc, setImgSrc] = useState(rawImage);

  useEffect(() => {
    setImgSrc(rawImage);
  }, [rawImage]);

  const handleToggleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      showToast('Sign in to save destinations to your wishlist.', 'info');
      return;
    }
    try {
      const res = await toggleSaveDestination(destination._id);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <Link
      to={`/destinations/${destination._id}`}
      className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
    >
      <div className="relative h-52 overflow-hidden bg-stone-200">
        <img
          src={imgSrc}
          alt={destination.name || 'Destination'}
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_IMAGE) {
              setImgSrc(FALLBACK_IMAGE);
            } else {
              setImgSrc(SVG_FALLBACK);
            }
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 text-slate-800 backdrop-blur-xs">
          {destination.category || 'Travel'}
        </span>
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={saved ? 'Remove from saved destinations' : 'Save destination'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-xs transition-colors ${
            saved
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-slate-600 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="flex items-center gap-1 text-xs text-stone-200 font-medium">
            <MapPin className="w-3.5 h-3.5" />
            <span>
              {destination.region ? `${destination.region}, ` : ''}
              {destination.country || 'India'}
            </span>
          </div>
          <h3 className="font-display text-xl font-bold leading-tight mt-0.5">
            {destination.name}
          </h3>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {destination.description || 'Discover handpicked itineraries and local tours.'}
        </p>

        <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-teal-700" />
            {destination.bestSeason || 'All Year'}
          </span>
          {destination.startingPrice ? (
            <span className="font-semibold text-teal-800">
              From {formatCurrency(destination.startingPrice)}
            </span>
          ) : (
            <span className="text-slate-400">Explore</span>
          )}
        </div>
      </div>
    </Link>
  );
};
