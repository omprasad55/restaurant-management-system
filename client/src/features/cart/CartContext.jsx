import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const STORAGE_KEY = 'tablebite_cart_v1';
const CartContext = createContext(null);

function makeLineKey(menuItemId, selectedOptions = []) {
  const optSig = [...selectedOptions]
    .sort((a, b) => a.groupName.localeCompare(b.groupName))
    .map((o) => `${o.groupName}:${o.choiceName}`)
    .join('|');
  return `${menuItemId}::${optSig}`;
}

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { tableToken: null, items: [] };
    const parsed = JSON.parse(raw);
    return {
      tableToken: parsed.tableToken || null,
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return { tableToken: null, items: [] };
  }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'SET_TABLE': {
      if (state.tableToken === action.tableToken) return state;
      return { tableToken: action.tableToken, items: [] };
    }
    case 'ADD_ITEM': {
      const { item, quantity = 1, selectedOptions = [] } = action.payload;
      const key = makeLineKey(item._id, selectedOptions);
      const existing = state.items.find((line) => line.lineKey === key);
      const optDelta = selectedOptions.reduce((sum, o) => sum + Number(o.priceDelta || 0), 0);
      const displayUnitPrice = Number(item.price) + optDelta;

      if (existing) {
        return {
          ...state,
          items: state.items.map((line) =>
            line.lineKey === key
              ? { ...line, quantity: Math.min(20, line.quantity + quantity) }
              : line
          ),
        };
      }

      return {
        ...state,
        items: [
          ...state.items,
          {
            lineKey: key,
            menuItemId: item._id,
            name: item.name,
            displayPrice: displayUnitPrice,
            imageUrl: item.imageUrl || '',
            quantity: Math.min(20, Math.max(1, quantity)),
            selectedOptions,
          },
        ],
      };
    }
    case 'UPDATE_QTY': {
      const { lineKey, quantity } = action.payload;
      if (quantity <= 0) {
        return { ...state, items: state.items.filter((line) => line.lineKey !== lineKey) };
      }
      return {
        ...state,
        items: state.items.map((line) =>
          line.lineKey === lineKey ? { ...line, quantity: Math.min(20, quantity) } : line
        ),
      };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((line) => line.lineKey !== action.lineKey) };
    case 'CLEAR':
      return { ...state, items: [] };
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const value = useMemo(() => {
    const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
    const estimatedSubtotal =
      Math.round(
        state.items.reduce((sum, i) => sum + Math.round(i.displayPrice * 100) * i.quantity, 0)
      ) / 100;

    return {
      tableToken: state.tableToken,
      items: state.items,
      itemCount,
      estimatedSubtotal,
      setTable: (tableToken) => dispatch({ type: 'SET_TABLE', tableToken }),
      addItem: (item, quantity = 1, selectedOptions = []) =>
        dispatch({ type: 'ADD_ITEM', payload: { item, quantity, selectedOptions } }),
      updateQty: (lineKey, quantity) =>
        dispatch({ type: 'UPDATE_QTY', payload: { lineKey, quantity } }),
      removeItem: (lineKey) => dispatch({ type: 'REMOVE_ITEM', lineKey }),
      clearCart: () => dispatch({ type: 'CLEAR' }),
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
