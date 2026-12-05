import { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  MapPin,
  Users,
  Package as PackageIcon,
  CalendarCheck,
  Plus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { adminService } from '../services/adminService.js';
import { destinationService } from '../services/destinationService.js';
import { useToast } from '../hooks/useToast.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { LoadingSpinner, StatusBadge } from '../components/UIStates.jsx';
import {
  CATEGORIES,
  FALLBACK_IMAGE,
  formatCurrency,
  formatDate,
} from '../assets/constants.js';

const EMPTY_DEST_FORM = {
  name: '',
  country: '',
  region: '',
  category: 'Adventure',
  bestSeason: '',
  description: '',
  highlightsText: '',
  imagesText: FALLBACK_IMAGE,
  featured: false,
};

export const AdminDashboardPage = () => {
  const { showToast } = useToast();
  const [tab, setTab] = useState('reports');
  const [loading, setLoading] = useState(true);

  const [reports, setReports] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [users, setUsers] = useState([]);
  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]);

  // Destination CRUD modal
  const [destModalOpen, setDestModalOpen] = useState(false);
  const [editingDest, setEditingDest] = useState(null);
  const [destForm, setDestForm] = useState(EMPTY_DEST_FORM);
  const [savingDest, setSavingDest] = useState(false);
  const [destToDelete, setDestToDelete] = useState(null);
  const [deletingDest, setDeletingDest] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [repRes, destRes, usrRes, pkgRes, bookRes] = await Promise.all([
        adminService.getReports(),
        destinationService.getAll({ limit: 50 }),
        adminService.getUsers(),
        adminService.getPackages(),
        adminService.getBookings(),
      ]);
      setReports(repRes.data);
      setDestinations(destRes.data || []);
      setUsers(usrRes.data || []);
      setPackages(pkgRes.data || []);
      setBookings(bookRes.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreateDest = () => {
    setEditingDest(null);
    setDestForm(EMPTY_DEST_FORM);
    setDestModalOpen(true);
  };

  const openEditDest = (d) => {
    setEditingDest(d);
    setDestForm({
      name: d.name,
      country: d.country,
      region: d.region || '',
      category: d.category,
      bestSeason: d.bestSeason,
      description: d.description,
      highlightsText: (d.highlights || []).join('\n'),
      imagesText: (d.images || []).join('\n'),
      featured: Boolean(d.featured),
    });
    setDestModalOpen(true);
  };

  const handleSaveDest = async (e) => {
    e.preventDefault();
    setSavingDest(true);
    try {
      const payload = {
        name: destForm.name,
        country: destForm.country,
        region: destForm.region,
        category: destForm.category,
        bestSeason: destForm.bestSeason,
        description: destForm.description,
        featured: destForm.featured,
        highlights: destForm.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        images: destForm.imagesText
          .split(/\n|,/)
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (payload.images.length === 0) payload.images = [FALLBACK_IMAGE];

      if (editingDest) {
        await destinationService.update(editingDest._id, payload);
        showToast('Destination updated.', 'success');
      } else {
        await destinationService.create(payload);
        showToast('Destination added.', 'success');
      }
      setDestModalOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingDest(false);
    }
  };

  const handleDeleteDest = async () => {
    if (!destToDelete) return;
    setDeletingDest(true);
    try {
      await destinationService.remove(destToDelete._id);
      setDestinations((prev) => prev.filter((d) => d._id !== destToDelete._id));
      showToast('Destination deleted.', 'info');
      setDestToDelete(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeletingDest(false);
    }
  };

  const handleUserUpdate = async (userId, updates) => {
    try {
      const res = await adminService.updateUser(userId, updates);
      setUsers((prev) => prev.map((u) => (u._id === userId ? res.data : u)));
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handlePackageStatusToggle = async (pkg) => {
    const next = pkg.status === 'active' ? 'inactive' : 'active';
    try {
      const res = await adminService.updatePackageStatus(pkg._id, next);
      setPackages((prev) => prev.map((p) => (p._id === pkg._id ? res.data : p)));
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBookingOverride = async (bookingId, updates) => {
    try {
      const res = await adminService.overrideBooking(bookingId, updates);
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId
            ? {
                ...b,
                status: res.data.status,
                paymentStatus: res.data.paymentStatus,
              }
            : b
        )
      );
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Admin Console..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Platform Administration
          </span>
          <h1 className="font-display text-3xl font-bold text-slate-900 mt-1">
            Admin Console & Reports
          </h1>
        </div>
        {tab === 'destinations' && (
          <button
            type="button"
            onClick={openCreateDest}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Destination
          </button>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {[
          { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
          { id: 'destinations', label: `Destinations (${destinations.length})`, icon: MapPin },
          { id: 'users', label: `Users (${users.length})`, icon: Users },
          { id: 'packages', label: `Packages (${packages.length})`, icon: PackageIcon },
          { id: 'bookings', label: `Bookings (${bookings.length})`, icon: CalendarCheck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-teal-700 text-white'
                  : 'bg-white text-slate-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Reports Tab */}
      {tab === 'reports' && reports && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white rounded-2xl border border-stone-200 p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">Total Users</p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {reports.users.total}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {reports.users.travellers} travellers · {reports.users.providers} partners
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Catalog Size
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {reports.destinations} / {reports.packages.total}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Destinations / Packages ({reports.packages.active} active)
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total Bookings
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {reports.bookings.total}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {reports.trips} planned trips · {reports.reviews} reviews
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-stone-200 p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Simulated Revenue
              </p>
              <p className="text-3xl font-bold text-teal-800 mt-1">
                {formatCurrency(reports.revenue.totalSimulatedRevenue)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                From {reports.revenue.paidBookingsCount} confirmed/completed bookings
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-stone-200 p-6">
              <h3 className="font-semibold text-lg text-slate-900 mb-4">
                Top Booked Packages
              </h3>
              <div className="space-y-3">
                {reports.topPackages?.map((tp) => (
                  <div
                    key={tp._id}
                    className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{tp.title}</p>
                      <p className="text-xs text-slate-500">
                        {tp.bookingCount} booking(s)
                      </p>
                    </div>
                    <span className="font-bold text-teal-800">
                      {formatCurrency(tp.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-6">
              <h3 className="font-semibold text-lg text-slate-900 mb-4">
                Booking Status Breakdown
              </h3>
              <div className="space-y-2.5">
                {['Pending', 'Confirmed', 'Completed', 'Rejected', 'Cancelled'].map(
                  (st) => {
                    const entry = reports.bookings.byStatus?.[st] || {
                      count: 0,
                      amount: 0,
                    };
                    return (
                      <div
                        key={st}
                        className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 text-sm"
                      >
                        <StatusBadge status={st} />
                        <span className="text-slate-600">
                          <strong>{entry.count}</strong> booking(s) ·{' '}
                          {formatCurrency(entry.amount)}
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Destinations Tab */}
      {tab === 'destinations' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Destination</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Best Season</th>
                  <th className="px-5 py-3.5">Packages</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {destinations.map((d) => (
                  <tr key={d._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{d.name}</p>
                      <p className="text-xs text-slate-500">
                        {d.region ? `${d.region}, ` : ''}
                        {d.country}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">{d.category}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {d.bestSeason}
                    </td>
                    <td className="px-5 py-3.5">{d.packageCount || 0}</td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditDest(d)}
                        className="p-1.5 rounded-lg border border-stone-200 text-slate-600 hover:bg-stone-100"
                        title="Edit destination"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDestToDelete(d)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                        title="Delete destination"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          handleUserUpdate(u._id, { role: e.target.value })
                        }
                        className="px-2.5 py-1 rounded-lg border border-stone-200 text-xs bg-white font-semibold"
                      >
                        <option value="traveller">traveller</option>
                        <option value="provider">provider</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={u.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          handleUserUpdate(u._id, { isActive: !u.isActive })
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                          u.isActive
                            ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                            : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Packages Tab */}
      {tab === 'packages' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Package</th>
                  <th className="px-5 py-3.5">Partner</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {packages.map((p) => (
                  <tr key={p._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.destinationId?.name} · {p.durationDays}d
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {p.providerId?.profile?.companyName || p.providerId?.name}
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      {formatCurrency(p.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handlePackageStatusToggle(p)}
                        className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-semibold"
                      >
                        {p.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bookings Tab */}
      {tab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Ref</th>
                  <th className="px-5 py-3.5">Traveller & Package</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status Override</th>
                  <th className="px-5 py-3.5">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-700">
                      {b.bookingRef}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {b.packageId?.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {b.userId?.name} ({b.userId?.email}) ·{' '}
                        {formatDate(b.startDate)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          handleBookingOverride(b._id, { status: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs bg-white font-semibold"
                      >
                        {['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'].map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={b.paymentStatus}
                        onChange={(e) =>
                          handleBookingOverride(b._id, {
                            paymentStatus: e.target.value,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs bg-white font-semibold"
                      >
                        {['Pending', 'Paid (Simulated)', 'Refunded'].map((pst) => (
                          <option key={pst} value={pst}>
                            {pst}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Destination Modal */}
      {destModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-xl border border-stone-200 my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-slate-900">
                {editingDest ? 'Edit Destination' : 'Add Destination'}
              </h3>
              <button
                type="button"
                onClick={() => setDestModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDest} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    required
                    value={destForm.name}
                    onChange={(e) =>
                      setDestForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    required
                    value={destForm.country}
                    onChange={(e) =>
                      setDestForm((f) => ({ ...f, country: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Region
                  </label>
                  <input
                    type="text"
                    value={destForm.region}
                    onChange={(e) =>
                      setDestForm((f) => ({ ...f, region: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={destForm.category}
                    onChange={(e) =>
                      setDestForm((f) => ({ ...f, category: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    {CATEGORIES.slice(1).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Best Season
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Oct – Mar"
                    value={destForm.bestSeason}
                    onChange={(e) =>
                      setDestForm((f) => ({ ...f, bestSeason: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={destForm.description}
                  onChange={(e) =>
                    setDestForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Highlights (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={destForm.highlightsText}
                    onChange={(e) =>
                      setDestForm((f) => ({ ...f, highlightsText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Image URLs (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={destForm.imagesText}
                    onChange={(e) =>
                      setDestForm((f) => ({ ...f, imagesText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={destForm.featured}
                  onChange={(e) =>
                    setDestForm((f) => ({ ...f, featured: e.target.checked }))
                  }
                />
                Feature on Home Page
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDestModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDest}
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {savingDest ? 'Saving...' : editingDest ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(destToDelete)}
        title="Delete Destination"
        message={`Delete "${destToDelete?.name}"? Destinations with active packages cannot be deleted until those packages are removed.`}
        confirmLabel="Delete"
        loading={deletingDest}
        onConfirm={handleDeleteDest}
        onCancel={() => setDestToDelete(null)}
      />
    </div>
  );
};
