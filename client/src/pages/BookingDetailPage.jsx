import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  Receipt,
  Users,
} from 'lucide-react';
import { bookingService } from '../services/bookingService.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EmptyState, LoadingSpinner, StatusBadge } from '../components/UIStates.jsx';
import { formatCurrency, formatDate } from '../assets/constants.js';

export const BookingDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const loadBooking = async () => {
      setLoading(true);
      try {
        const res = await bookingService.getById(id);
        setBooking(res.data);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadBooking();
  }, [id, showToast]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = await bookingService.cancel(booking._id);
      setBooking((prev) => ({
        ...prev,
        status: res.data.status,
        paymentStatus: res.data.paymentStatus,
      }));
      showToast(res.message, 'success');
      setCancelOpen(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading booking receipt..." />;
  }

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="Booking not found"
          action={
            <Link
              to="/trips?tab=bookings"
              className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
            >
              Back to Bookings
            </Link>
          }
        />
      </div>
    );
  }

  const isOwner = booking.userId?._id === user?._id;
  const canCancel =
    isOwner && ['Pending', 'Confirmed'].includes(booking.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <Link
        to={
          user?.role === 'provider'
            ? '/provider'
            : user?.role === 'admin'
            ? '/admin'
            : '/trips?tab=bookings'
        }
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-100">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" /> Booking Reference
            </div>
            <h1 className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              {booking.bookingRef}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Submitted on {formatDate(booking.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={booking.status} />
            <StatusBadge status={booking.paymentStatus} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Package & Schedule
            </h2>
            <p className="font-semibold text-lg text-slate-900">
              {booking.packageId?.title}
            </p>
            <p className="text-sm text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-teal-700" />
              {booking.packageId?.destinationId?.name},{' '}
              {booking.packageId?.destinationId?.country}
            </p>
            <p className="text-sm text-slate-600 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-teal-700" />
              {formatDate(booking.startDate)} – {formatDate(booking.endDate)}
            </p>
            <p className="text-sm text-slate-600 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-teal-700" />
              {booking.travellers?.count || 1} guest(s)
            </p>
          </div>

          <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-2.5 text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-teal-700" /> Simulated Payment Receipt
            </h2>
            <div className="flex justify-between">
              <span className="text-slate-600">Method</span>
              <span className="font-medium text-slate-900">
                {booking.paymentMeta?.methodLabel || 'Simulated Checkout'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Transaction ID</span>
              <span className="font-mono text-xs font-semibold text-slate-800">
                {booking.paymentMeta?.simulatedTxnId || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-stone-200 font-bold text-base">
              <span>Total</span>
              <span className="text-teal-800">
                {formatCurrency(booking.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {(booking.specialRequests || booking.providerNote) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-stone-100 text-sm">
            {booking.specialRequests && (
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200">
                <p className="text-xs font-semibold uppercase text-slate-500 mb-1">
                  Traveller Notes
                </p>
                <p className="text-slate-700">{booking.specialRequests}</p>
              </div>
            )}
            {booking.providerNote && (
              <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200">
                <p className="text-xs font-semibold uppercase text-teal-800 mb-1">
                  Partner Note
                </p>
                <p className="text-teal-900">{booking.providerNote}</p>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-100">
          {booking.packageId?._id && (
            <Link
              to={`/packages/${booking.packageId._id}`}
              className="text-sm font-semibold text-teal-700 hover:underline"
            >
              View Package Page
            </Link>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold"
            >
              Cancel Booking
            </button>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={cancelOpen}
        title="Cancel This Booking"
        message={`Are you sure you want to cancel booking ${booking.bookingRef}? Your simulated payment will be marked as Refunded.`}
        confirmLabel="Confirm Cancellation"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  );
};
