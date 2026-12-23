# 12 — Deployment and Release

## 12.1 Suggested hosting
- Frontend: Vercel or Netlify.
- Backend: Render or another Node-compatible host.
- Database: MongoDB Atlas.
Use services permitted by the assessment and verify free-tier limits, sleep behavior and current pricing before choosing.

## 12.2 Production environment
Backend:
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=<production-atlas-uri>
CLIENT_URL=https://your-client-domain.example
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=1d
RESTAURANT_NAME=<restaurant-name>
RESTAURANT_CURRENCY=INR
```
Frontend:
```env
VITE_API_BASE_URL=https://your-api-domain.example/api/v1
```
Never commit actual values. Frontend `VITE_` variables are public after build.

## 12.3 Deployment sequence
1. Create MongoDB Atlas database and database user with least privilege.
2. Configure network access for the backend host.
3. Deploy backend and set environment variables.
4. Confirm `/api/v1/health` works.
5. Deploy frontend with production API URL.
6. Set backend CORS origin to exact frontend domain.
7. Seed the first admin securely.
8. Add real categories, menu items and tables.
9. Generate QR codes using the final production domain.
10. Print and test every table QR.
11. Test order placement and admin status updates on mobile and desktop.
12. Add custom domain and HTTPS if available.

## 12.4 QR code production warning
Do not print QR codes generated with localhost or a temporary preview URL. QR codes should point to the final stable production domain. If the domain changes, regenerate and reprint the codes.

## 12.5 Release checklist
- [ ] Production secrets set only in hosting environment.
- [ ] `.env` not committed.
- [ ] CORS restricted to frontend domain.
- [ ] HTTPS enabled.
- [ ] Admin seed password changed/unique.
- [ ] Error responses do not expose stack traces.
- [ ] MongoDB user has minimum required permissions.
- [ ] QR codes tested individually.
- [ ] Mobile layout checked.
- [ ] README has live links and setup instructions.
- [ ] Screenshots are current and do not expose secrets.
- [ ] Known limitations are documented.
