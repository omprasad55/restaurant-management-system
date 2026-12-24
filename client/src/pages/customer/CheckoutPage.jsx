import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useCart } from '../../features/cart/CartContext.jsx';
import { submitOrder } from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { formatCurrency } from '../../utils/format.js';
import { AlertBox, EmptyState } from '../../components/UI.jsx';

export function CheckoutPage() {
  const { tableToken } = useParams();
  const navigate = useNavigate();
  const { items, estimatedSubtotal, clearCart } = useCart();
  const encoded = encodeURIComponent(tableToken);

  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [errorDetails, setErrorDetails] = useState([]);
  const idempotencyKeyRef = useRef(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `ord-${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto p-4 py-12">
        <EmptyState
          title="Nothing to checkout"
          description="Your cart is empty."
          action={
            <Link to={`/menu/${encoded}`} className="text-sm font-medium text-amber-700 hover:underline">
              Back to Menu
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setErrorDetails([]);
    setSubmitting(true);

    try {
      const result = await submitOrder(
        {
          tableToken,
          customer: { name: name.trim(), note: note.trim() },
          items: items.map((line) => ({
            menuItemId: line.menuItemId,
            quantity: line.quantity,
            selectedOptions: (line.selectedOptions || []).map((o) => ({
              groupName: o.groupName,
              choiceName: o.choiceName,
            })),
          })),
          paymentMethod: 'PAY_AT_COUNTER',
        },
        idempotencyKeyRef.current
      );

      clearCart();
      navigate('/order/success', { state: { order: result, tableToken }, replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
      setErrorDetails(err?.response?.data?.errors || []);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 p-4">
      <div className="max-w-xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <Link
            to={`/menu/${encoded}/cart`}
            className="inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="w-4 h-4" /> Cart
          </Link>
          <h1 className="text-base font-bold text-stone-900">Checkout</h1>
          <span className="w-12" />
        </div>

        {error && (
          <AlertBox message={error}>
            {errorDetails.length > 0 && (
              <ul className="list-disc list-inside text-xs mt-1 space-y-0.5">
                {errorDetails.map((d, i) => (
                  <li key={i}>{d.message}</li>
                ))}
              </ul>
            )}
          </AlertBox>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-3">
            <div>
              <label htmlFor="cust-name" className="block text-sm font-medium text-stone-700 mb-1">
                Your Name *
              </label>
              <input
                id="cust-name"
                required
                minLength={2}
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label htmlFor="cust-note" className="block text-sm font-medium text-stone-700 mb-1">
                Special Instructions (optional)
              </label>
              <textarea
                id="cust-note"
                maxLength={300}
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Less spicy, no onions..."
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="rounded-lg bg-stone-50 border border-stone-200 px-3 py-2 text-xs text-stone-600 flex items-center justify-between">
              <span>Payment Method</span>
              <span className="font-semibold text-stone-800">Pay at Counter</span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-2">
            <h2 className="text-sm font-semibold text-stone-800">Order Summary</h2>
            <ul className="divide-y divide-stone-100 text-sm">
              {items.map((line) => (
                <li key={line.lineKey} className="py-1.5 flex justify-between gap-2">
                  <span className="text-stone-700">
                    {line.quantity}× {line.name}
                  </span>
                  <span className="font-medium text-stone-900">
                    {formatCurrency(line.displayPrice * line.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-stone-200 pt-2 flex justify-between font-bold text-sm">
              <span>Estimated Total</span>
              <span>{formatCurrency(estimatedSubtotal)}</span>
            </div>

            <button
              type="submit"
              disabled={submitting || name.trim().length < 2}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:bg-stone-300"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
