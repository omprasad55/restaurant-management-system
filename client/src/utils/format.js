export function formatCurrency(amount, currency = 'INR') {
  const num = Number(amount || 0);
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const ORDER_STATUS_META = {
  PENDING: { label: 'Pending', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  ACCEPTED: { label: 'Accepted', badge: 'bg-sky-100 text-sky-800 border-sky-200' },
  PREPARING: { label: 'Preparing', badge: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  READY: { label: 'Ready', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  SERVED: { label: 'Served', badge: 'bg-stone-200 text-stone-700 border-stone-300' },
  CANCELLED: { label: 'Cancelled', badge: 'bg-rose-100 text-rose-800 border-rose-200' },
};

export const ORDER_STEPS = ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED'];
export const ALL_ORDER_STATUSES = [...ORDER_STEPS, 'CANCELLED'];
