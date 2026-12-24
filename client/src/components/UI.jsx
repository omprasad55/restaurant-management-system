import { ORDER_STATUS_META } from '../utils/format.js';
import { Loader2, AlertCircle } from 'lucide-react';

export function StatusBadge({ status }) {
  const meta = ORDER_STATUS_META[status] || {
    label: status,
    badge: 'bg-stone-100 text-stone-700 border-stone-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badge}`}>
      {meta.label}
    </span>
  );
}

export function Spinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-stone-500 gap-2">
      <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
      <span className="text-sm">{text}</span>
    </div>
  );
}

export function AlertBox({ type = 'error', message, children }) {
  const styles =
    type === 'success'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : 'bg-rose-50 text-rose-800 border-rose-200';
  return (
    <div className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${styles}`}>
      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
      <div className="flex-1">
        {message && <p>{message}</p>}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="text-center py-12 px-4 bg-white rounded-xl border border-stone-200">
      <h3 className="text-base font-semibold text-stone-800">{title}</h3>
      {description && <p className="text-sm text-stone-500 mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
