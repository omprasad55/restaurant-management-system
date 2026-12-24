import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { fetchTableMenu } from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { useCart } from '../../features/cart/CartContext.jsx';
import { formatCurrency } from '../../utils/format.js';
import { AlertBox, Spinner } from '../../components/UI.jsx';

export function MenuItemPage() {
  const { tableToken, itemId } = useParams();
  const navigate = useNavigate();
  const { setTable, addItem } = useCart();

  const [item, setItem] = useState(null);
  const [currency, setCurrency] = useState('INR');
  const [quantity, setQuantity] = useState(1);
  const [selections, setSelections] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setTable(tableToken);
    fetchTableMenu(tableToken)
      .then((res) => {
        if (!active) return;
        setCurrency(res.restaurant.currency);
        const found = res.items.find((i) => i._id === itemId);
        if (!found) {
          setError('Menu item not found.');
          return;
        }
        setItem(found);
        const defaults = {};
        for (const group of found.optionGroups || []) {
          if (group.required && group.choices.length > 0) {
            defaults[group.name] = group.choices[0].name;
          }
        }
        setSelections(defaults);
      })
      .catch((err) => active && setError(extractErrorMessage(err)))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [tableToken, itemId, setTable]);

  if (loading) return <Spinner text="Loading item..." />;
  if (error || !item) {
    return (
      <div className="max-w-xl mx-auto p-4 space-y-4">
        <AlertBox message={error || 'Item not found.'} />
        <Link to={`/menu/${encodeURIComponent(tableToken)}`} className="text-sm text-amber-700">
          ← Back to menu
        </Link>
      </div>
    );
  }

  const selectedOptions = Object.entries(selections)
    .filter(([, choiceName]) => Boolean(choiceName))
    .map(([groupName, choiceName]) => {
      const group = (item.optionGroups || []).find((g) => g.name === groupName);
      const choice = group?.choices.find((c) => c.name === choiceName);
      return {
        groupName,
        choiceName,
        priceDelta: choice?.priceDelta || 0,
      };
    });

  const delta = selectedOptions.reduce((sum, o) => sum + Number(o.priceDelta || 0), 0);
  const unitPrice = Number(item.price) + delta;

  const handleAdd = () => {
    addItem(item, quantity, selectedOptions);
    navigate(`/menu/${encodeURIComponent(tableToken)}`);
  };

  return (
    <div className="min-h-screen bg-stone-50 p-4">
      <div className="max-w-xl mx-auto space-y-4">
        <Link
          to={`/menu/${encodeURIComponent(tableToken)}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to menu
        </Link>

        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          {item.imageUrl && (
            <img src={item.imageUrl} alt={item.name} className="w-full h-56 object-cover bg-stone-100" />
          )}
          <div className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-xl font-bold text-stone-900">{item.name}</h1>
                {item.description && <p className="text-sm text-stone-500 mt-1">{item.description}</p>}
              </div>
              <span className="text-lg font-bold text-stone-900 shrink-0">
                {formatCurrency(item.price, currency)}
              </span>
            </div>

            {item.optionGroups?.map((group) => (
              <div key={group.name} className="border-t border-stone-100 pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-stone-800">{group.name}</h2>
                  <span className="text-xs text-stone-500">
                    {group.required ? 'Required' : 'Optional'}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {group.choices.map((choice) => {
                    const checked = selections[group.name] === choice.name;
                    return (
                      <label
                        key={choice.name}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm cursor-pointer ${
                          checked ? 'border-amber-500 bg-amber-50' : 'border-stone-200'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={group.name}
                            checked={checked}
                            onChange={() =>
                              setSelections((prev) => ({ ...prev, [group.name]: choice.name }))
                            }
                            className="accent-amber-600"
                          />
                          {choice.name}
                        </span>
                        <span className="text-xs text-stone-600">
                          {choice.priceDelta > 0
                            ? `+${formatCurrency(choice.priceDelta, currency)}`
                            : 'Included'}
                        </span>
                      </label>
                    );
                  })}
                  {!group.required && selections[group.name] && (
                    <button
                      type="button"
                      onClick={() =>
                        setSelections((prev) => {
                          const next = { ...prev };
                          delete next[group.name];
                          return next;
                        })
                      }
                      className="text-xs text-stone-500 hover:underline"
                    >
                      Clear selection
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between pt-3 border-t border-stone-100">
              <div className="flex items-center gap-2 border border-stone-200 rounded-lg p-1">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-1.5 rounded hover:bg-stone-100"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center text-sm font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="p-1.5 rounded hover:bg-stone-100"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                disabled={!item.isAvailable}
                onClick={handleAdd}
                className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:bg-stone-300"
              >
                {item.isAvailable
                  ? `Add • ${formatCurrency(unitPrice * quantity, currency)}`
                  : 'Unavailable'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
