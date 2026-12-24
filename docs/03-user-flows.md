# 03 — User Journeys and Workflows

## 3.1 Customer order journey

1. Customer scans a QR code at a table.
2. Phone opens `/menu/:tableToken`.
3. React requests `GET /api/v1/public/tables/:tableToken/menu`.
4. Server validates token and active table.
5. Server returns restaurant information, table display number, categories and available menu items.
6. Customer browses categories and adds items to cart.
7. Cart state stores item IDs, selected options and quantities; it does not treat stored prices as authoritative.
8. Customer opens cart and reviews the estimated total.
9. Customer enters their name and optional note.
10. React sends `POST /api/v1/public/orders` with table token and item selections.
11. Server validates request, table, menu items, availability, quantities and options.
12. Server fetches current menu prices and calculates totals.
13. Server creates order with item snapshots and `PENDING` status.
14. API returns order number, tracking credential and server-calculated total.
15. React clears cart and displays confirmation.
16. Customer can view status using the tracking link if P1 tracking is implemented.

## 3.2 Admin menu journey
1. Admin opens `/admin/login`.
2. Admin submits credentials.
3. Server verifies password hash and returns authenticated session/token.
4. Admin opens dashboard.
5. Admin opens Menu.
6. Admin creates/edits a category or item.
7. Server validates data and saves MongoDB record.
8. Public menu reflects the update on the next fetch/refresh.

## 3.3 Admin table/QR journey
1. Admin opens Tables.
2. Admin creates a table with a display label, e.g. `Table 04`.
3. Server creates a readable token such as `Table#4`.
4. Client requests/receives the QR URL and renders a QR image.
5. Admin downloads or prints the QR.
6. Admin can refresh the QR image; its readable token remains the same. Deactivating the table blocks all QR copies and manual token entry.

## 3.4 Admin order journey
1. Staff opens Orders.
2. Client requests order list, optionally filtered by status.
3. Staff opens an order and checks table, items and notes.
4. Staff selects the next permitted status.
5. Server validates the transition and updates the order.
6. Customer tracking view sees the new status on refresh/poll.

## 3.5 High-level sequence

```mermaid
sequenceDiagram
    participant C as Customer Phone
    participant R as React Client
    participant A as Express API
    participant D as MongoDB
    participant S as Staff Dashboard

    C->>R: Scan table QR URL
    R->>A: GET table/menu using token
    A->>D: Find active table + menu
    D-->>A: Table and menu data
    A-->>R: Menu response
    R-->>C: Render menu
    C->>R: Add items and checkout
    R->>A: POST order selections + table token
    A->>D: Validate table and current menu prices
    A->>A: Calculate authoritative total
    A->>D: Save order
    D-->>A: Saved order
    A-->>R: Order number + tracking credential
    R-->>C: Confirmation
    S->>A: GET admin orders
    A->>D: Read orders
    D-->>A: Order list
    A-->>S: Orders
    S->>A: PATCH order status
    A->>D: Validate transition + update
```

## 3.6 Cart and checkout edge cases
- Menu item becomes unavailable after it is added to cart: checkout rejects it and identifies the item.
- Menu price changes: server returns updated price/total information; ask customer to review and submit again.
- Table becomes inactive: reject checkout and show staff assistance message.
- Network failure: preserve cart and allow retry; avoid creating duplicate orders on repeated clicks.
- Empty cart: disable checkout.
- Quantity exceeds maximum: reject and show a useful message.
- Category is deleted: menu item must be reassigned or archived first.

## 3.7 Order status transitions

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> ACCEPTED
    PENDING --> CANCELLED
    ACCEPTED --> PREPARING
    ACCEPTED --> CANCELLED
    PREPARING --> READY
    READY --> SERVED
    CANCELLED --> [*]
    SERVED --> [*]
```

The backend must enforce these transitions; hiding buttons in React alone is not security.
