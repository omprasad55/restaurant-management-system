import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { fetchOrders } from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { ALL_ORDER_STATUSES, formatCurrency, formatDateTime } from '../../utils/format.js';
import { AlertBox, EmptyState, Spinner, StatusBadge } from '../../components/UI.jsx';

export function OrdersPage() {
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = { page, limit: 20 };
    if (status) params.status = status;
    if (date) params.date = date;

    fetchOrders(params)
      .then(setResult)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [status, date, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900">Orders Queue</h1>
        <button
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-stone-50"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 p-3 flex flex-wrap gap-2 items-center">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
        >
          <option value="">All Statuses</option>
          {ALL_ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
        />

        {(status || date) && (
          <button
            onClick={() => {
              setStatus('');
              setDate('');
              setPage(1);
            }}
            className="text-xs text-stone-500 hover:text-stone-800 px-2"
          >
            Clear filters
          </button>
        )}
      </div>

      {error && <AlertBox message={error} />}

      {loading ? (
        <Spinner text="Loading orders..." />
      ) : !result?.orders?.length ? (
        <EmptyState title="No matching orders" description="Try adjusting your filters." />
      ) : (
        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-xs text-stone-500 text-left">
                <tr>
                  <th className="px-4 py-2.5">Order #</th>
                  <th className="px-4 py-2.5">Table</th>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Items</th>
                  <th className="px-4 py-2.5">Total</th>
                  <th className="px-4 py-2.5">Payment</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {result.orders.map((o) => (
                  <tr key={o._id} className="hover:bg-stone-50">
                    <td className="px-4 py-2.5 font-mono text-xs font-semibold">
                      <Link to={`/admin/orders/${o._id}`} className="text-amber-700 hover:underline">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5">{o.tableLabelSnapshot}</td>
                    <td className="px-4 py-2.5">{o.customer?.name}</td>
                    <td className="px-4 py-2.5 text-stone-600">{o.items?.length || 0}</td>
                    <td className="px-4 py-2.5 font-medium">{formatCurrency(o.total, o.currency)}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${
                          o.paymentStatus === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-2.5 text-xs text-stone-500">
                      {formatDateTime(o.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {result.pagination.totalPages > 1 && (
            <div className="px-4 py-3 border-t border-stone-100 flex items-center justify-between text-xs">
              <span className="text-stone-500">
                Page {result.pagination.page} of {result.pagination.totalPages} (
                {result.pagination.totalCount} total)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1 rounded border border-stone-300 disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  disabled={page >= result.pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 rounded border border-stone-300 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
