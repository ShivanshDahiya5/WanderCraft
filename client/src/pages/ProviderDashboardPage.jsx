import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  Package as PackageIcon,
  CalendarCheck,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  DollarSign,
} from 'lucide-react';
import { packageService } from '../services/packageService.js';
import { destinationService } from '../services/destinationService.js';
import { bookingService } from '../services/bookingService.js';
import { useAuth } from '../hooks/useAuth.js';
import { useToast } from '../hooks/useToast.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EmptyState, LoadingSpinner, StatusBadge } from '../components/UIStates.jsx';
import { FALLBACK_IMAGE, formatCurrency, formatDate } from '../assets/constants.js';

const EMPTY_PKG_FORM = {
  destinationId: '',
  title: '',
  description: '',
  packageType: 'Tour Package',
  durationDays: 4,
  price: 450,
  capacity: 12,
  inclusionsText: '',
  imagesText: FALLBACK_IMAGE,
  status: 'active',
};

export const ProviderDashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState('packages');
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingFilter, setBookingFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // Package Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [pkgForm, setPkgForm] = useState(EMPTY_PKG_FORM);
  const [savingPkg, setSavingPkg] = useState(false);

  // Confirm delete package
  const [pkgToDelete, setPkgToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Booking status action modal / note
  const [bookingAction, setBookingAction] = useState(null);
  const [providerNote, setProviderNote] = useState('');
  const [updatingBooking, setUpdatingBooking] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pkgRes, destRes, bookRes] = await Promise.all([
        packageService.getMine(),
        destinationService.getAll({ limit: 50 }),
        bookingService.getProviderBookings(),
      ]);
      setPackages(pkgRes.data || []);
      setDestinations(destRes.data || []);
      setBookings(bookRes.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingPkg(null);
    setPkgForm({
      ...EMPTY_PKG_FORM,
      destinationId: destinations[0]?._id || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (pkg) => {
    setEditingPkg(pkg);
    setPkgForm({
      destinationId: pkg.destinationId?._id || pkg.destinationId || '',
      title: pkg.title,
      description: pkg.description,
      packageType: pkg.packageType || 'Tour Package',
      durationDays: pkg.durationDays,
      price: pkg.price,
      capacity: pkg.capacity,
      inclusionsText: (pkg.inclusions || []).join('\n'),
      imagesText: (pkg.images || []).join('\n'),
      status: pkg.status,
    });
    setModalOpen(true);
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    setSavingPkg(true);
    try {
      const payload = {
        destinationId: pkgForm.destinationId,
        title: pkgForm.title,
        description: pkgForm.description,
        packageType: pkgForm.packageType,
        durationDays: Number(pkgForm.durationDays),
        price: Number(pkgForm.price),
        capacity: Number(pkgForm.capacity),
        inclusions: pkgForm.inclusionsText
          .split(/\n|,/)
          .map((s) => s.trim())
          .filter(Boolean),
        images: pkgForm.imagesText
          .split(/\n|,/)
          .map((s) => s.trim())
          .filter(Boolean),
        status: pkgForm.status,
      };

      if (payload.images.length === 0) {
        payload.images = [FALLBACK_IMAGE];
      }

      if (editingPkg) {
        await packageService.update(editingPkg._id, payload);
        showToast('Package updated successfully.', 'success');
      } else {
        await packageService.create(payload);
        showToast('New package published!', 'success');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPkg(false);
    }
  };

  const handleDeletePackage = async () => {
    if (!pkgToDelete) return;
    setDeleting(true);
    try {
      await packageService.remove(pkgToDelete._id);
      setPackages((prev) => prev.filter((p) => p._id !== pkgToDelete._id));
      showToast('Package deleted.', 'info');
      setPkgToDelete(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleBookingStatusConfirm = async () => {
    if (!bookingAction) return;
    setUpdatingBooking(true);
    try {
      const res = await bookingService.updateStatus(bookingAction.booking._id, {
        status: bookingAction.nextStatus,
        providerNote,
      });
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingAction.booking._id
            ? {
                ...b,
                status: res.data.status,
                paymentStatus: res.data.paymentStatus,
                providerNote: res.data.providerNote,
              }
            : b
        )
      );
      showToast(res.message, 'success');
      setBookingAction(null);
      setProviderNote('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUpdatingBooking(false);
    }
  };

  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const totalRevenue = bookings
    .filter((b) => ['Confirmed', 'Completed'].includes(b.status))
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const visibleBookings =
    bookingFilter === 'All'
      ? bookings
      : bookings.filter((b) => b.status === bookingFilter);

  if (loading) {
    return <LoadingSpinner label="Loading Partner Portal..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Travel Partner Portal
          </span>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            {user?.profile?.companyName || user?.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" /> Create Package
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">
              Your Packages
            </p>
            <p className="text-2xl font-bold text-slate-900">{packages.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">
              Pending Requests
            </p>
            <p className="text-2xl font-bold text-slate-900">{pendingCount}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">
              Confirmed Revenue (Sim)
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-stone-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('packages')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
            tab === 'packages'
              ? 'bg-teal-700 text-white'
              : 'bg-white text-slate-600 border border-stone-200'
          }`}
        >
          <PackageIcon className="w-4 h-4" /> Manage Packages ({packages.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('bookings')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
            tab === 'bookings'
              ? 'bg-teal-700 text-white'
              : 'bg-white text-slate-600 border border-stone-200'
          }`}
        >
          <CalendarCheck className="w-4 h-4" /> Booking Requests ({bookings.length})
        </button>
      </div>

      {tab === 'packages' ? (
        packages.length === 0 ? (
          <EmptyState
            icon={PackageIcon}
            title="No packages published yet"
            description="Create your first tour package, hotel stay, or guided activity."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
              >
                Create Package
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <div
                key={pkg._id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs flex flex-col"
              >
                <div className="relative h-40 bg-stone-200">
                  <img
                    src={pkg.images?.[0] || FALLBACK_IMAGE}
                    alt={pkg.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={pkg.status} />
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-teal-700">
                      {pkg.destinationId?.name} · {pkg.packageType}
                    </p>
                    <h3 className="font-semibold text-slate-900 mt-1">{pkg.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {formatCurrency(pkg.price)}/guest · {pkg.durationDays}d · Cap{' '}
                      {pkg.capacity}
                    </p>
                    {pkg.stats && (
                      <p className="text-xs text-slate-600 mt-2 bg-stone-50 px-2.5 py-1.5 rounded-lg">
                        Bookings: <strong>{pkg.stats.totalBookings}</strong> (
                        {pkg.stats.pendingBookings} pending)
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => openEditModal(pkg)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-stone-300 hover:bg-stone-50 text-xs font-semibold text-slate-700"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setPkgToDelete(pkg)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
                      title="Delete package"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {['All', 'Pending', 'Confirmed', 'Completed', 'Rejected', 'Cancelled'].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setBookingFilter(st)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                    bookingFilter === st
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          {visibleBookings.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No matching booking requests"
              description="Incoming traveller bookings for your packages will appear here."
            />
          ) : (
            <div className="space-y-3">
              {visibleBookings.map((b) => (
                <div
                  key={b._id}
                  className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {b.bookingRef}
                      </span>
                      <StatusBadge status={b.status} />
                      <StatusBadge status={b.paymentStatus} />
                    </div>
                    <h3 className="font-semibold text-slate-900">
                      {b.packageId?.title}
                    </h3>
                    <p className="text-xs text-slate-600">
                      Traveller: <strong>{b.userId?.name}</strong> ({b.userId?.email}) ·{' '}
                      {formatDate(b.startDate)} – {formatDate(b.endDate)} ·{' '}
                      {b.travellers?.count} guest(s) ·{' '}
                      <strong>{formatCurrency(b.totalAmount)}</strong>
                    </p>
                    {b.specialRequests && (
                      <p className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg inline-block mt-1">
                        Request: {b.specialRequests}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {b.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setProviderNote('');
                            setBookingAction({ booking: b, nextStatus: 'Confirmed' });
                          }}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" /> Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setProviderNote('');
                            setBookingAction({ booking: b, nextStatus: 'Rejected' });
                          }}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    )}
                    {b.status === 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() => {
                          setProviderNote('Trip completed — thank you for travelling with us!');
                          setBookingAction({ booking: b, nextStatus: 'Completed' });
                        }}
                        className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Package Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-xl border border-stone-200 my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-slate-900">
                {editingPkg ? 'Edit Package' : 'Create New Package'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Destination
                  </label>
                  <select
                    required
                    value={pkgForm.destinationId}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, destinationId: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    {destinations.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} ({d.country})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Package Type
                  </label>
                  <select
                    value={pkgForm.packageType}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, packageType: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    <option value="Tour Package">Tour Package</option>
                    <option value="Hotel Stay">Hotel Stay</option>
                    <option value="Activity">Activity</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Package Title
                </label>
                <input
                  type="text"
                  required
                  value={pkgForm.title}
                  onChange={(e) =>
                    setPkgForm((f) => ({ ...f, title: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Price (INR)
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={pkgForm.price}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, price: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Duration (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={pkgForm.durationDays}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, durationDays: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Max Capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={pkgForm.capacity}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, capacity: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Status
                  </label>
                  <select
                    value={pkgForm.status}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, status: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Description (min 15 chars)
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={15}
                  value={pkgForm.description}
                  onChange={(e) =>
                    setPkgForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Inclusions (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={pkgForm.inclusionsText}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, inclusionsText: e.target.value }))
                    }
                    placeholder="3 nights stay&#10;Airport pickup&#10;Daily breakfast"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Image URLs (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={pkgForm.imagesText}
                    onChange={(e) =>
                      setPkgForm((f) => ({ ...f, imagesText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPkg}
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold disabled:opacity-50"
                >
                  {savingPkg ? 'Saving...' : editingPkg ? 'Save Changes' : 'Publish Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Status Action Modal */}
      {bookingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-stone-200 space-y-4">
            <h3 className="font-display text-xl font-bold text-slate-900">
              Mark Booking as {bookingAction.nextStatus}
            </h3>
            <p className="text-xs text-slate-600">
              Booking <strong>{bookingAction.booking.bookingRef}</strong> for{' '}
              {bookingAction.booking.userId?.name}.
              {bookingAction.nextStatus === 'Rejected' &&
                ' Rejecting will automatically mark the simulated payment as Refunded.'}
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Note to Traveller (Optional)
              </label>
              <textarea
                rows={3}
                value={providerNote}
                onChange={(e) => setProviderNote(e.target.value)}
                placeholder="Share pickup details or reason for update..."
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBookingAction(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingBooking}
                onClick={handleBookingStatusConfirm}
                className={`px-5 py-2 rounded-xl text-white text-xs font-semibold disabled:opacity-50 ${
                  bookingAction.nextStatus === 'Rejected'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-teal-700 hover:bg-teal-800'
                }`}
              >
                {updatingBooking ? 'Updating...' : `Confirm ${bookingAction.nextStatus}`}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(pkgToDelete)}
        title="Delete Package"
        message={`Delete "${pkgToDelete?.title}"? Packages with active Pending or Confirmed bookings cannot be deleted.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeletePackage}
        onCancel={() => setPkgToDelete(null)}
      />
    </div>
  );
};
