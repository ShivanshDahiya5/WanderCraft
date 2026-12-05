import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Map,
  CalendarCheck,
  Plus,
  Trash2,
  Star,
  X,
  ExternalLink,
} from 'lucide-react';
import { tripService } from '../services/tripService.js';
import { bookingService } from '../services/bookingService.js';
import { reviewService } from '../services/reviewService.js';
import { useToast } from '../hooks/useToast.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EmptyState, LoadingSpinner, StatusBadge } from '../components/UIStates.jsx';
import { formatCurrency, formatDate } from '../assets/constants.js';

export const MyTripsBookingsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'bookings' ? 'bookings' : 'trips';
  const [activeTab, setActiveTab] = useState(initialTab);

  const { showToast } = useToast();
  const [trips, setTrips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [tripToDelete, setTripToDelete] = useState(null);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Review Modal
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        const [tRes, bRes] = await Promise.all([
          tripService.getMine(),
          bookingService.getMine(),
        ]);
        setTrips(tRes.data || []);
        setBookings(bRes.data || []);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, [showToast]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'bookings' ? { tab: 'bookings' } : {}, { replace: true });
  };

  const handleDeleteTrip = async () => {
    if (!tripToDelete) return;
    setActionLoading(true);
    try {
      await tripService.remove(tripToDelete._id);
      setTrips((prev) => prev.filter((t) => t._id !== tripToDelete._id));
      showToast('Trip deleted.', 'info');
      setTripToDelete(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!bookingToCancel) return;
    setActionLoading(true);
    try {
      const res = await bookingService.cancel(bookingToCancel._id);
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingToCancel._id
            ? { ...b, status: res.data.status, paymentStatus: res.data.paymentStatus }
            : b
        )
      );
      showToast(res.message, 'success');
      setBookingToCancel(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget?.packageId?._id) return;
    setSubmittingReview(true);
    try {
      await reviewService.create({
        packageId: reviewTarget.packageId._id,
        rating: Number(reviewForm.rating),
        title: reviewForm.title,
        comment: reviewForm.comment,
      });
      setBookings((prev) =>
        prev.map((b) =>
          b.packageId?._id === reviewTarget.packageId._id
            ? { ...b, hasReviewed: true }
            : b
        )
      );
      showToast('Review submitted! Thank you for sharing your experience.', 'success');
      setReviewTarget(null);
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your trips and bookings..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            My Trips & Bookings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Organize custom itineraries and track your partner booking requests.
          </p>
        </div>
        <Link
          to="/planner"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" /> Plan New Trip
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-stone-200 pb-3">
        <button
          type="button"
          onClick={() => switchTab('trips')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === 'trips'
              ? 'bg-teal-700 text-white'
              : 'bg-white text-slate-600 border border-stone-200 hover:bg-stone-50'
          }`}
        >
          <Map className="w-4 h-4" /> Planned Trips ({trips.length})
        </button>
        <button
          type="button"
          onClick={() => switchTab('bookings')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            activeTab === 'bookings'
              ? 'bg-teal-700 text-white'
              : 'bg-white text-slate-600 border border-stone-200 hover:bg-stone-50'
          }`}
        >
          <CalendarCheck className="w-4 h-4" /> Package Bookings ({bookings.length})
        </button>
      </div>

      {activeTab === 'trips' ? (
        trips.length === 0 ? (
          <EmptyState
            icon={Map}
            title="You haven't created any trips yet"
            description="Create a trip to organize your day-by-day activities, notes, and companions."
            action={
              <Link
                to="/planner"
                className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
              >
                Create Trip
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <div
                key={trip._id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-teal-700 font-semibold">
                    <span>{trip.destinationId?.name || 'Destination'}</span>
                    <span className="px-2 py-0.5 rounded-full bg-stone-100 text-slate-700">
                      {trip.itineraryCount || 0} items
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                    {trip.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {formatDate(trip.startDate)} – {formatDate(trip.endDate)} ·{' '}
                    {trip.travellers?.count || 1} traveller(s)
                  </p>
                  {trip.notes && (
                    <p className="text-sm text-slate-600 mt-3 line-clamp-2">
                      {trip.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
                  <Link
                    to={`/trips/${trip._id}`}
                    className="flex-1 text-center py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
                  >
                    Open Itinerary
                  </Link>
                  <button
                    type="button"
                    onClick={() => setTripToDelete(trip)}
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                    title="Delete trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No package bookings yet"
          description="Browse tour packages, hotel stays, and outdoor activities to book your next adventure."
          action={
            <Link
              to="/packages"
              className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
            >
              Browse Packages
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const canCancel = ['Pending', 'Confirmed'].includes(b.status);
            const canReview = b.status === 'Completed' && !b.hasReviewed;

            return (
              <div
                key={b._id}
                className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-mono font-bold text-slate-500">
                      {b.bookingRef}
                    </span>
                    <StatusBadge status={b.status} />
                    <StatusBadge status={b.paymentStatus} />
                  </div>
                  <h3 className="font-semibold text-lg text-slate-900">
                    {b.packageId?.title || 'Package Unavailable'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {b.packageId?.destinationId?.name} · {formatDate(b.startDate)} –{' '}
                    {formatDate(b.endDate)} · {b.travellers?.count || 1} guest(s) · Total:{' '}
                    <strong className="text-slate-900">
                      {formatCurrency(b.totalAmount)}
                    </strong>
                  </p>
                  {b.providerNote && (
                    <p className="text-xs text-teal-800 bg-teal-50 px-3 py-1.5 rounded-lg inline-block mt-1">
                      Partner note: {b.providerNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    to={`/bookings/${b._id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 hover:bg-stone-50 text-xs font-semibold text-slate-700"
                  >
                    Details <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setBookingToCancel(b)}
                      className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                    >
                      Cancel Booking
                    </button>
                  )}
                  {canReview && (
                    <button
                      type="button"
                      onClick={() => setReviewTarget(b)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" /> Leave Review
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(tripToDelete)}
        title="Delete Trip"
        message={`Delete "${tripToDelete?.title}" and all of its day-wise itinerary items? This cannot be undone.`}
        confirmLabel="Delete Trip"
        loading={actionLoading}
        onConfirm={handleDeleteTrip}
        onCancel={() => setTripToDelete(null)}
      />

      <ConfirmModal
        isOpen={Boolean(bookingToCancel)}
        title="Cancel Booking"
        message={`Cancel booking ${bookingToCancel?.bookingRef} for "${bookingToCancel?.packageId?.title}"? Your simulated payment will be marked as Refunded.`}
        confirmLabel="Cancel Booking"
        loading={actionLoading}
        onConfirm={handleCancelBooking}
        onCancel={() => setBookingToCancel(null)}
      />

      {/* Review Modal */}
      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-slate-900">
                Review Your Trip
              </h3>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Package: <strong>{reviewTarget.packageId?.title}</strong>
            </p>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewForm((f) => ({ ...f, rating: num }))}
                      className="p-1"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          num <= reviewForm.rating
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Review Title
                </label>
                <input
                  type="text"
                  value={reviewForm.title}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="Highlight of the trip..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Your Review
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={5}
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, comment: e.target.value }))
                  }
                  placeholder="Share details about the guide, accommodations, and overall experience..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
