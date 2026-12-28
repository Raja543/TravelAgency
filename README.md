# Trivago — Full-Stack MERN Travel Agency Platform

A modern, premium & minimal **MERN** travel agency platform rebuilt from the original static project (archived safely in `legacy/`).

## Tech Stack

- **Frontend (`client/`):** React 18, Vite, TypeScript, Tailwind CSS v3, React Router v6, TanStack Query v5, Zustand, React Hook Form + Zod, Lucide React, Recharts
- **Backend (`server/`):** Node.js, Express, MongoDB + Mongoose, JWT authentication, bcryptjs, Zod

## Project Structure

```
TravelAgency-master/
├── client/                  # React + Vite + TypeScript frontend
│   └── src/
│       ├── components/      # Navbar, Footer, Layout, Cards, UI helpers
│       ├── pages/           # Home, Destinations, Packages, PackageDetails,
│       │                    # Booking, Auth, Dashboard, Admin, Blog, About, Contact, Support
│       ├── services/        # Typed REST API client
│       ├── store/           # Zustand persisted auth store
│       ├── types/           # TypeScript interfaces
│       └── utils/           # Currency & date formatting helpers
├── server/                  # Express + MongoDB REST API
│   └── src/
│       ├── config/          # MongoDB connection
│       ├── models/          # 10 Mongoose schemas (User, Destination, Package, Booking,
│       │                    # Payment, Review, Enquiry, Coupon, Blog, Wishlist)
│       ├── middleware/      # JWT protect + adminOnly + error handlers
│       ├── routes/          # REST endpoints
│       ├── seed/            # Sample domestic & international dataset
│       └── server.js        # App entry point
└── legacy/                  # Original 2-page static project (preserved)
```

## Quick Start

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure MongoDB & Environment
Copy `server/.env.example` to `server/.env` and fill in your **MongoDB Atlas** connection string and a JWT secret:
```bash
cp server/.env.example server/.env
```

```env
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/trivago?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed sample data
```bash
npm run seed
```

### 4. Run Backend & Frontend
Open two terminals:
```bash
npm run dev:server   # Starts API at http://localhost:5001
npm run dev:client   # Starts UI  at http://localhost:5173
```

## Demo Credentials (after seeding)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@trivago.com` | `Admin@123` |
| Customer | `demo@trivago.com` | `Demo@123` |

## Promo Codes
- `TRIVAGO10` — 10% off (min spend ₹15,000)
- `HONEYMOON15` — 15% off (min spend ₹50,000)
- `WELCOME500` — ₹500 flat off (min spend ₹10,000)

## Notes
- Checkout uses a simulated **Razorpay (Demo)** payment flow that records real `Booking` and `Payment` documents in MongoDB without charging real money.
- To verify a production frontend build locally, run `npm run build`.
