import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  Users,
  Building2,
  Calendar,
} from 'lucide-react';
import { packageService } from '../services/packageService.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { EmptyState, LoadingSpinner } from '../components/UIStates.jsx';
import { FALLBACK_IMAGE, formatCurrency, formatDate, getDayCount } from '../assets/constants.js';

export const PackageDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  // Quick booking calculator state
  const todayISO = new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0];
  const [startDate, setStartDate] = useState(todayISO);
  const [endDate, setEndDate] = useState('');
  const [endDateManuallySet, setEndDateManuallySet] = useState(false);
  const [travellersCount, setTravellersCount] = useState(2);

  useEffect(() => {
    const loadPackage = async () => {
      setLoading(true);
      try {
        const res = await packageService.getById(id);
        setPkg(res.data);
        setEndDate((current) => current || computeEndDate(todayISO, res.data.durationDays));
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadPackage();
  }, [id, showToast]);

  const computeEndDate = (startStr, durationDays) => {
    const d = new Date(startStr);
    d.setDate(d.getDate() + Math.max(0, (durationDays || 1) - 1));
    return d.toISOString().split('T')[0];
  };

  const handleStartDateChange = (value) => {
    setStartDate(value);
    if (!endDateManuallySet && pkg) {
      setEndDate(computeEndDate(value, pkg.durationDays));
    } else if (endDate && endDate < value) {
      setEndDate(value);
    }
  };

  const handleProceedToBooking = () => {
    if (!isAuthenticated) {
      showToast('Please sign in to book this package.', 'info');
      navigate('/login', { state: { from: `/packages/${id}` } });
      return;
    }
    if (!endDate || endDate < startDate) {
      showToast('End date must be on or after the start date.', 'warning');
      return;
    }
    navigate(
      `/checkout/${pkg._id}?startDate=${startDate}&endDate=${endDate}&travellers=${travellersCount}`
    );
  };

  if (loading) {
    return <LoadingSpinner label="Loading package details..." />;
  }

  if (!pkg) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Package not found"
          description="This package may be inactive or no longer available."
          action={
            <Link
              to="/packages"
              className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
            >
              Browse All Packages
            </Link>
          }
        />
      </div>
    );
  }

  const images = pkg.images?.length ? pkg.images : [FALLBACK_IMAGE];
  const providerName =
    pkg.providerId?.profile?.companyName || pkg.providerId?.name || 'Travel Partner';
  const totalEstimate = pkg.price * travellersCount;
  const selectedDuration = getDayCount(startDate, endDate);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        to="/packages"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Packages
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-8">
          <div className="space-y-3">
            <div className="h-80 sm:h-[420px] rounded-3xl overflow-hidden bg-stone-200">
              <img
                src={images[activeImage] || FALLBACK_IMAGE}
                alt={pkg.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`h-20 w-28 rounded-xl overflow-hidden border-2 ${
                      activeImage === i ? 'border-teal-700' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                {pkg.packageType}
              </span>
              {pkg.destinationId && (
                <Link
                  to={`/destinations/${pkg.destinationId._id}`}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700"
                >
                  <MapPin className="w-3.5 h-3.5 text-teal-700" />
                  {pkg.destinationId.name}, {pkg.destinationId.country}
                </Link>
              )}
              <span className="inline-flex items-center gap-1 text-slate-600">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                {providerName}
              </span>
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                {pkg.title}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-5 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-teal-700" />
                  {pkg.durationDays} Day{pkg.durationDays > 1 ? 's' : ''}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-teal-700" />
                  Up to {pkg.capacity} travellers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  {pkg.ratingAverage > 0
                    ? `${pkg.ratingAverage.toFixed(1)} (${pkg.reviewCount} review${
                        pkg.reviewCount === 1 ? '' : 's'
                      })`
                    : 'New package'}
                </span>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Overview</h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                {pkg.description}
              </p>
            </div>

            {pkg.inclusions?.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-slate-900 mb-3">
                  What&apos;s Included
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {pkg.inclusions.map((inc, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-stone-50 border border-stone-200 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Reviews Section */}
          <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-slate-900 mb-4">
              Traveller Reviews ({pkg.reviews?.length || 0})
            </h2>
            {pkg.reviews?.length > 0 ? (
              <div className="space-y-4">
                {pkg.reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-4 rounded-2xl bg-stone-50 border border-stone-200"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-slate-900">
                          {rev.userId?.name || 'Verified Traveller'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDate(rev.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= rev.rating
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-stone-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {rev.title && (
                      <h4 className="mt-2 font-semibold text-sm text-slate-800">
                        {rev.title}
                      </h4>
                    )}
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No reviews yet. Travellers can leave a review after completing a booking.
              </p>
            )}
          </div>
        </div>

        {/* Sticky Booking Card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-3xl border border-stone-200 p-6 shadow-md space-y-5">
          <div className="flex items-baseline justify-between border-b border-stone-100 pb-4">
            <div>
              <span className="text-3xl font-bold text-slate-900">
                {formatCurrency(pkg.price)}
              </span>
              <span className="text-sm text-slate-500"> / person</span>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {pkg.status === 'active' ? 'Available' : 'Unavailable'}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Start Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={startDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                End Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  min={startDate}
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setEndDateManuallySet(true);
                  }}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {selectedDuration} day{selectedDuration === 1 ? '' : 's'} selected
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Travellers (Max {pkg.capacity})
              </label>
              <input
                type="number"
                min={1}
                max={pkg.capacity}
                value={travellersCount}
                onChange={(e) =>
                  setTravellersCount(
                    Math.max(1, Math.min(pkg.capacity, Number(e.target.value) || 1))
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="bg-stone-50 rounded-2xl p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>
                {formatCurrency(pkg.price)} × {travellersCount} guest
                {travellersCount > 1 ? 's' : ''}
              </span>
              <span>{formatCurrency(totalEstimate)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-stone-200">
              <span>Estimated Total</span>
              <span className="text-teal-800">{formatCurrency(totalEstimate)}</span>
            </div>
          </div>

          {user?.role === 'provider' ? (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
              Signed in as a Partner. Switch to a Traveller account to book packages.
            </p>
          ) : (
            <button
              type="button"
              onClick={handleProceedToBooking}
              disabled={pkg.status !== 'active' || !endDate || endDate < startDate}
              className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-50"
            >
              Continue to Booking & Payment
            </button>
          )}
          <p className="text-[11px] text-center text-slate-400">
            Simulated checkout step included — no real card is charged.
          </p>
        </aside>
      </div>
    </div>
  );
};
