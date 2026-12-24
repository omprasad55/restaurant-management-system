# TableBite — Restaurant Ordering and Management

## 1. Project name and description

TableBite is a single-restaurant, dine-in ordering and management system built with MongoDB, Express, React, and Node.js. It lets customers browse the menu and order from their table, while restaurant staff handle incoming orders in a protected dashboard.

The project aims to reduce reliance on paper menus and manual order taking. Customers can order as guests; the server verifies table and menu data and calculates order totals. Staff manage order progress, with payment handled at the counter.

## 2. Features and functionality

### Customer ordering
- Open the menu by scanning a table QR code or entering a readable table token such as `Table#1`.
- Browse menu categories, item details, prices, and availability.
- Add items to a table-specific cart, change quantities, and review the total.
- Submit an order with a name and optional note. Payment is collected at the counter.
- View an order confirmation and use its tracking link to check order status.

### Admin and staff dashboard
- Sign in to a role-protected dashboard.
- View order activity and dashboard summaries.
- Create, edit, search, categorize, and archive menu items; update item availability.
- Create and manage menu categories.
- Create tables, download their QR codes, and activate or deactivate tables.
- View and update orders through the allowed status workflow.
- Admins can manage staff accounts; staff have access to order workflows.

### Server safeguards
- Validate requests, table state, item availability, quantities, and selected options.
- Calculate prices from current database values rather than trusting client totals.
- Keep order item and price snapshots for historical records.
- Hash account passwords and tracking/table tokens at rest; protect admin routes and rate-limit public endpoints.

## Typical workflow

1. An admin signs in and creates categories and menu items.
2. The admin creates tables and prints their QR codes.
3. A customer scans a QR code or enters its table token on the home page.
4. The customer adds items to the cart and submits an order.
5. Staff view the order in the dashboard and update its status as it is prepared.
6. The customer checks progress using the tracking link.

Table tokens such as `Table#1` are intentionally easy to read and are **identifiers, not secrets**. Deactivating a table prevents new orders from being placed for it.

## 3. Technologies used

- **Client:** React, Vite, React Router, Tailwind CSS
- **API:** Node.js, Express, Mongoose, Zod
- **Database:** MongoDB (local or Atlas)
- **Authentication:** bcrypt password hashing, JWT sessions in HTTP-only cookies, and role-based authorization

## 4. Application architecture

The application is a modular monolith with a React single-page application, an Express REST API, and a MongoDB database.

```text
Customer or admin browser
          |
          v
 React client (pages, state, API client)
          |
      JSON over HTTP
          |
          v
 Express API (routes, middleware, controllers)
          |
       Services
          |
    Mongoose models
          |
          v
       MongoDB
```

The client handles presentation, navigation, and temporary cart state. The server owns authoritative data and business rules such as table validation, availability, pricing, order status transitions, and authorization. See [the architecture documentation](docs/04-architecture.md) for module responsibilities and request flow.

## Prerequisites

- Node.js and npm
- MongoDB running locally or a MongoDB Atlas connection string
- Git (if cloning the repository)

Check your installations:

```bash
node --version
npm --version
```

## 5. Setup and installation

### 1. Get the project

```bash
git clone https://github.com/omprasad55/restaurant-management-system.git
cd restaurant-management-system
```

If you already have the project, start from its repository root.

### 2. Configure the server

Install server dependencies:

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory and set the following values. Use your own MongoDB URI and a private JWT secret; never commit `.env`.

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/tablebite
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-your-own-secret-of-at-least-32-characters
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-with-a-password-of-at-least-8-characters
RESTAURANT_NAME=TableBite Cafe
RESTAURANT_CURRENCY=INR
RESTAURANT_TIMEZONE=Asia/Kolkata
```

For MongoDB Atlas, replace `MONGODB_URI` with your connection string and configure the required network access. The server also accepts `MONGO_URI`. Optional restaurant settings include `RESTAURANT_ADDRESS`, `RESTAURANT_HOURS`, and `RESTAURANT_CONTACT`.

Create the initial admin and optional demo data from the `server` directory:

```bash
node src/scripts/seedAdmin.js
node src/scripts/seedDemoData.js
```

The demo script creates sample categories, menu items, and Tables 1–3 if they do not already exist.

### 3. Configure the client

From the repository root, open a second terminal and run:

```bash
cd client
npm install
```

Create `client/.env` with the API base URL:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

The same value is provided in [`client/.env.example`](client/.env.example). Client environment variables are visible to browsers; do not put passwords, JWT secrets, or other secrets there.

## 6. Run the application

Run the API and client in separate terminals.

**Terminal 1 — API:**

```bash
cd server
npm run dev
```

The API listens on `http://localhost:5000`. Its health endpoint is [`http://localhost:5000/api/v1/health`](http://localhost:5000/api/v1/health).

