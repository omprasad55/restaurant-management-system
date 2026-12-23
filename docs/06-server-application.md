# 06 — Server Application Documentation

## 6.1 Technology and packages
Runtime:
- Node.js LTS.
- Express.
- MongoDB Atlas or local MongoDB.
- Mongoose.

Recommended production dependencies:
- `express`: HTTP server and routing.
- `mongoose`: MongoDB object modelling.
- `cors`: allow the configured client origin.
- `dotenv`: environment configuration.
- `helmet`: common HTTP security headers.
- `express-rate-limit`: limit login/order abuse.
- `bcryptjs` (or `bcrypt`): password hashing.
- `jsonwebtoken`: signed admin access tokens if JWT is selected.
- `cookie-parser`: if using cookie-based auth.
- `zod`: request validation.
- `qrcode`: generate QR code PNG/SVG if generated on server. Alternative: use `qrcode.react` client-side from the server-provided URL.
- `morgan`: development HTTP request logging.
- `compression`: response compression (optional).

Development dependencies:
- `nodemon`: restart server on file changes.
- `jest` or `vitest`: test runner.
- `supertest`: HTTP integration tests.

Choose one validation/test approach rather than installing every alternative.

## 6.2 Installation
```bash
mkdir server
cd server
npm init -y
npm install express mongoose cors dotenv helmet express-rate-limit bcryptjs jsonwebtoken cookie-parser zod morgan
npm install -D nodemon jest supertest
```

Add scripts to `package.json`:
```json
{
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "test": "jest --runInBand"
  }
}
```
If using Vitest, change the test script and configuration accordingly.

## 6.3 Suggested structure
```text
server/
├── src/
│   ├── config/
│   │   ├── db.js
│   │   └── env.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Table.js
│   │   ├── Category.js
│   │   ├── MenuItem.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── index.js
│   │   ├── auth.routes.js
│   │   ├── public.routes.js
│   │   ├── menu.routes.js
│   │   ├── category.routes.js
│   │   ├── table.routes.js
│   │   ├── order.routes.js
│   │   └── dashboard.routes.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── public.controller.js
│   │   ├── menu.controller.js
│   │   ├── category.controller.js
│   │   ├── table.controller.js
│   │   ├── order.controller.js
│   │   └── dashboard.controller.js
│   ├── services/
│   │   ├── order.service.js
│   │   ├── pricing.service.js
│   │   ├── table.service.js
│   │   └── order-status.service.js
│   ├── middleware/
│   │   ├── authenticate.js
│   │   ├── authorize.js
│   │   ├── validate.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── validators/
│   │   ├── auth.schemas.js
│   │   ├── menu.schemas.js
│   │   ├── table.schemas.js
│   │   └── order.schemas.js
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── asyncHandler.js
│   │   ├── generateToken.js
│   │   └── response.js
│   ├── scripts/
│   │   ├── seedAdmin.js
│   │   └── seedDemoData.js
│   ├── app.js
│   └── server.js
├── tests/
├── .env.example
└── package.json
```

## 6.4 Server bootstrap
- `server.js`: load environment, connect database, start listening.
- `app.js`: create Express app, register middleware, routes and error handlers.
- `db.js`: establish Mongoose connection and handle connection failure.
- Do not start listening before the database connection succeeds if the API requires MongoDB.

## 6.5 Controllers vs services
Controller responsibilities:
- Read validated params/body.
- Call service.
- Set HTTP status and JSON response.

Service responsibilities:
- Apply business rules.
- Read/write models.
- Calculate prices.
- Validate order status transitions.
- Generate table/tracking tokens.

Example order service pseudo-flow:
```text
createOrder(input):
  find active table using input.tableToken
  reject if table missing/inactive
  validate customer name and item list
  fetch all requested menu items from database
  reject missing/inactive/unavailable items
  validate each quantity and option
  calculate line totals from database prices
  calculate final total on server
  create immutable item snapshots
  create order with PENDING status
  return safe order confirmation data
```

## 6.6 Error handling
Use one central error middleware. Known validation errors should return 400; unauthenticated 401; forbidden 403; missing resource 404; duplicate conflict 409; unexpected server error 500. Never send stack traces in production.

## 6.7 Uploads and images
For the fastest MVP, store image URLs rather than implementing file upload. Use trusted hosted image URLs or a service such as Cloudinary only if image upload is truly needed. If uploads are added, validate MIME type and file size, use randomized filenames, and never trust file extensions alone.

## 6.8 Logging
Log request method, route, status and duration in development. Redact authorization headers, cookies, passwords, QR tokens and tracking tokens. Avoid logging customer personal information unless necessary.
