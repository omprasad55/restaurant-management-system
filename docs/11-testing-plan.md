# 11 — Testing Plan

## 11.1 Test layers
1. Unit tests: price calculation, quantity validation, status transitions, token helpers.
2. API integration tests: endpoint status codes, validation, database writes and authorization.
3. Component tests: cart interactions, forms and loading/error states.
4. Manual end-to-end tests: scan QR on a real phone, order, process from admin dashboard.
5. Regression tests: rerun core ordering flow after changes.

## 11.2 Critical test cases

### QR and menu
- Valid active token returns menu and correct table label.
- Unknown token returns 404.
- Deactivated table returns 410.
- Inactive menu item does not appear in public menu.
- Unavailable item cannot be ordered.

### Cart and order
- Add same item twice increments quantity or creates a consistent line.
- Quantity cannot be zero, negative, fractional or above limit.
- Empty cart cannot be submitted.
- Invalid menu item ID is rejected.
- Client-submitted fake price/total is ignored.
- Price changes between menu load and checkout are reflected/rejected safely.
- Order stores item name and price snapshots.
- Successful order appears in admin queue.
- Repeated submit does not create duplicate orders where idempotency is implemented.

### Authentication and permissions
- Correct admin credentials work.
- Wrong password fails.
- Inactive user cannot log in.
- Unauthenticated admin request returns 401.
- Staff cannot access admin-only table or staff-management endpoints.
- Customer cannot call admin APIs.

### Menu and categories
- Admin can create/edit item.
- Negative/invalid price is rejected.
- Missing category is rejected.
- Duplicate category behavior is consistent.
- Category in use cannot be deleted without reassignment/archive.
- Availability toggle changes public menu behavior.

### Order status
- Valid transition succeeds.
- Invalid jump (e.g. PENDING to SERVED) returns 409.
- Customer tracking response reveals status but not private admin/customer data.

## 11.3 Manual test script
1. Seed admin and sample data.
2. Log in as admin.
3. Create Table 01 and generate QR.
4. Scan QR using a phone on the same network or open its URL.
5. Confirm menu shows Table 01.
6. Add two different items to cart.
7. Change quantity and remove one item; verify total.
8. Place order with customer name.
9. Confirm server total and order number.
10. Open admin order queue.
11. Confirm table, items, quantities and total.
12. Update status Pending → Accepted → Preparing → Ready → Served.
13. Confirm customer tracking view updates.
14. Mark one item unavailable and confirm it cannot be ordered.
15. Attempt order using invalid/deactivated QR and confirm rejection.

## 11.4 Evidence to capture
- Customer menu on mobile.
- Cart showing item quantities and total.
- Successful order confirmation with table label.
- Admin dashboard.
- Menu management form/list.
- Order queue and order detail/status.
- Postman request/response for order creation and a rejected invalid order.
- MongoDB order document with item snapshots (hide secrets and personal data).

## 11.5 Definition of done
A feature is not complete merely because its page renders. It is complete when:
- Valid input works.
- Invalid input is rejected.
- Loading and error states exist.
- API and database behavior are verified.
- Relevant authorization is tested.
- The developer can explain the code and business rule.
