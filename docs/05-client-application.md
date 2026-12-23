# 05 — Client Application Documentation

## 5.1 Technology
Recommended:
- React with Vite.
- React Router DOM.
- Tailwind CSS.
- Axios (or native `fetch`; choose one).
- React Context + `useReducer` for cart and auth state; avoid adding Redux for this MVP.
- `react-hot-toast` or a similar toast library (optional).
- `lucide-react` for icons (optional).
- `qrcode.react` for displaying QR codes in admin.
- `zod` or `yup` only if client-side schema validation is useful; server validation remains mandatory.

## 5.2 Installation (client)
From repository root:
```bash
npm create vite@latest client -- --template react
cd client
npm install
npm install react-router-dom axios
npm install qrcode.react lucide-react
npm install -D tailwindcss @tailwindcss/vite
```

Tailwind setup changes over time. Follow the current official Tailwind + Vite setup for the installed major version. Do not mix Tailwind v3 configuration instructions with v4 packages. If using Tailwind v4, configure its Vite plugin and import Tailwind in the main CSS file.

## 5.3 Suggested folder structure
```text
client/
├── public/
│   ├── favicon.svg
│   └── images/
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   └── providers.jsx
│   ├── assets/
│   ├── components/
│   │   ├── common/        # Button, Input, Modal, Loader, EmptyState
│   │   ├── customer/      # MenuCard, CategoryTabs, CartItem
│   │   └── admin/         # AdminSidebar, AdminHeader, StatusBadge
│   ├── features/
│   │   ├── cart/
│   │   │   ├── CartContext.jsx
│   │   │   ├── cartReducer.js
│   │   │   └── cartStorage.js
│   │   └── auth/
│   │       └── AuthContext.jsx
│   ├── layouts/
│   │   ├── CustomerLayout.jsx
│   │   └── AdminLayout.jsx
│   ├── pages/
│   │   ├── customer/
│   │   │   ├── TableMenuPage.jsx
│   │   │   ├── MenuItemPage.jsx
│   │   │   ├── CartPage.jsx
│   │   │   ├── CheckoutPage.jsx
│   │   │   ├── OrderSuccessPage.jsx
│   │   │   └── TrackOrderPage.jsx
│   │   └── admin/
│   │       ├── AdminLoginPage.jsx
│   │       ├── DashboardPage.jsx
│   │       ├── MenuManagementPage.jsx
│   │       ├── CategoryManagementPage.jsx
│   │       ├── TableManagementPage.jsx
│   │       ├── OrdersPage.jsx
│   │       └── OrderDetailsPage.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── publicService.js
│   │   ├── orderService.js
│   │   ├── menuService.js
│   │   ├── categoryService.js
│   │   ├── tableService.js
│   │   └── authService.js
│   ├── hooks/
│   ├── utils/
│   │   ├── formatCurrency.js
│   │   └── constants.js
│   ├── styles/
│   ├── main.jsx
│   └── index.css
├── .env.example
└── package.json
```

## 5.4 Routes
| Route | Access | Page |
|---|---|---|
| `/menu/:tableToken` | Public QR | Menu for table |
| `/menu/:tableToken/item/:itemId` | Public QR | Item detail |
| `/menu/:tableToken/cart` | Public QR | Cart |
| `/menu/:tableToken/checkout` | Public QR | Checkout |
| `/order/success` | Public, with order result | Confirmation |
| `/order/track/:trackingToken` | Public tracking credential | Track status |
| `/admin/login` | Public | Admin login |
| `/admin` | Admin/staff | Dashboard |
| `/admin/menu` | Admin | Menu management |
| `/admin/categories` | Admin | Category management |
| `/admin/tables` | Admin | Table/QR management |
| `/admin/orders` | Admin/staff | Order queue |
| `/admin/orders/:orderId` | Admin/staff | Order details |

Guard admin routes in the UI for navigation experience, but always enforce access on the API.

## 5.5 Page and component inventory

### Customer pages
- `TableMenuPage`: validates table token through API; loads restaurant, categories and menu.
- `MenuItemPage`: shows selected item and permitted options.
- `CartPage`: lists cart lines, quantity controls, remove action and estimated total.
- `CheckoutPage`: customer name, note, order summary and submit button.
- `OrderSuccessPage`: order number, table and confirmed server total.
- `TrackOrderPage`: reads status using secure tracking token.

### Customer components
- `RestaurantHeader`
- `TableIndicator`
- `CategoryNavigation`
- `MenuItemCard`
- `AvailabilityLabel`
- `QuantitySelector`
- `AddToCartButton`
- `CartSummary`
- `CartItemRow`
- `CheckoutForm`
- `OrderStatusTimeline`
- `LoadingSkeleton`
- `ErrorState`
- `EmptyCart`

### Admin pages
- `AdminLoginPage`: sign-in form.
- `DashboardPage`: KPI cards and recent orders.
- `MenuManagementPage`: list, search, create/edit form, availability toggle.
- `CategoryManagementPage`: category CRUD.
- `TableManagementPage`: create/deactivate/regenerate QR and display QR.
- `OrdersPage`: filterable order queue.
- `OrderDetailsPage`: item snapshot, customer note, status action.

### Admin components
- `AdminSidebar`
- `AdminTopbar`
- `MetricCard`
- `DataTable`
- `MenuItemForm`
- `CategoryForm`
- `TableQrCard`
- `OrderCard`
- `OrderStatusBadge`
- `StatusSelect`
- `ConfirmDialog`
- `Pagination` (only if needed)

## 5.6 State management
Cart state shape:
```js
{
  tableToken: "opaque-token",
  items: [
    {
      menuItemId: "mongo-id",
      name: "Paneer Wrap",       // display snapshot only
      displayPrice: 120,         // estimate only; server recalculates
      quantity: 2,
      selectedOptions: []
    }
  ]
}
```
Recommended reducer actions:
- `ADD_ITEM`
- `INCREASE_QUANTITY`
- `DECREASE_QUANTITY`
- `REMOVE_ITEM`
- `CLEAR_CART`
- `RESTORE_CART`

When the table token changes, clear the old table's cart. Store only non-sensitive cart data in localStorage. Never use localStorage data to decide final order amount.

Auth state should represent loading/authenticated/user. Do not treat a decoded client JWT as proof of authorization; API validates every protected request.

## 5.7 API client
Create one Axios instance with:
- `baseURL` from `VITE_API_BASE_URL`.
- request timeout.
- credentials enabled if using cookie authentication (`withCredentials: true`).
- centralized handling for 401 and network errors.
Do not hardcode production URLs in multiple components.

## 5.8 UX requirements
- Mobile-first; test narrow screens around 360px wide.
- Keep cart access visible.
- Use readable food cards and compressed images.
- Provide loading, empty, success and error states.
- Disable submit while an order is being created.
- Use confirmation before destructive admin actions.
- Use labels and accessible form controls.
- Make status colors understandable without relying only on color.
