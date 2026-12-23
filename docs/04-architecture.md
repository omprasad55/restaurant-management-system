# 04 — System Architecture

## 4.1 Architecture style
A small modular monolith:
- React single-page application for customer and admin interfaces.
- Express REST API.
- MongoDB accessed through Mongoose.
- One deployable backend and one frontend.
- No microservices, message broker or separate kitchen service in MVP.

## 4.2 Logical architecture

```text
Customer browser / Admin browser
            |
            v
       React Client
  Pages / Components / State
            |
        HTTPS JSON
            |
            v
       Express API
 Routes → Middleware → Controllers
                    → Services
                    → Mongoose Models
            |
            v
          MongoDB
```

## 4.3 Module responsibilities

### Client modules
- `app`: application bootstrap and route definitions.
- `pages/customer`: QR menu, item details, cart, checkout, confirmation, tracking.
- `pages/admin`: login, dashboard, menu, categories, tables, orders.
- `components`: reusable UI, navigation, cards, forms, status badges, loaders.
- `features/cart`: cart state and calculations for display.
- `features/auth`: admin session state.
- `services`: API client and endpoint functions.
- `hooks`: reusable data-loading and responsive helpers.
- `utils`: currency formatting, validation helpers, constants.

### Server modules
- `config`: environment and database connection.
- `models`: Mongoose schemas.
- `routes`: URL-to-controller mapping.
- `controllers`: HTTP request/response handling.
- `services`: business logic such as order creation and price calculation.
- `middleware`: authentication, role checks, validation, error handling and rate limiting.
- `validators`: request schemas.
- `utils`: token generation, async wrapper, API errors and response helpers.
- `scripts`: seed initial admin and sample data.

## 4.4 Request lifecycle
1. Browser sends HTTPS request.
2. Express parses JSON and applies security middleware.
3. Route matches request.
4. Authentication middleware verifies admin token for protected routes.
5. Role middleware checks permission.
6. Validation middleware validates parameters/body.
7. Controller calls service.
8. Service applies business rules and accesses Mongoose models.
9. Controller returns standard JSON response.
10. Central error handler formats unexpected/known errors.

## 4.5 API response convention

Success:
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "orderNumber": "TB-2026-000123"
  }
}
```

Error:
```json
{
  "success": false,
  "message": "Some menu items are unavailable",
  "errors": [
    { "field": "items", "message": "Masala Dosa is currently unavailable" }
  ]
}
```

Do not expose stack traces, MongoDB internals or secrets in production responses.

## 4.6 Data flow ownership
- Client owns temporary presentation state: open modal, selected category, cart view.
- Server owns authoritative business data: prices, availability, table validity, order status and permissions.
- MongoDB persists restaurant data and orders.
- Local storage may retain a cart, but never admin credentials or payment data.
- Authentication token storage strategy must be chosen deliberately. Prefer secure, HttpOnly, SameSite cookies for production. If using bearer JWT in localStorage for a time-limited demo, document the XSS trade-off and never store secrets in source code.

## 4.7 Design principles
- Keep controllers thin.
- Put price calculation and status transitions in services.
- Use schema validation at the API boundary and Mongoose constraints at persistence.
- Avoid duplicating business rules in React.
- Keep order snapshots immutable after creation except for status and explicitly audited operational fields.
- Use indexes for frequently queried fields.
