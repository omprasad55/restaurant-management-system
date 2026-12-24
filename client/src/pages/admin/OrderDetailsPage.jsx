import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { fetchOrderById, patchOrderStatus, patchPaymentStatus } from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { formatCurrency, formatDateTime } from '../../utils/format.js';
import { AlertBox, Spinner, StatusBadge } from '../../components/UI.jsx';

export function OrderDetailsPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    fetchOrderById(orderId)
      .then((res) => setOrder(res.order))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatus = async (nextStatus) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await patchOrderStatus(orderId, nextStatus);
      setOrder(res.order);
      setNotice(`Status updated to ${nextStatus}.`);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handlePayment = async (paymentStatus) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const res = await patchPaymentStatus(orderId, paymentStatus);
      setOrder(res.order);
      setNotice(`Payment marked as ${paymentStatus}.`);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner text="Loading order details..." />;
  if (!order) return <AlertBox message={error || 'Order not found.'} />;

  return (
    <div className="space-y-4 max-w-3xl">
      <Link
        to="/admin/orders"
        className="inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      {error && <AlertBox message={error} />}
      {notice && <AlertBox type="success" message={notice} />}

      <div className="bg-white rounded-xl border border-stone-200 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs text-stone-500 uppercase tracking-wider">Order Details</p>
            <h1 className="text-xl font-mono font-bold text-stone-900">{order.orderNumber}</h1>
            <p className="text-xs text-stone-500 mt-0.5">
              {order.tableLabelSnapshot} • Placed {formatDateTime(order.createdAt)}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-sm bg-stone-50 rounded-lg p-3 border border-stone-200">
          <div>
            <p className="text-xs text-stone-500">Customer</p>
            <p className="font-semibold text-stone-900">{order.customer?.name}</p>
          </div>
          <div>
            <p className="text-xs text-stone-500">Special Note</p>
            <p className="text-stone-800">{order.customer?.note || 'None'}</p>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-stone-800 mb-2">Ordered Items (Snapshot)</h2>
          <div className="border border-stone-200 rounded-lg divide-y divide-stone-100">
            {order.items.map((item, idx) => (
              <div key={idx} className="p-3 flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-stone-900">
                    {item.quantity}× {item.name}
                  </p>
                  {item.selectedOptions?.length > 0 && (
                    <p className="text-xs text-stone-500">
                      {item.selectedOptions.map((o) => `${o.groupName}: ${o.choiceName}`).join(', ')}
                    </p>
                  )}
                  <p className="text-xs text-stone-500">
                    {formatCurrency(item.unitPrice, order.currency)} each
                  </p>
                </div>
                <span className="font-semibold text-stone-900">
                  {formatCurrency(item.lineTotal, order.currency)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex justify-between text-base font-bold text-stone-900 px-1">
            <span>Total</span>
            <span>{formatCurrency(order.total, order.currency)}</span>
          </div>
        </div>

        <div className="border-t border-stone-200 pt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {order.allowedNextStatuses?.length > 0 ? (
              order.allowedNextStatuses.map((next) => (
                <button
                  key={next}
                  disabled={busy}
                  onClick={() => handleStatus(next)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                    next === 'CANCELLED'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  Mark as {next}
                </button>
              ))
            ) : (
              <span className="text-xs text-stone-500">No further status transitions allowed.</span>
            )}
          </div>

          <button
            disabled={busy}
            onClick={() => handlePayment(order.paymentStatus === 'PAID' ? 'UNPAID' : 'PAID')}
            className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          >
            Payment: {order.paymentStatus} → Mark{' '}
            {order.paymentStatus === 'PAID' ? 'UNPAID' : 'PAID'}
          </button>
        </div>
      </div>
    </div>
  );
}
