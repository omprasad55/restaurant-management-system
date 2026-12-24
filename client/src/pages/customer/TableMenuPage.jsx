import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShoppingBag, Search, Clock, MapPin, Phone, Plus } from 'lucide-react';
import { fetchTableMenu } from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { useCart } from '../../features/cart/CartContext.jsx';
import { formatCurrency } from '../../utils/format.js';
import { EmptyState, Spinner } from '../../components/UI.jsx';

export function TableMenuPage() {
  const { tableToken } = useParams();
  const { setTable, addItem, itemCount, estimatedSubtotal } = useCart();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setTable(tableToken);

    fetchTableMenu(tableToken)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'This table link is unavailable.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tableToken, setTable]);

  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    return data.items.filter((item) => {
      const catMatch =
        selectedCat === 'ALL' || String(item.category?._id || item.category) === selectedCat;
      const searchMatch =
        !search.trim() || item.name.toLowerCase().includes(search.trim().toLowerCase());
      return catMatch && searchMatch;
    });
  }, [data, selectedCat, search]);

  if (loading) return <Spinner text="Loading menu..." />;

  if (error) {
    return (
      <div className="max-w-md mx-auto p-4 py-12 space-y-4">
        <EmptyState
          title="Table Link Unavailable"
          description={error}
          action={
            <Link to="/" className="text-sm font-medium text-amber-700 hover:underline">
              Back to Home
            </Link>
          }
        />
      </div>
    );
  }

  const { restaurant, table, categories } = data;

  return (
    <div className="min-h-screen bg-stone-50 pb-24">
      <header className="bg-white border-b border-stone-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-stone-900">{restaurant.name}</h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-stone-500 mt-0.5">
                {restaurant.address && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {restaurant.address}
                  </span>
                )}
                {restaurant.hours && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {restaurant.hours}
                  </span>
                )}
                {restaurant.contact && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {restaurant.contact}
                  </span>
                )}
              </div>
            </div>
            <span className="shrink-0 bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full text-xs font-semibold">
              {table.label}
            </span>
          </div>

          <div className="mt-3 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes..."
              className="w-full rounded-lg border border-stone-200 bg-stone-50 pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCat('ALL')}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
                selectedCat === 'ALL'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => setSelectedCat(cat._id)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  selectedCat === cat._id
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-4">
        {filteredItems.length === 0 ? (
          <EmptyState title="No items found" description="Try another category or search term." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredItems.map((item) => {
              const hasRequiredOptions = item.optionGroups?.some((g) => g.required);
              return (
                <div
                  key={item._id}
                  className={`bg-white rounded-xl border border-stone-200 p-3 flex gap-3 ${
                    !item.isAvailable ? 'opacity-65' : ''
                  }`}
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 rounded-lg object-cover bg-stone-100 shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-stone-100 shrink-0 flex items-center justify-center text-xs text-stone-400">
                      No image
                    </div>
                  )}

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/menu/${encodeURIComponent(tableToken)}/item/${item._id}`}
                          className="font-semibold text-sm text-stone-900 hover:text-amber-700 line-clamp-1"
                        >
                          {item.name}
                        </Link>
                      </div>
                      {item.description && (
                        <p className="text-xs text-stone-500 line-clamp-2 mt-0.5">{item.description}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span className="font-semibold text-sm text-stone-900">
                        {formatCurrency(item.price, restaurant.currency)}
                      </span>

                      {!item.isAvailable ? (
                        <span className="text-xs font-medium text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          Unavailable
                        </span>
                      ) : hasRequiredOptions ? (
                        <Link
                          to={`/menu/${encodeURIComponent(tableToken)}/item/${item._id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700"
                        >
                          Select
                        </Link>
                      ) : (
                        <button
                          onClick={() => addItem(item, 1, [])}
                          className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {itemCount > 0 && (
        <div className="fixed bottom-4 left-0 right-0 px-4 z-20">
          <Link
            to={`/menu/${encodeURIComponent(tableToken)}/cart`}
            className="max-w-3xl mx-auto flex items-center justify-between bg-stone-900 text-white px-4 py-3 rounded-xl shadow-lg hover:bg-stone-800 transition"
          >
            <span className="inline-flex items-center gap-2 text-sm font-medium">
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              {itemCount} {itemCount === 1 ? 'item' : 'items'} in cart
            </span>
            <span className="text-sm font-semibold">
              {formatCurrency(estimatedSubtotal, restaurant.currency)} →
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
