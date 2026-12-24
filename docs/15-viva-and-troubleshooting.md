# 15 — Viva Preparation and Troubleshooting

## 15.1 Explain the project in 30 seconds
“This is a QR-based dine-in ordering system built using MongoDB, Express, React and Node.js. Each restaurant table has a unique QR code. When a customer scans it, the website validates the table and displays the menu. The customer adds items to a cart and places an order. The backend verifies the table and menu availability, calculates the total from database prices and stores the order in MongoDB. Admin or staff members use a protected dashboard to manage the menu and update order status.”

## 15.2 Common viva questions

**Q: Why use QR codes?**  
A: They give each table a direct link to the menu and let the system associate an order with the correct table without manual entry.

**Q: Why MERN?**  
A: React handles the interface, Express and Node handle APIs/business logic, and MongoDB stores menu, table, user and order data. JavaScript is used across the stack.

**Q: Why calculate the total on the server?**  
A: Browser data can be changed. The server must use trusted database prices so a customer cannot submit a lower total.

**Q: Why store item snapshots in an order?**  
A: If an admin changes a menu item's name or price later, historical orders must still show what the customer ordered and paid/owed at that time.

**Q: Is a QR code secure?**  
A: The readable table token is intentionally easy to guess and is only an identifier. The server checks whether the table is active, but a QR can be photographed and shared, so it cannot prove physical presence.

**Q: Why do customers not need an account?**  
A: Dine-in ordering can be faster with guest checkout. Only restaurant staff need accounts for protected management functions.

**Q: How are admin routes protected?**  
A: Authentication middleware verifies the session/token, and authorization middleware checks the user's role. The backend enforces this even if someone manually calls the API.

**Q: Why not use Socket.IO?**  
A: Polling or manual refresh is simpler and sufficient for the MVP deadline. WebSockets can be added later for instant updates.

**Q: What happens if a food item becomes unavailable after it is added to the cart?**  
A: The order service checks availability again during checkout and rejects the item rather than creating an invalid order.

**Q: What are the limitations?**  
A: MVP uses pay-at-counter, one restaurant and basic order tracking. It does not include online payments, delivery, inventory, multi-branch support or live WebSocket updates.

## 15.3 Troubleshooting

### MongoDB connection fails
- Check `MONGODB_URI`.
- Confirm Atlas IP/network access and database credentials.
- URL-encode special characters in passwords.
- Ensure the server waits for DB connection before accepting requests.

### CORS error
- Confirm `CLIENT_URL` matches the exact frontend origin.
- If cookies are used, enable credentials on both Axios and Express CORS configuration.
- Do not use wildcard origin with credentials.

### QR opens localhost on a phone
- `localhost` on a phone means the phone itself, not the development computer.
- For local testing, use the computer's LAN IP and ensure both devices share the network, or deploy a preview URL.
- Production QR codes must use the stable deployed domain.

### Admin login returns 401
- Verify seed script created the admin.
- Verify password is compared with bcrypt.
- Check token/cookie is sent on subsequent requests.
- Check JWT secret and expiry configuration.

### Order total differs from cart
- This may happen if menu prices changed after menu load.
- Server total is authoritative; show the updated total and ask customer to review before placing order if the API detects a price change.

### Order appears twice
- Disable submit while request is pending.
- Consider an idempotency key stored with the order request.
- Do not rely only on frontend button disabling.

### QR token no longer works
- Check table is active.
- Confirm the token matches the table number, for example `Table#1`.
- Confirm the QR URL uses the current client domain and table number.

## 15.4 Known limitations to disclose honestly
- No payment gateway; payment is handled at the counter.
- Single restaurant only.
- No inventory stock deduction.
- QR token does not prove customer physical location.
- Basic tracking may use polling/manual refresh.
- No offline ordering; customer needs internet access.
- Real restaurant deployment requires operational, privacy, tax and security review.
