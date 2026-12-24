import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { fetchDashboard } from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { formatCurrency, formatDateTime } from '../../utils/format.js';
import { AlertBox, EmptyState, Spinner, StatusBadge } from '../../components/UI.jsx';

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    fetchDashboard()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Spinner text="Loading dashboard..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Dashboard</h1>
          {data && (
            <p className="text-xs text-stone-500">
              {data.date} ({data.timezone})
            </p>
          )}
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium hover:bg-stone-50"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {error && <AlertBox message={error} />}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: 'Orders Today', value: data.metrics.ordersToday },
              { label: 'Active Queue', value: data.metrics.activeOrders },
              { label: 'Completed Today', value: data.metrics.completedToday },
              {
                label: 'Sales Today',
                value: formatCurrency(data.metrics.salesToday, data.currency),
              },
            ].map((card) => (
              <div key={card.label} className="bg-white rounded-xl border border-stone-200 p-4">
                <p className="text-xs font-medium text-stone-500">{card.label}</p>
                <p className="text-2xl font-bold text-stone-900 mt-1">{card.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-stone-800">Recent Orders</h2>
              <Link to="/admin/orders" className="text-xs font-medium text-amber-700 hover:underline">
                View all →
              </Link>
            </div>

            {data.recentOrders.length === 0 ? (
              <div className="p-6">
                <EmptyState title="No orders yet" description="New customer orders will appear here." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-stone-50 text-xs text-stone-500 text-left">
                    <tr>
                      <th className="px-4 py-2.5">Order</th>
                      <th className="px-4 py-2.5">Table</th>
                      <th className="px-4 py-2.5">Customer</th>
                      <th className="px-4 py-2.5">Total</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {data.recentOrders.map((o) => (
                      <tr key={o._id} className="hover:bg-stone-50">
                        <td className="px-4 py-2.5 font-mono text-xs font-semibold">
                          <Link to={`/admin/orders/${o._id}`} className="text-amber-700 hover:underline">
                            {o.orderNumber}
                          </Link>
                        </td>
                        <td className="px-4 py-2.5">{o.tableLabelSnapshot}</td>
                        <td className="px-4 py-2.5">{o.customer?.name}</td>
                        <td className="px-4 py-2.5 font-medium">
                          {formatCurrency(o.total, o.currency)}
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
            )}
          </div>
        </>
      )}
    </div>
  );
}
