# ShopSphere

A full-stack e-commerce platform: product browsing, cart management, and checkout with Razorpay, built with the MERN stack.

## Tech stack

- **Frontend:** React (Vite), React Router, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT, bcrypt password hashing, role-based access control (customer / seller / admin)
- **Payments:** Razorpay Orders API + signature verification

## Features

- Product catalog with search, category and price filters, pagination
- Cart (add / update quantity / remove), persisted per user
- Checkout flow that creates a Razorpay order and verifies the payment signature server-side before marking an order paid and decrementing stock
- Order history and order detail pages
- Seller dashboard for creating, editing, and deleting products
- Role-protected routes on both the API (middleware) and the frontend (route guards)

## Project structure

```
shopsphere/
  backend/    Express API (models, routes, controllers, middleware)
  frontend/   React app (Vite)
  deploy/     Deployment script + example nginx config for EC2
```

## Running locally

### Backend

```bash
cd backend
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, RAZORPAY_KEY_ID/SECRET
npm install
npm run dev             # requires a local/remote MongoDB at MONGO_URI
```

If you don't have MongoDB installed locally, `npm run dev:memory` boots the API against a throwaway in-memory MongoDB instance instead — useful for quickly trying the app out.

Seed a demo seller and a handful of products:

```bash
npm run seed
```

### Frontend

```bash
cd frontend
cp .env.example .env   # set VITE_API_URL to point at the backend
npm install
npm run dev
```

### Tests

```bash
cd backend
npm test     # integration tests against an in-memory MongoDB (register/login/products/cart)
```

## API overview

| Method | Route | Description |
|---|---|---|
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in, receive a JWT |
| GET | /api/auth/me | Current user |
| GET | /api/products | List/search/filter products |
| POST | /api/products | Create a product (seller/admin) |
| PUT/DELETE | /api/products/:id | Update/delete a product (owner or admin) |
| GET/POST | /api/cart, /api/cart/items | View/add cart items |
| PUT/DELETE | /api/cart/items/:productId | Update/remove a cart item |
| POST | /api/orders | Create an order + Razorpay order |
| POST | /api/orders/verify-payment | Verify Razorpay signature, mark order paid |
| GET | /api/orders/mine, /api/orders/:id | Order history / detail |
| PATCH | /api/orders/:id/status | Update order status (seller/admin) |

## Deployment

`deploy/deploy.sh` installs dependencies, builds the frontend, and starts/restarts the API under pm2; `deploy/nginx.conf.example` shows an nginx config that serves the built frontend and proxies `/api` to the Node process. Both are written for an EC2-style single-instance deployment and assume `git pull` has already brought the latest code onto the box.
