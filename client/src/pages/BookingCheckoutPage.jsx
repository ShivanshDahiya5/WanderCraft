import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CreditCard,
  ShieldCheck,
  Users,
  AlertCircle,
} from 'lucide-react';
import { packageService } from '../services/packageService.js';
import { bookingService } from '../services/bookingService.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { LoadingSpinner } from '../components/UIStates.jsx';
import { formatCurrency, formatDate, getDayCount } from '../assets/constants.js';

export const BookingCheckoutPage = () => {
  const { packageId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const defaultStart =
    searchParams.get('startDate') ||
    new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0];

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState(null);

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');
  const [endDateManuallySet, setEndDateManuallySet] = useState(
    Boolean(searchParams.get('endDate'))
  );
  const [travellersCount, setTravellersCount] = useState(
    Number(searchParams.get('travellers')) || 2
  );
  const [leadName, setLeadName] = useState(user?.name || '');
  const [leadEmail, setLeadEmail] = useState(user?.email || '');
  const [leadPhone, setLeadPhone] = useState(user?.profile?.phone || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Simulated Demo Card');
  const [confirmSimulatedPay, setConfirmSimulatedPay] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const computeEndDate = (startStr, durationDays) => {
    const d = new Date(startStr);
    d.setDate(d.getDate() + Math.max(0, (durationDays || 1) - 1));
    return d.toISOString().split('T')[0];
  };

  useEffect(() => {
    const loadPackageAndAvailability = async () => {
      try {
        const res = await packageService.getById(packageId);
        setPkg(res.data);
        const effectiveEnd =
          endDate || computeEndDate(startDate, res.data.durationDays);
        if (!endDate) setEndDate(effectiveEnd);
        const availRes = await packageService.getById(packageId, {
          startDate,
          endDate: effectiveEnd,
        });
        setAvailability(availRes.data.availability);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadPackageAndAvailability();
  }, [packageId, startDate, endDate, showToast]);

  const handleStartDateChange = (value) => {
    setStartDate(value);
    if (!endDateManuallySet && pkg) {
      setEndDate(computeEndDate(value, pkg.durationDays));
    } else if (endDate && endDate < value) {
      setEndDate(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!confirmSimulatedPay) {
      showToast('Please confirm the simulated payment checkbox to proceed.', 'warning');
      return;
    }
    if (!endDate || endDate < startDate) {
      showToast('End date must be on or after the start date.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingService.create({
        packageId: pkg._id,
        startDate,
        endDate,
        travellers: {
          count: Number(travellersCount),
          details: [
            {
              name: leadName,
              email: leadEmail,
              phone: leadPhone,
            },
          ],
        },
        specialRequests,
        simulatedPayment: {
          confirmPayment: true,
          methodLabel: paymentMethod,
        },
      });
      showToast('Booking confirmed with simulated payment!', 'success');
      navigate(`/bookings/${res.data._id}`, { replace: true });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Preparing checkout..." />;
  }

  if (!pkg) return null;

  const totalAmount = pkg.price * travellersCount;
  const selectedDuration = getDayCount(startDate, endDate);
  const remaining = availability?.remainingSeats ?? pkg.capacity;
  const exceedsCapacity = travellersCount > remaining;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to={`/packages/${pkg._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Package Details
      </Link>

      <h1 className="font-display text-3xl font-bold text-slate-900 mb-8">
        Booking Request & Simulated Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="space-y-4">
            <h2 className="font-semibold text-lg text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-700" /> 1. Dates & Group Size
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={startDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  min={startDate}
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setEndDateManuallySet(true);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">
                  {selectedDuration} day{selectedDuration === 1 ? '' : 's'}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Travellers ({remaining} spots left)
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={1}
                    max={pkg.capacity}
                    required
                    value={travellersCount}
                    onChange={(e) =>
                      setTravellersCount(Math.max(1, Number(e.target.value) || 1))
                    }
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>
            </div>

            {endDate && endDate < startDate && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                End date must be on or after the start date.
              </div>
            )}

            {exceedsCapacity && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                Only {remaining} spot(s) remain for the selected dates. Please reduce group size or choose another date.
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-stone-100 space-y-4">
            <h2 className="font-semibold text-lg text-slate-900">
              2. Lead Traveller Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                placeholder="+1 555 0199"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Special Requests (Optional)
              </label>
              <textarea
                rows={2}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Dietary preferences, pickup instructions, room notes..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
          </div>

          {/* Clearly Labeled Simulated Payment Section */}
          <div className="pt-4 border-t border-stone-100 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-lg text-slate-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-teal-700" /> 3. Simulated Payment
              </h2>
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold uppercase tracking-wider">
                Demo Mode · No Card Stored
              </span>
            </div>

            <div className="bg-stone-50 rounded-2xl border border-stone-200 p-4 space-y-3">
              <p className="text-xs text-slate-600 leading-relaxed">
                This platform uses a simulated payment step for demonstration. No real payment card numbers or CVVs are collected or persisted.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  'Simulated Demo Card',
                  'Simulated UPI Transfer',
                  'Simulated Travel Wallet',
                ].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                      paymentMethod === method
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-700 border-stone-200 hover:border-teal-600'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>

              <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmSimulatedPay}
                  onChange={(e) => setConfirmSimulatedPay(e.target.checked)}
                  className="mt-1 rounded text-teal-700 focus:ring-teal-600"
                />
                <span className="text-xs text-slate-700 font-medium">
                  Confirm simulated payment of{' '}
                  <strong>{formatCurrency(totalAmount)}</strong> via{' '}
                  <strong>{paymentMethod}</strong> and submit booking request.
                </span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={
              submitting ||
              exceedsCapacity ||
              !endDate ||
              endDate < startDate
            }
            className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            {submitting
              ? 'Processing Simulated Payment...'
              : `Pay ${formatCurrency(totalAmount)} (Simulated) & Book`}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-white rounded-3xl border border-stone-200 p-6 shadow-xs space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Booking Summary
          </h2>
          <div className="flex gap-3 items-center pb-4 border-b border-stone-100">
            <img
              src={pkg.images?.[0]}
              alt={pkg.title}
              className="w-20 h-16 rounded-xl object-cover shrink-0 bg-stone-200"
            />
            <div>
              <p className="font-semibold text-sm text-slate-900">{pkg.title}</p>
              <p className="text-xs text-slate-500">
                {pkg.destinationId?.name}, {pkg.destinationId?.country}
              </p>
            </div>
          </div>

          <div className="space-y-2 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Dates</span>
              <span className="font-medium text-slate-900">
                {formatDate(startDate)} – {formatDate(endDate)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Duration</span>
              <span className="font-medium text-slate-900">
                {selectedDuration} Day{selectedDuration === 1 ? '' : 's'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Price per guest</span>
              <span className="font-medium text-slate-900">
                {formatCurrency(pkg.price)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Guests</span>
              <span className="font-medium text-slate-900">{travellersCount}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-slate-900 pt-3 border-t border-stone-200">
              <span>Total Amount</span>
              <span className="text-teal-800">{formatCurrency(totalAmount)}</span>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Your booking enters <strong>Pending</strong> status immediately so the travel partner can confirm your dates. Eligible cancellations mark simulated payment as <strong>Refunded</strong>.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
