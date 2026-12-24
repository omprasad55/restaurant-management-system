# 10 — Security and Validation

## 10.1 Authentication
- Hash passwords using bcrypt with an appropriate work factor.
- Use generic invalid-credentials messages.
- Rate-limit login.
- Do not provide public admin registration.
- Use HTTPS in production.
- Prefer secure HttpOnly, Secure, SameSite cookies for browser sessions. If cookie auth is used, configure CSRF protection/origin checks appropriately.
- If bearer JWT is used, verify signature, expiry and issuer/audience as configured. Keep secrets in environment variables.
- Revoke/rotate credentials if compromised.

## 10.2 Authorization
Suggested permissions:
| Action | Admin | Staff | Customer |
|---|---:|---:|---:|
| Browse public menu | Yes | Yes | Yes |
| Place order | N/A | N/A | Yes |
| View admin order queue | Yes | Yes | No |
| Update order status | Yes | Yes | No |
| Manage menu/categories | Yes | Optional | No |
| Manage tables/QR | Yes | No | No |
| Manage staff | Yes | No | No |

Every protected endpoint must enforce role checks on the server.

## 10.3 QR token safety
- Table tokens are intentionally predictable (`Table#<number>`) so customers can type them.
- Treat table tokens as public identifiers, not secrets or authorization credentials.
- QR URLs must not include admin credentials or database IDs.
- Deactivate a table to block its QR code and manual token entry; refreshing its QR does not invalidate copies of the same token.
- Apply rate limiting to public endpoints.
- A QR code is a table identifier, not proof that a person is physically at that table. Anyone who photographs the QR may use it. For real deployment, staff confirmation or short-lived table sessions may be needed.

## 10.4 Order integrity
The server must:
1. Verify table token and active state.
2. Validate item IDs and quantities.
3. Fetch menu items from database.
4. Check items are active and available.
5. Validate selected options against server-side options.
6. Calculate all prices on the server.
7. Save item snapshots.
8. Create order with initial status.
9. Return only safe confirmation fields.

Never trust a submitted total, unit price, category, status or table label.

## 10.5 Input validation
Examples:
- Name: trimmed, 2–60 characters.
- Note: max 300 characters; strip/escape output appropriately.
- Quantity: integer 1–20.
- Price: finite positive number; admin only.
- Email: normalized and validated.
- Object IDs: valid MongoDB ObjectId.
- Enum fields: allowlisted values only.
- Image URL: valid HTTP(S) URL; ideally restrict domains to trusted sources.

## 10.6 Common web risks
- NoSQL injection: never pass raw request objects to Mongoose filters; build allowlisted query objects.
- XSS: React escapes normal text; avoid `dangerouslySetInnerHTML`; sanitize any rich text if introduced.
- CSRF: relevant when using cookie authentication; configure SameSite and CSRF/origin protections.
- CORS: restrict production origin.
- Brute force: rate-limit login.
- Sensitive data exposure: never return password hashes, tokens or unnecessary customer data.
- Mass assignment: map permitted fields explicitly rather than spreading arbitrary `req.body`.
- Broken access control: test staff/admin route permissions.
- Denial of service: request size limits and rate limiting.
- Dependency risk: use maintained packages and audit dependencies.

## 10.7 Privacy
Collect the minimum customer information required. For dine-in MVP, name and optional note may be enough. Define a retention policy before real deployment. Do not collect card details. Avoid placing customer personal information in QR URLs.
