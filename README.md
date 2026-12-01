# ShoppingHub 🛍️

A full-stack demo e-commerce store — professional UI, real checkout flow, and a
local backend (Express + SQLite) for products, orders, payments, returns, users
and carts.

![ShoppingHub](public/logo512.png)

## Features

- **Storefront** — hero banner with clickable product ads, promo ticker, live
  deal countdown, category quick-nav, 102-product catalog across 6 categories
- **Product pages** — ratings, offers box, delivery pincode check, specs
- **Cart** — persists across refreshes (localStorage + server sync)
- **Checkout** — 2-step flow with a simulated payment gateway:
  cards (with decline test card), **UPI with an interactive PIN approval pad**,
  net banking, and cash on delivery
- **Orders** — dashboard with stats, status filters, search, cancellation and
  a per-order timeline
- **Returns** — request a return with reasons and pickup info
- **Accounts** — real sign-in/registration (bcrypt + JWT), guest checkout
  supported for everyone else
- **Design system** — Inter typography, navy + amber brand, custom SVG icons,
  responsive layouts

## Tech

| Layer | Stack |
|---|---|
| Frontend | React 19 (Create React App), React Router 7 |
| Backend | Node.js, Express, better-sqlite3, jsonwebtoken, bcryptjs |
| Database | SQLite (`server/data/shoppinghub.db`, auto-created and seeded) |

The frontend calls the API first and **falls back to localStorage** when the
server isn't running — so the deployed static site (GitHub Pages) keeps working
too.

## Getting started

```bash
npm install

# 1) Start the API (port 4001)
npm run server

# 2) In another terminal, start the frontend dev server (port 3000)
npm start
```

Open http://localhost:3000 — `/api` requests are proxied to the backend
automatically.

### Production build preview

```bash
npm run build
npm run preview   # serves build/ on port 3001 with /api proxied to :4001
```

### Temporary public link (share with anyone)

With the API + preview running, expose them through a Cloudflare quick tunnel
(no account needed):

```bash
# one-time: download the client
curl -sL -o cloudflared https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
chmod +x cloudflared

# start the tunnel and share the printed https://<name>.trycloudflare.com link
./cloudflared tunnel --url http://localhost:3001
```

Visitors get the full experience — storefront **and** live backend (orders,
accounts, payments) served from your machine. The link works while the tunnel
and servers keep running; the hostname changes on each restart. For a permanent
static deployment, use the GitHub Pages setup below.

## API overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | service status |
| GET | `/api/products` | full catalog (seeded from `server/data/products.json`) |
| GET | `/api/products/:id` | single product |
| GET | `/api/categories` | category counts |
| POST | `/api/auth/register` | create account → JWT |
| POST | `/api/auth/login` | sign in → JWT |
| GET | `/api/auth/me` | current user |
| POST/GET | `/api/orders` | create order / list my orders |
| GET/PATCH | `/api/orders/:orderNo` | fetch order / update status (cancel) |
| POST/GET | `/api/returns` | create return / list mine |
| POST/GET | `/api/payments` | log payment attempt / list history |
| GET/PUT | `/api/cart` | read / replace my cart |

Signed-in requests send `Authorization: Bearer <jwt>`; guests are identified by
an `x-guest-id` header (generated per browser).

## Deployment

`main` holds the source; `gh-pages` holds the production build (GitHub Pages
subpath `/ShoppingHub` is already configured via `homepage` + router
`basename`).

> Demo payments are simulated — no real money moves. To take real payments,
> wire Razorpay/Stripe via a server-side integration.
