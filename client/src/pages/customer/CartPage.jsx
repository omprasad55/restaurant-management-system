import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../../features/cart/CartContext.jsx';
import { formatCurrency } from '../../utils/format.js';
import { EmptyState } from '../../components/UI.jsx';

export function CartPage() {
  const { tableToken } = useParams();
  const { items, estimatedSubtotal, updateQty, removeItem } = useCart();
  const encoded = encodeURIComponent(tableToken);

  return (
    <div className="min-h-screen bg-stone-50 p-4">
      <div className="max-w-xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <Link
            to={`/menu/${encoded}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="w-4 h-4" /> Menu
          </Link>
          <h1 className="text-base font-bold text-stone-900">Your Cart</h1>
          <span className="w-12" />
        </div>

        {items.length === 0 ? (
          <EmptyState
            title="Your cart is empty"
            description="Add a few delicious items from the menu to get started."
            action={
              <Link
                to={`/menu/${encoded}`}
                className="inline-block rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
              >
                Browse Menu
              </Link>
            }
          />
        ) : (
          <>
            <div className="bg-white rounded-xl border border-stone-200 divide-y divide-stone-100">
              {items.map((line) => (
                <div key={line.lineKey} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-stone-900">{line.name}</p>
                    {line.selectedOptions?.length > 0 && (
                      <p className="text-xs text-stone-500">
                        {line.selectedOptions.map((o) => `${o.groupName}: ${o.choiceName}`).join(', ')}
                      </p>
                    )}
                    <p className="text-xs text-stone-600 mt-0.5">
                      {formatCurrency(line.displayPrice)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 border border-stone-200 rounded-lg p-0.5">
                      <button
                        onClick={() => updateQty(line.lineKey, line.quantity - 1)}
                        className="p-1 rounded hover:bg-stone-100"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold">{line.quantity}</span>
                      <button
                        onClick={() => updateQty(line.lineKey, line.quantity + 1)}
                        className="p-1 rounded hover:bg-stone-100"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(line.lineKey)}
                      className="p-1.5 text-stone-400 hover:text-rose-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-600">Estimated Subtotal</span>
                <span className="font-bold text-stone-900">{formatCurrency(estimatedSubtotal)}</span>
              </div>
              <p className="text-[11px] text-stone-500">
                Final total is calculated and verified by the restaurant server on submission.
              </p>
              <Link
                to={`/menu/${encoded}/checkout`}
                className="block w-full text-center rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 mt-2"
              >
                Proceed to Checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
