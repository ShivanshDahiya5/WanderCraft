export const CATEGORIES = [
  'All',
  'Adventure',
  'Beach',
  'Heritage',
  'Hill Station',
  'City',
  'Wildlife',
  'Wellness',
];

export const SEASONS = [
  'All',
  'March',
  'April',
  'May',
  'June',
  'October',
  'November',
  'December',
];

export const PACKAGE_TYPES = ['All', 'Tour Package', 'Hotel Stay', 'Activity'];

export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80';

export const SVG_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600" fill="%230f766e"><rect width="800" height="600" fill="%230f766e"/><path d="M100 500 L300 250 L450 400 L580 280 L750 500 Z" fill="%23115e59" opacity="0.8"/><circle cx="200" cy="180" r="50" fill="%23f59e0b" opacity="0.9"/><text x="400" y="540" font-family="sans-serif" font-size="28" fill="%23ffffff" text-anchor="middle" font-weight="600">WanderCraft Destination</text></svg>';

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const getDayCount = (startDate, endDate) => {
  if (!startDate || !endDate) return 1;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diff);
};

export const STATUS_BADGE_MAP = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Rejected: 'bg-rose-100 text-rose-800 border-rose-200',
  Cancelled: 'bg-slate-200 text-slate-700 border-slate-300',
  Completed: 'bg-teal-100 text-teal-800 border-teal-200',
  'Paid (Simulated)': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Refunded: 'bg-sky-50 text-sky-700 border-sky-200',
  active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  inactive: 'bg-slate-200 text-slate-700 border-slate-300',
};