**Terminal 2 — client:**

```bash
cd client
npm run dev
```

Vite prints the client URL, normally `http://localhost:5173`.

## 7. How to use

1. Open the client and sign in at `/admin/login` with the credentials configured in `server/.env`.
2. In **Categories**, create the categories used by your menu.
3. In **Menu**, add items and assign each one to a category. Update availability when an item cannot be ordered.
4. In **Tables & QR**, create a table and download its QR code. A customer can also enter its token (for example, `Table#1`) from the home page.
5. Open the table URL on a customer device, add items to the cart, and submit an order.
6. Open **Orders** in the dashboard to review the order and advance it through the available statuses.

The order workflow is `PENDING → ACCEPTED → PREPARING → READY → SERVED`, with cancellation permitted only for allowed transitions. Payment is recorded at the counter; no online payment gateway is included.

### Useful commands

Run backend unit tests from the repository root:

```bash
cd server
node --test tests/backend.test.js
```

Build or lint the client:

```bash
cd client
npm run build
npm run lint
```

### API overview

The API is rooted at `/api/v1`.

| Area | Example endpoints |
|---|---|
| Health | `GET /health` |
| Authentication | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| Customer menu and orders | `GET /public/tables/:tableToken/menu`, `POST /public/orders`, `GET /public/orders/track/:trackingToken` |
| Dashboard | `GET /admin/dashboard` |
| Menu and categories | `/admin/menu`, `/admin/categories` |
| Tables | `/admin/tables` |
| Orders and staff | `/admin/orders`, `/admin/staff` |

Admin endpoints require authentication and the appropriate role. See the API specification for request formats, full endpoint details, and error behavior.

## 8. AI development experience — Code0

Code0 was used as a development assistant to inspect the project and support implementation of the client and its customer and admin workflows. It was also used to review the application as a whole. The development work was organized into the following specific tasks:

## 9. Specific Code0 development tasks

1. **Inspect the backend:** Used Code0 to review the existing server structure and understand the backend.
2. **Initialize the frontend:** Used Code0 to set up the React client and its initial application structure.
3. **Build the customer experience:** Used Code0 while building the customer-facing menu, food details, and shopping cart.
4. **Implement checkout:** Used Code0 while developing checkout and the order confirmation flow.
5. **Build and review admin functionality:** Used Code0 for menu and category management and a complete application audit.

Keep the Code0 activity log in [docs/14-code0-activity-log.md](docs/14-code0-activity-log.md) accurate with the prompts, changes, checks, and outcomes from your actual development sessions. Do not report checks or results that were not performed.

## Documentation

The [`docs/`](docs/README.md) directory contains the detailed project documentation:

- [Project overview and scope](docs/01-project-overview.md)
- [Functional requirements](docs/02-functional-requirements.md)
- [User flows](docs/03-user-flows.md)
- [Architecture](docs/04-architecture.md)
- [Client application](docs/05-client-application.md)
- [Server application](docs/06-server-application.md)
- [Database design](docs/07-database-design.md)
- [API specification](docs/08-api-specification.md)
- [Installation and configuration](docs/09-installation-and-configuration.md)
- [Security and validation](docs/10-security-and-validation.md)
- [Testing plan](docs/11-testing-plan.md)
- [Deployment](docs/12-deployment.md)
- [72-hour execution plan](docs/13-72-hour-plan.md)
- [Code0 activity log](docs/14-code0-activity-log.md)
- [Troubleshooting and viva preparation](docs/15-viva-and-troubleshooting.md)

## Current scope and limitations

- One restaurant; no multi-restaurant or delivery workflows.
- Guest customer checkout; staff and admins use authenticated accounts.
- Payment is handled at the counter; card/UPI processing is not included.
- Table tokens identify tables but do not prove a customer is physically present.
- Menu images are supplied as URLs; file uploads and inventory management are not included.
