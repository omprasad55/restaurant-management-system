import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { RefreshCw, Check } from 'lucide-react';
import { fetchOrderTracking } from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { formatCurrency, formatDateTime, ORDER_STEPS } from '../../utils/format.js';
import { AlertBox, Spinner, StatusBadge } from '../../components/UI.jsx';

export function TrackOrderPage() {
  const { trackingToken } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const data = await fetchOrderTracking(trackingToken);
      setOrder(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [trackingToken]);

  useEffect(() => {
    load();
  }, [load]);

  // Poll every 20s only while visible and not in terminal state
  useEffect(() => {
    if (!order || order.status === 'SERVED' || order.status === 'CANCELLED') return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 20000);
    return () => clearInterval(id);
  }, [order, load]);

  if (loading) return <Spinner text="Checking order status..." />;
  if (error) {
    return (
      <div className="max-w-md mx-auto p-4 py-12 space-y-4">
        <AlertBox message={error} />
        <Link to="/" className="text-sm text-amber-700 hover:underline">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const currentIdx = ORDER_STEPS.indexOf(order.status);

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-stone-500 uppercase tracking-wider">Order Tracking</p>
            <h1 className="text-lg font-mono font-bold text-stone-900">{order.orderNumber}</h1>
            <p className="text-xs text-stone-500 mt-0.5">{order.tableLabel}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {order.status === 'CANCELLED' ? (
          <AlertBox message="This order was cancelled. Please speak with staff if you need help." />
        ) : (
          <ol className="space-y-3">
            {ORDER_STEPS.map((step, idx) => {
              const done = idx <= currentIdx;
              return (
                <li key={step} className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      done ? 'bg-amber-600 text-white' : 'bg-stone-200 text-stone-500'
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <span className={`text-sm font-medium ${done ? 'text-stone-900' : 'text-stone-400'}`}>
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        <div className="border-t border-stone-200 pt-3 text-xs text-stone-500 space-y-1">
          <div className="flex justify-between">
            <span>Total</span>
            <span className="font-semibold text-stone-800">
              {formatCurrency(order.total, order.currency)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Payment</span>
            <span className="font-medium text-stone-700">{order.paymentStatus}</span>
          </div>
          <div className="flex justify-between">
            <span>Last updated</span>
            <span>{formatDateTime(order.updatedAt)}</span>
          </div>
        </div>

        <button
          onClick={load}
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Status
        </button>
      </div>
    </div>
  );
}
