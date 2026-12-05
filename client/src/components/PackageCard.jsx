import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Users, MapPin, Check } from 'lucide-react';
import { FALLBACK_IMAGE, SVG_FALLBACK, formatCurrency } from '../assets/constants.js';

export const PackageCard = ({ pkg }) => {
  if (!pkg) return null;
  const destination = pkg.destinationId;
  const providerName =
    pkg.providerId?.profile?.companyName || pkg.providerId?.name || 'Verified Partner';

  const [imgSrc, setImgSrc] = useState(pkg.images?.[0] || FALLBACK_IMAGE);

  return (
    <Link
      to={`/packages/${pkg._id}`}
      className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col"
    >
      <div className="relative h-48 overflow-hidden bg-stone-200">
        <img
          src={imgSrc}
          alt={pkg.title}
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
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900/75 text-white backdrop-blur-xs">
          {pkg.packageType || 'Tour Package'}
        </span>
        {pkg.ratingAverage > 0 && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-slate-900 flex items-center gap-1 shadow-xs">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {pkg.ratingAverage.toFixed(1)}
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="inline-flex items-center gap-1 font-medium text-teal-700">
              <MapPin className="w-3.5 h-3.5" />
              {destination?.name || 'Destination'}
            </span>
            <span className="truncate max-w-[140px]">{providerName}</span>
          </div>
          <h3 className="font-semibold text-base text-slate-900 group-hover:text-teal-700 transition-colors line-clamp-2">
            {pkg.title}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
            {pkg.description}
          </p>

          {pkg.inclusions?.length > 0 && (
            <ul className="mt-3 space-y-1">
              {pkg.inclusions.slice(0, 2).map((inc, idx) => (
                <li key={idx} className="text-xs text-slate-600 flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{inc}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {pkg.durationDays}d
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              Max {pkg.capacity}
            </span>
          </div>
          <div className="text-right">
            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(pkg.price)}
            </span>
            <span className="text-xs text-slate-500"> / guest</span>
          </div>
        </div>
      </div>
    </Link>
  );
};
