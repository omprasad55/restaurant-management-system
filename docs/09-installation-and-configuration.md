# 09 — Installation and Configuration

## 9.1 Prerequisites
Install:
- Node.js LTS and npm.
- Git.
- VS Code.
- MongoDB Atlas account or local MongoDB.
- Postman or an equivalent API client.
- Code0 VS Code extension, as required by the assessment.

Verify:
```bash
node -v
npm -v
git --version
```

Use a supported Node.js LTS release for deployment. If your local machine has a newer non-LTS version, test compatibility early and pin a supported version in deployment configuration.

## 9.2 Create repository
```bash
mkdir tablebite
cd tablebite
git init
mkdir docs
```
Copy this documentation pack into `docs/`.

## 9.3 Create server
```bash
mkdir server
cd server
npm init -y
npm install express mongoose cors dotenv helmet express-rate-limit bcryptjs jsonwebtoken cookie-parser zod morgan
npm install -D nodemon jest supertest
```
Add scripts:
```json
{
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "test": "jest --runInBand"
  }
}
```

Create `server/.env` based on `.env.example`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/tablebite
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=1d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace-this-before-running-seed
RESTAURANT_NAME=TableBite Cafe
RESTAURANT_CURRENCY=INR
```
For MongoDB Atlas, replace `MONGODB_URI` with the Atlas connection string and allow only the required network access. Never commit `.env`.

## 9.4 Create client
From repository root:
```bash
npm create vite@latest client -- --template react
cd client
npm install
npm install react-router-dom axios qrcode.react lucide-react
npm install -D tailwindcss @tailwindcss/vite
```
Create `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```
Vite exposes variables prefixed with `VITE_` to the browser. Never put secrets in client environment variables.

## 9.5 Root scripts (optional)
Use a root package with `concurrently` if desired:
```bash
npm init -y
npm install -D concurrently
```
Example scripts:
```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev --prefix server\" \"npm run dev --prefix client\""
  }
}
```

## 9.6 Run locally
Terminal 1:
```bash
cd server
npm run dev
```
Terminal 2:
```bash
cd client
npm run dev
```
Expected:
- Client: `http://localhost:5173`
- API: `http://localhost:5000`
- Health endpoint: `http://localhost:5000/api/v1/health` (implement this endpoint).

## 9.7 Seed database
Create a controlled seed script:
```bash
cd server
npm run seed:admin
```
The seed script should:
- Read admin email/password from environment.
- Hash password with bcrypt.
- Create admin only if one does not already exist.
- Refuse to run in production unless explicitly enabled.
- Never print the password.

Add a demo seed script for categories/menu/tables. Demo QR URLs must use the current local client origin during development.

## 9.8 Git ignore
At minimum:
```gitignore
node_modules/
.env
.env.*
!.env.example
dist/
coverage/
.DS_Store
*.log
```
Do not ignore `.env.example`.

## 9.9 First-run checklist
- [ ] MongoDB connection succeeds.
- [ ] API health endpoint responds.
- [ ] Admin seed creates a hashed-password user.
- [ ] Admin login succeeds.
- [ ] Admin can create a category and menu item.
- [ ] Admin can create a table and obtain QR URL.
- [ ] QR URL opens correct menu.
- [ ] Customer can place order.
- [ ] Order appears in dashboard.
- [ ] Status can be updated.
