# E-Commerce Backend (`server/`)

Modular Express + MongoDB (Mongoose) backend structured for incremental, module-by-module development.

## Core Stack (Installed / Requested)
- Express
- MongoDB + Mongoose
- CORS (explicitly allowlisted via `CLIENT_URL`)
- dotenv
- Nodemailer

## Scripts
```bash
npm run dev     # Start with watch mode (node --watch src/server.js)
npm start       # Start server (node src/server.js)
```

## Folder Pattern
Every module in `src/modules/<name>/` uses the same 5-file pattern:
- `<name>.routes.js` — API endpoints (URL + HTTP method)
- `<name>.controller.js` — HTTP request/response handling (keep thin)
- `<name>.service.js` — Business logic (rules, calculations, checks)
- `<name>.validation.js` — Incoming data validation
- `<name>.model.js` — Mongoose schema/model

## Modules (Build Order Checklist)
- [x] `auth`
- [ ] `users` (`users.model.js` created for auth)
- [ ] `categories`
- [ ] `products`
- [ ] `cart`
- [ ] `wishlist`
- [ ] `coupons`
- [ ] `addresses`
- [ ] `orders`
- [ ] `payments`
- [ ] `reviews`
- [ ] `inventory`
- [ ] `shipping`
- [ ] `notifications`

## Environment Variables
Copy `.env.example` to `.env` and fill in your MongoDB URI, allowed client origin(s), and SMTP credentials.
