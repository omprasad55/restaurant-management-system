# 02 — Functional Requirements

Priority labels:
- **P0:** Required for MVP.
- **P1:** Useful if time permits.
- **P2:** Future enhancement.

## 2.1 Customer application

### CF-01: QR entry (P0)
- Every active table has a public token in the readable form `Table#<number>` (for example, `Table#1`).
- QR encodes a URL such as `https://restaurant.example/menu/<tableToken>`.
- Customers can type the token manually instead of scanning the QR code.
- Client reads the token from the route and requests table/menu context from the API.
- Server checks token existence and `isActive`.
- Invalid/disabled token shows a friendly “This table link is unavailable” page.
- Table tokens identify tables and are not security credentials; do not rely on them to prove a customer's physical location.

### CF-02: Restaurant header (P0)
Display restaurant name, logo, address/short location, opening hours and contact details if configured. Do not promise ordering availability outside configured service hours unless the restaurant explicitly allows it.

### CF-03: Menu browsing (P0)
- Display active categories and active menu items.
- Each item shows name, image, short description and price.
- Show an unavailable label and disable Add to Cart when `isAvailable=false`.
- Category selection filters visible items.
- Search by item name is P1.

### CF-04: Item detail (P0/P1)
P0: item name, image, description and price.
P1: variants/add-ons such as size or toppings. If implemented, each option must have a server-defined price and allowed values. Do not accept arbitrary price values from the browser.

### CF-05: Cart (P0)
- Add item.
- Increase/decrease quantity.
- Remove item.
- Show line total and cart subtotal.
- Cart is associated with the current table token.
- Persist cart locally for refresh recovery (localStorage is acceptable for a non-sensitive cart).
- Clear cart after successful order.
- If menu price or availability changes before checkout, server uses current data and client must show updated pricing/errors.

### CF-06: Checkout (P0)
Collect only necessary information:
- Customer name (required, length-limited).
- Optional special instructions (length-limited).
- Table context (derived from verified token, not manually trusted).
- Payment method label: `PAY_AT_COUNTER` (MVP).
Show item list, quantity and total before final confirmation.
Prevent accidental duplicate submissions by disabling the submit button while request is pending. Server-side idempotency is a P1 enhancement.

### CF-07: Order confirmation (P0)
After successful submission:
- Display a human-friendly order number.
- Display table number.
- Display item summary and total.
- Display initial order status.
- Provide a tracking link/credential that is not easily guessable.

### CF-08: Order status view (P1)
Customer can reopen a tracking link to see status. Use a cryptographically random tracking token and store only its hash, or use an order number plus a verified secondary secret. Do not expose unrestricted order lookup by sequential MongoDB ID.
- Poll every 15–30 seconds only while tracking page is visible, or provide a refresh button for the simplest MVP.
- Stop polling when status is terminal (`SERVED`, `CANCELLED`) or page is hidden.

## 2.2 Admin application

### AF-01: Authentication (P0)
- Admin/staff login with email and password.
- Passwords stored as bcrypt hashes, never plain text.
- Protected routes require a valid session/token.
- Logout clears the session.
- No public admin registration. Seed the first admin through a controlled script or secure setup process.

### AF-02: Dashboard (P0)
Show:
- Orders received today.
- Orders currently pending/active.
- Completed orders today.
- Sales total for completed orders today.
- Recent orders.
Define the date boundary using the restaurant's configured timezone. For MVP, document the timezone assumption.

### AF-03: Category management (P0)
- List categories.
- Create category.
- Edit name/description/sort order/active state.
- Delete only when no menu item references it, or require reassignment first.
- Validate unique category names (case-insensitive if practical).

### AF-04: Menu management (P0)
- List/search menu items.
- Create item with name, description, price, category and image URL.
- Edit item.
- Toggle availability.
- Delete/archive item.
- Validate price is a finite positive number, name is required and category exists.
- Prefer archive (`isActive=false`) to hard deletion when historical reporting matters.

### AF-05: Table management (P0)
- Create table with a display number/name.
- Generate the readable token from the unique table number.
- View/download/print QR code.
- Activate/deactivate table.
- Refresh/download the QR code when needed; since its token is the table number, previous QR copies remain valid until the table is deactivated or renumbered.
- Do not permit duplicate active table numbers.

### AF-06: Order management (P0)
- View orders newest first.
- Filter by status and date.
- View order details and table.
- Update status only through allowed transitions.
- Display customer name, note, items, quantities and order total.
- Do not edit historical item prices through menu management.

### AF-07: Staff management (P1)
Admin can create/deactivate staff accounts and assign roles. Do not allow staff to create another admin unless explicitly authorized.

## 2.3 Business rules
1. A new order starts with status `PENDING`.
2. Only active tables can create orders.
3. Only active, available menu items can be ordered.
4. Quantity must be an integer in the configured range (e.g. 1–20 per line).
5. Server calculates line totals and grand total.
6. The browser's displayed total is informational; server total is authoritative.
7. Order item snapshots preserve name and unit price at order time.
8. An order's table is derived from the verified QR token.
9. A menu item cannot be ordered if unavailable at checkout, even if it was in a previously opened menu.
10. Status transitions must be validated by the server.
11. Deactivated tables cannot create new orders, but existing orders remain readable to authorized staff.
12. Cancellation policy should be decided by the restaurant; MVP can allow cancellation only before preparation, by staff/admin.

## 2.4 Status model
Recommended statuses:
`PENDING → ACCEPTED → PREPARING → READY → SERVED`

Optional cancellation:
`PENDING → CANCELLED`
`ACCEPTED → CANCELLED` only if restaurant policy permits.

Do not allow arbitrary jumps such as `PENDING → SERVED`.

## 2.5 Non-functional requirements
- Mobile-first responsive design.
- Clear feedback for network/API errors.
- Server-side validation for all write operations.
- Password hashing and role checks.
- Environment secrets never committed.
- Consistent JSON error format.
- Basic automated tests for pricing, validation and status transitions.
- Logs must not include passwords, JWTs or tracking secrets.
