import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../../utils/format.js';
import { EmptyState, StatusBadge } from '../../components/UI.jsx';

export function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;
  const tableToken = state?.tableToken;

  if (!order) {
    return (
      <div className="max-w-md mx-auto p-4 py-12">
        <EmptyState
          title="No recent order"
          description="Scan a table QR code to place a new order."
          action={
            <Link to="/" className="text-sm font-medium text-amber-700 hover:underline">
              Go Home
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
        <div className="text-center space-y-2">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h1 className="text-xl font-bold text-stone-900">Order Confirmed!</h1>
          <p className="text-sm text-stone-500">
            Sent to the kitchen for <strong className="text-stone-800">{order.tableLabel}</strong>.
          </p>
        </div>

        <div className="bg-stone-50 rounded-xl border border-stone-200 p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-500">Order Number</span>
            <span className="font-mono font-semibold text-stone-900">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-stone-500">Status</span>
            <StatusBadge status={order.status} />
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Payment</span>
            <span className="font-medium text-stone-800">Pay at Counter</span>
          </div>
          <div className="border-t border-stone-200 pt-2 flex justify-between font-bold">
            <span>Server Confirmed Total</span>
            <span>{formatCurrency(order.total, order.currency)}</span>
          </div>
        </div>

        <div className="space-y-2">
          {order.trackingToken && (
            <Link
              to={`/order/track/${encodeURIComponent(order.trackingToken)}`}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
            >
              Track Order Status <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          {tableToken && (
            <Link
              to={`/menu/${encodeURIComponent(tableToken)}`}
              className="block w-full text-center rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
            >
              Order More Items
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
