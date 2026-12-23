# 01 — Project Overview

## 1.1 Project title
**QR-Based Restaurant Ordering and Management System**

Working brand: **TableBite**. The name, logo, colors, menu and restaurant details are configurable placeholders.

## 1.2 Problem statement
In a dine-in restaurant, customers may wait for a physical menu or staff member before placing an order. Staff may need to write orders manually and transfer them to the kitchen. This can cause delays, misunderstandings and avoidable manual work.

The proposed system lets a customer scan a QR code attached to their table, view the restaurant's current menu on a phone, add items to a cart and submit an order. The restaurant team views the order in a protected dashboard and updates its progress.

## 1.3 Project objectives
- Provide a mobile-friendly digital menu.
- Associate every dine-in order with a verified restaurant table.
- Let customers review items and totals before submission.
- Let authorized staff maintain menu items and availability.
- Centralize incoming orders and their statuses.
- Store order records in MongoDB for later review and basic sales summaries.
- Demonstrate a complete MERN application with validation, error handling and tests.

## 1.4 Stakeholders and roles

| Role | Access |
|---|---|
| Customer | Public menu, cart, place order, view order confirmation/status using an order tracking credential |
| Admin | All staff features plus manage staff accounts, categories, menu and tables |
| Staff | View orders, inspect order details and update permitted order statuses |

For the smallest MVP, a single `admin` role can perform all dashboard tasks. Add `staff` only if time permits.

## 1.5 Scope

### In scope — MVP
- One restaurant configuration.
- Table records and unique QR tokens.
- Public QR landing/menu page.
- Menu categories and menu item details.
- Availability status.
- Cart with quantity changes and item removal.
- Guest checkout with customer name and optional special note.
- Server-side price calculation.
- Order creation linked to a table.
- Admin login/logout and protected dashboard.
- Category and menu CRUD.
- Order list, order detail and status update.
- Basic dashboard counts and sales totals.
- Responsive layout, validation and useful error messages.
- README, screenshots, tests and Code0 activity evidence.

### Out of scope — first submission
- Multi-restaurant marketplace.
- Customer registration and profiles.
- Online card/UPI payment gateway.
- Delivery address and delivery fleet management.
- GPS tracking.
- Coupons, loyalty points and complex tax configuration.
- Kitchen display hardware integration.
- Multi-language translation management.
- Real-time WebSocket notifications.
- Inventory deduction and supplier purchasing.

These can be listed as future enhancements, but should not be started until the MVP is complete.

## 1.6 Assumptions
- The restaurant has one physical location.
- A customer is physically present at a table to use its QR code.
- Staff have a phone, tablet or computer to open the dashboard.
- The restaurant accepts payment separately at the counter.
- Restaurant menu images are supplied by the project owner or use safe placeholder assets.
- One currency is configured for the restaurant. Use INR if the chosen restaurant is in India.
- The restaurant's legal tax/pricing requirements must be confirmed before real-world use.

## 1.7 Success criteria / acceptance
The MVP is acceptable when:
1. An active table QR URL opens the correct menu and table context.
2. An invalid or disabled table token cannot submit an order.
3. Customer can add, update and remove cart items.
4. Customer sees a subtotal/total before submitting.
5. Server recalculates prices and rejects unavailable/invalid items.
6. A successful order appears in MongoDB and the admin order queue.
7. The order contains the correct table, item snapshots, quantities and total.
8. Admin can add/edit/delete menu items and categories subject to safe deletion rules.
9. Admin can toggle item availability.
10. Authorized staff can update valid order statuses; unauthorized requests are rejected.
11. The app displays understandable loading, empty, success and error states.
12. README setup steps work on a clean development machine.

## 1.8 Key quality attributes
- **Usability:** Large touch targets and clear text on mobile.
- **Reliability:** Server validates all important business rules.
- **Security:** Admin endpoints are protected; passwords are hashed.
- **Maintainability:** Route/controller/service/model separation.
- **Performance:** Menu endpoints are paginated only if the menu becomes large; use image optimization.
- **Accessibility:** Semantic HTML, labels, keyboard focus and sufficient contrast.
