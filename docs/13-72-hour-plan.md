# 13 — 72-Hour Execution Plan

This is a prioritised schedule, not a guarantee. Reserve time for testing and documentation. Stop adding features when the P0 flow is not stable.

## Phase 1 — Foundation (0–5 hours)
- Confirm project name, restaurant identity and scope.
- Create GitHub repository and folder structure.
- Install client/server dependencies.
- Connect MongoDB.
- Add health endpoint and environment configuration.
- Verify client can call API.

**Exit condition:** both apps run locally and server connects to MongoDB.

## Phase 2 — Database and backend core (5–16 hours)
- Create User, Table, Category, MenuItem and Order models.
- Add admin seed script and login.
- Add auth and role middleware.
- Add public table/menu endpoint.
- Add category/menu CRUD.
- Add table creation and QR token generation.
- Add input validation and central error handler.

**Exit condition:** Postman can log in, create menu data/table and retrieve public menu.

## Phase 3 — Order business logic (16–25 hours)
- Implement order creation service.
- Validate QR table token.
- Validate requested menu items and quantities.
- Calculate totals from database prices.
- Save order item snapshots.
- Add admin order list/detail/status endpoints.
- Test valid and invalid order cases.

**Exit condition:** Postman can create a valid order and retrieve it from admin endpoint.

## Phase 4 — Customer frontend (25–38 hours)
- Build mobile menu page.
- Build categories and menu cards.
- Implement cart state and persistence.
- Build cart and checkout.
- Submit order and display confirmation.
- Add loading, empty and error states.

**Exit condition:** a phone browser can complete a full order from a QR URL.

## Phase 5 — Admin frontend (38–49 hours)
- Build admin login.
- Build dashboard summary.
- Build menu/category CRUD.
- Build table management and QR display/download.
- Build order queue and order detail.
- Add status update controls.

**Exit condition:** staff can process a customer order from the dashboard.

## Phase 6 — Integration, security and testing (49–59 hours)
- Test all core acceptance cases.
- Fix mobile layout and API errors.
- Verify role restrictions.
- Test invalid QR, unavailable item and changed price.
- Check environment secrets and CORS.
- Capture screenshots and API evidence.

**Exit condition:** P0 end-to-end flow passes repeatedly.

## Phase 7 — Deployment and submission (59–72 hours)
- Deploy database, backend and frontend.
- Seed production admin and restaurant data.
- Generate final QR codes using production URL.
- Test live QR on a phone.
- Complete README and docs.
- Add screenshots/demo link.
- Complete Code0 activity log with truthful evidence.
- Review repository for secrets, unfinished files and broken instructions.

## Cut line if behind schedule
Keep, in this order:
1. QR validation and public menu.
2. Cart and server-validated order placement.
3. Admin login.
4. Admin order queue and status updates.
5. Basic menu management.
6. Table creation/QR generation.
7. Dashboard metrics.
8. Search, item options, tracking polling and visual polish.

Do not sacrifice server-side order validation or admin route protection to add animations or extra pages.
