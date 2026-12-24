# 08 — REST API Specification

Base path: `/api/v1`  
Content type: `application/json`  
Authentication: protected admin/staff routes use secure session cookie or bearer token. Pick one consistently.

## 8.1 Public endpoints

### GET `/public/tables/:tableToken/menu`
Purpose: validate QR token and return restaurant/menu data.
Success data:
```json
{
  "table": { "label": "Table 01" },
  "restaurant": { "name": "TableBite Cafe", "currency": "INR" },
  "categories": [],
  "items": []
}
```
Errors: 404 invalid token; 410 inactive table; 500 server error.

### POST `/public/orders`
Request:
```json
{
  "tableToken": "Table#1",
  "customer": {
    "name": "Aarav",
    "note": "Less spicy, please"
  },
  "items": [
    { "menuItemId": "665...", "quantity": 2, "selectedOptions": [] }
  ],
  "paymentMethod": "PAY_AT_COUNTER"
}
```
Do not accept `total`, `subtotal`, `unitPrice` or `lineTotal` as authoritative input.
Success:
```json
{
  "success": true,
  "message": "Order placed",
  "data": {
    "orderNumber": "TB-2026-000123",
    "trackingToken": "returned-once-only-secret",
    "tableLabel": "Table 01",
    "status": "PENDING",
    "total": 240,
    "currency": "INR"
  }
}
```
The raw tracking token is returned only to the customer once; store only its hash.

### GET `/public/orders/track/:trackingToken`
Returns limited status data only:
```json
{
  "orderNumber": "TB-2026-000123",
  "tableLabel": "Table 01",
  "status": "PREPARING",
  "updatedAt": "ISO_DATE"
}
```
Never return customer phone/email, full internal notes or admin-only data from public tracking.

## 8.2 Authentication endpoints

### POST `/auth/login`
Request: `{ "email": "...", "password": "..." }`
Response: authenticated user profile; session cookie or token according to selected auth design.
Errors: 400 validation; 401 invalid credentials; 403 inactive account; 429 rate limited.

### POST `/auth/logout`
Clears cookie/session if cookie-based auth is used.

### GET `/auth/me`
Returns current authenticated user profile without password hash.

## 8.3 Admin dashboard

### GET `/admin/dashboard`
Returns today's order counts, active orders, completed sales and recent orders. Requires admin/staff.

## 8.4 Categories — admin only
- `GET /admin/categories`
- `POST /admin/categories`
- `PATCH /admin/categories/:categoryId`
- `DELETE /admin/categories/:categoryId`

Create body:
```json
{ "name": "Beverages", "description": "Hot and cold drinks", "sortOrder": 3 }
```
Deletion returns 409 if menu items still reference category unless the service supports reassignment.

## 8.5 Menu — admin only
- `GET /admin/menu?search=&category=&availability=`
- `POST /admin/menu`
- `GET /admin/menu/:itemId`
- `PATCH /admin/menu/:itemId`
- `PATCH /admin/menu/:itemId/availability`
- `DELETE /admin/menu/:itemId` (prefer archive)

Create body:
```json
{
  "name": "Paneer Wrap",
  "description": "Grilled paneer with vegetables",
  "price": 120,
  "categoryId": "665...",
  "imageUrl": "https://example.com/paneer-wrap.jpg",
  "isAvailable": true
}
```

## 8.6 Tables — admin only
- `GET /admin/tables`
- `POST /admin/tables`
- `PATCH /admin/tables/:tableId`
- `POST /admin/tables/:tableId/regenerate-qr`
- `PATCH /admin/tables/:tableId/active`

The response contains a public URL and a readable token such as `Table#1`. Refreshing a QR does not change the token or invalidate earlier QR copies; deactivate or renumber the table to stop its current token from resolving. Do not return stored token hashes.

## 8.7 Orders — admin/staff
- `GET /admin/orders?status=PENDING&page=1&limit=20`
- `GET /admin/orders/:orderId`
- `PATCH /admin/orders/:orderId/status`
- `PATCH /admin/orders/:orderId/payment-status` (P1 if recording counter payment)

Status request:
```json
{ "status": "ACCEPTED" }
```
Invalid transitions return 409.

## 8.8 HTTP status guidance
| Status | Meaning |
|---|---|
| 200 | Read/update succeeded |
| 201 | Resource/order created |
| 400 | Invalid input |
| 401 | Missing/invalid authentication |
| 403 | Authenticated but insufficient permission |
| 404 | Resource not found |
| 409 | Business conflict (duplicate, invalid transition, category in use) |
| 410 | QR table is deactivated |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |

## 8.9 API implementation notes
- Validate MongoDB IDs before querying.
- Paginate admin order lists.
- Allowlist sort/filter fields; never pass arbitrary client query objects directly to MongoDB.
- Use projection to omit secrets.
- Validate image URLs and string lengths.
- Add request size limits.
- CORS must allow only the deployed client origin in production.
- Add idempotency keys for order creation if time permits.
