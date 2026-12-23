# TableBite — QR-Based Restaurant Ordering & Management System (MERN)

Implements the MVP specifications in `docs/` with a strong Express + Mongoose backend and a clean, responsive React + Tailwind CSS frontend.

## Setup

### 1. Server
```bash
cd server
npm install
# Configure server/.env (see server/.env.example)
# Required for seeding admin: ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed:admin
npm run seed:demo   # prints generated Table 01–03 QR URLs once
npm run dev
```
Server runs on `http://localhost:5000` (health check: `GET /api/v1/health`).

### 2. Client
```bash
cd client
npm install
npm run dev
```
Client runs on `http://localhost:5173`.

## Tests
```bash
npm --prefix server test
```
Runs unit tests for server-side pricing (integer minor units & option validation), strict order status transitions, cryptographic token hashing, order number generation, and timezone day bounds.
