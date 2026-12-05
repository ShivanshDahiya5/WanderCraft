import { Loader2 } from 'lucide-react';
import { STATUS_BADGE_MAP } from '../assets/constants.js';

export const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-500 gap-3">
    <Loader2 className="w-8 h-8 animate-spin text-teal-700" />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
    {Icon && (
      <div className="w-12 h-12 rounded-2xl bg-stone-100 text-teal-700 flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
    {description && (
      <p className="mt-1.5 text-sm text-slate-500 max-w-md">{description}</p>
    )}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const StatusBadge = ({ status }) => {
  const classes =
    STATUS_BADGE_MAP[status] || 'bg-stone-100 text-stone-700 border-stone-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${classes}`}
    >
      {status}
    </span>
  );
};
