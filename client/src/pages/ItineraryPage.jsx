import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Clock,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Users,
  Save,
  X,
} from 'lucide-react';
import { tripService } from '../services/tripService.js';
import { useToast } from '../hooks/useToast.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EmptyState, LoadingSpinner } from '../components/UIStates.jsx';
import { formatDate, getDayCount } from '../assets/constants.js';

const ITEM_CATEGORIES = ['Activity', 'Sightseeing', 'Dining', 'Transport', 'Stay'];

export const ItineraryPage = () => {
  const { id } = useParams();
  const { showToast } = useToast();

  const [trip, setTrip] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(1);

  // Add / Edit Item Modal state
  const [itemFormOpen, setItemFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    dayNumber: 1,
    title: '',
    location: '',
    time: '09:00',
    category: 'Activity',
    notes: '',
  });
  const [savingItem, setSavingItem] = useState(false);

  // Trip notes edit
  const [editingTripMeta, setEditingTripMeta] = useState(false);
  const [tripMeta, setTripMeta] = useState({ title: '', notes: '', travellersCount: 1 });

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTrip = useCallback(async () => {
    setLoading(true);
    try {
      const res = await tripService.getById(id);
      setTrip(res.data);
      setItems(res.data.itinerary || []);
      setTripMeta({
        title: res.data.title,
        notes: res.data.notes || '',
        travellersCount: res.data.travellers?.count || 1,
      });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadTrip();
  }, [loadTrip]);

  const totalDays = useMemo(() => {
    if (!trip) return 1;
    const calc = getDayCount(trip.startDate, trip.endDate);
    const maxItemDay = items.reduce((m, it) => Math.max(m, it.dayNumber), 1);
    return Math.max(calc, maxItemDay);
  }, [trip, items]);

  const dayItems = useMemo(() => {
    return items
      .filter((it) => it.dayNumber === selectedDay)
      .sort((a, b) => a.order - b.order);
  }, [items, selectedDay]);

  const openAddModal = () => {
    setEditingItem(null);
    setItemForm({
      dayNumber: selectedDay,
      title: '',
      location: '',
      time: '09:00',
      category: 'Activity',
      notes: '',
    });
    setItemFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setItemForm({
      dayNumber: item.dayNumber,
      title: item.title,
      location: item.location || '',
      time: item.time || '09:00',
      category: item.category || 'Activity',
      notes: item.notes || '',
    });
    setItemFormOpen(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setSavingItem(true);
    try {
      if (editingItem) {
        const res = await tripService.updateItineraryItem(id, editingItem._id, {
          ...itemForm,
          dayNumber: Number(itemForm.dayNumber),
        });
        setItems((prev) =>
          prev.map((it) => (it._id === editingItem._id ? res.data : it))
        );
        showToast('Activity updated.', 'success');
      } else {
        const res = await tripService.addItineraryItem(id, {
          ...itemForm,
          dayNumber: Number(itemForm.dayNumber),
        });
        setItems((prev) => [...prev, res.data]);
        setSelectedDay(Number(itemForm.dayNumber));
        showToast('Activity added to itinerary.', 'success');
      }
      setItemFormOpen(false);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingItem(false);
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= dayItems.length) return;

    const reorderedDay = [...dayItems];
    const [moved] = reorderedDay.splice(index, 1);
    reorderedDay.splice(swapIdx, 0, moved);

    const updatedDayPayload = reorderedDay.map((it, idx) => ({
      _id: it._id,
      dayNumber: it.dayNumber,
      order: idx,
    }));

    // Optimistic update
    setItems((prev) =>
      prev.map((it) => {
        const found = updatedDayPayload.find((u) => u._id === it._id);
        return found ? { ...it, order: found.order } : it;
      })
    );

    try {
      const res = await tripService.reorderItinerary(id, updatedDayPayload);
      setItems(res.data);
    } catch (err) {
      showToast(err.message, 'error');
      loadTrip();
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await tripService.deleteItineraryItem(id, deleteTarget._id);
      setItems((prev) => prev.filter((it) => it._id !== deleteTarget._id));
      showToast('Itinerary item removed.', 'info');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveTripMeta = async (e) => {
    e.preventDefault();
    try {
      const res = await tripService.update(id, {
        title: tripMeta.title,
        notes: tripMeta.notes,
        travellers: { count: Number(tripMeta.travellersCount) || 1 },
      });
      setTrip((prev) => ({ ...prev, ...res.data }));
      setEditingTripMeta(false);
      showToast('Trip details updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading trip itinerary..." />;
  }

  if (!trip) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          title="Trip not found"
          action={
            <Link
              to="/trips"
              className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
            >
              Back to My Trips
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        to="/trips"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Trips
      </Link>

      {/* Trip Header Card */}
      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs">
        {editingTripMeta ? (
          <form onSubmit={handleSaveTripMeta} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Trip Title
                </label>
                <input
                  type="text"
                  required
                  value={tripMeta.title}
                  onChange={(e) =>
                    setTripMeta((m) => ({ ...m, title: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Travellers
                </label>
                <input
                  type="number"
                  min={1}
                  value={tripMeta.travellersCount}
                  onChange={(e) =>
                    setTripMeta((m) => ({ ...m, travellersCount: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Notes
              </label>
              <textarea
                rows={2}
                value={tripMeta.notes}
                onChange={(e) =>
                  setTripMeta((m) => ({ ...m, notes: e.target.value }))
                }
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTripMeta(false)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" /> Save Trip Info
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {trip.destinationId?.name}, {trip.destinationId?.country}
                </span>
              </div>
              <h1 className="font-display text-3xl font-bold text-slate-900">
                {trip.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-teal-700" />
                  {formatDate(trip.startDate)} – {formatDate(trip.endDate)} ({totalDays}{' '}
                  days)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-teal-700" />
                  {trip.travellers?.count || 1} traveller(s)
                </span>
              </div>
              {trip.notes && (
                <p className="text-sm text-slate-600 bg-stone-50 px-4 py-2.5 rounded-xl border border-stone-200 mt-2">
                  {trip.notes}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setEditingTripMeta(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-300 hover:bg-stone-50 text-xs font-semibold text-slate-700"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit Trip
              </button>
              <Link
                to={`/packages?destinationId=${trip.destinationId?._id}`}
                className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-slate-800 text-white text-xs font-semibold"
              >
                Find Packages Here
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Day Tabs + Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {Array.from({ length: totalDays }, (_, i) => i + 1).map((dayNum) => {
            const count = items.filter((it) => it.dayNumber === dayNum).length;
            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => setSelectedDay(dayNum)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border ${
                  selectedDay === dayNum
                    ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                    : 'bg-white text-slate-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                Day {dayNum}{' '}
                <span
                  className={`ml-1 text-xs ${
                    selectedDay === dayNum ? 'text-teal-100' : 'text-slate-400'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Day {selectedDay} Activity
        </button>
      </div>

      {/* Day Itinerary List */}
      {dayItems.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={`No activities planned for Day ${selectedDay}`}
          description="Add sightseeing stops, stays, dining spots, or transit reminders for this day."
          action={
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
            >
              Add First Activity
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {dayItems.map((item, idx) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold flex items-center gap-1 shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  {item.time || '09:00'}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{item.title}</h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-slate-600">
                      {item.category}
                    </span>
                  </div>
                  {item.location && (
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-700" />
                      {item.location}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-sm text-slate-600 mt-2">{item.notes}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveOrder(idx, -1)}
                  title="Move up"
                  className="p-2 rounded-lg border border-stone-200 text-slate-500 hover:bg-stone-100 disabled:opacity-30"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === dayItems.length - 1}
                  onClick={() => handleMoveOrder(idx, 1)}
                  title="Move down"
                  className="p-2 rounded-lg border border-stone-200 text-slate-500 hover:bg-stone-100 disabled:opacity-30"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  title="Edit activity"
                  className="p-2 rounded-lg border border-stone-200 text-slate-600 hover:bg-stone-100"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  title="Delete activity"
                  className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Activity Modal */}
      {itemFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl border border-stone-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl font-bold text-slate-900">
                {editingItem ? 'Edit Itinerary Activity' : 'Add Itinerary Activity'}
              </h3>
              <button
                type="button"
                onClick={() => setItemFormOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Day #
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    required
                    value={itemForm.dayNumber}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, dayNumber: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={itemForm.time}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, time: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={itemForm.category}
                    onChange={(e) =>
                      setItemForm((f) => ({ ...f, category: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                  >
                    {ITEM_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Activity Title
                </label>
                <input
                  type="text"
                  required
                  value={itemForm.title}
                  onChange={(e) =>
                    setItemForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="e.g. Visit Fushimi Inari Shrine"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={itemForm.location}
                  onChange={(e) =>
                    setItemForm((f) => ({ ...f, location: e.target.value }))
                  }
                  placeholder="Neighborhood, address, or landmark"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={itemForm.notes}
                  onChange={(e) =>
                    setItemForm((f) => ({ ...f, notes: e.target.value }))
                  }
                  placeholder="Reservation numbers, dress code, or tips..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setItemFormOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="px-5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold disabled:opacity-50"
                >
                  {savingItem ? 'Saving...' : editingItem ? 'Update Activity' : 'Add Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Activity"
        message={`Are you sure you want to remove "${deleteTarget?.title}" from Day ${deleteTarget?.dayNumber}?`}
        confirmLabel="Remove"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
