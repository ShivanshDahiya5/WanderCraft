import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, MapPin, Users, Sparkles } from 'lucide-react';
import { destinationService } from '../services/destinationService.js';
import { tripService } from '../services/tripService.js';
import { useToast } from '../hooks/useToast.js';
import { LoadingSpinner } from '../components/UIStates.jsx';

export const TripPlannerPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const defaultStart = new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0];
  const defaultEnd = new Date(Date.now() + 86400000 * 18).toISOString().split('T')[0];

  const [form, setForm] = useState({
    destinationId: searchParams.get('destinationId') || '',
    title: '',
    startDate: defaultStart,
    endDate: defaultEnd,
    travellersCount: 2,
    notes: '',
  });

  useEffect(() => {
    const loadDestinations = async () => {
      try {
        const res = await destinationService.getAll({ limit: 50 });
        const list = res.data || [];
        setDestinations(list);
        if (!form.destinationId && list.length > 0) {
          setForm((prev) => ({ ...prev, destinationId: list[0]._id }));
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoading(false);
      }
    };
    loadDestinations();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.endDate < form.startDate) {
      showToast('End date must be on or after start date.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await tripService.create({
        destinationId: form.destinationId,
        title: form.title,
        startDate: form.startDate,
        endDate: form.endDate,
        travellers: { count: Number(form.travellersCount) || 1 },
        notes: form.notes,
      });
      showToast('Trip created! Now add your day-by-day itinerary.', 'success');
      navigate(`/trips/${res.data._id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading destinations..." />;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700">
          <Sparkles className="w-3.5 h-3.5" /> Trip Planner
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
          Create a New Trip
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Pick your destination and dates, then customize your day-wise schedule.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Trip Title
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="e.g. Spring Sakura Trail in Kyoto"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Destination
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <select
              required
              value={form.destinationId}
              onChange={(e) =>
                setForm((f) => ({ ...f, destinationId: e.target.value }))
              }
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {destinations.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.country}) — {d.category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Start Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startDate: e.target.value }))
                }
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
                required
                min={form.startDate}
                value={form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Travellers
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min={1}
                max={50}
                required
                value={form.travellersCount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, travellersCount: e.target.value }))
                }
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
            Trip Notes & Reminders
          </label>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Packing checklist, flight timing reminders, must-try food spots..."
            className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
        >
          {submitting ? 'Creating Trip...' : 'Create Trip & Open Itinerary Builder'}
        </button>
      </form>
    </div>
  );
};
