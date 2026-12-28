# Trivago — Full-Stack MERN Travel Agency Platform

A modern, full-stack **MERN** travel agency platform featuring a crisp mint, emerald, and navy design system, smooth Framer Motion animations, live **MongoDB Atlas** data, **Razorpay Checkout (Test Mode)** with server-side signature verification, printable booking invoices, package comparison, and a full **Admin Operations Dashboard**.

---

## Key Features

### Customer-Facing Platform
- **Modern Split Hero & Search:** Editorial hero with live destination search, autocomplete suggestions, floating rating/trending cards, partner logos strip, **Browse by Trip Style** cards, and **one-click copy promo code** deals.
- **Destinations & Tour Packages:** Browse domestic (India) and international retreats with search, region, style/category, budget, difficulty, duration filters, sorting, and **active filter chips**.
- **Side-by-Side Package Comparison:** Select up to **3 packages** to compare price, duration, region, difficulty, rating, and hotel details in a modal.
- **Package Details & Gallery Lightbox:** Full-screen animated photo lightbox, overview, interactive day-by-day itinerary accordion, inclusions/exclusions, featured hotel info, departure dates, verified reviews (with auto-recomputed ratings), wishlist saving, and WhatsApp enquiry link.
- **Booking & Real Razorpay Checkout:** React Hook Form + Zod validation, traveller & date selection, optional add-ons, live promo code validation, server-side total/GST computation, **Razorpay Checkout popup (Test Mode)** with **HMAC-SHA256 signature verification**, plus an optional instant demo booking fallback.
- **User Dashboard:** View booking history & status, cancel confirmed bookings, open **Printable Booking Invoices (Print / Save PDF)**, manage saved wishlist packages, and update profile details.
- **Additional Pages:** Travel Blog/Journal, About Us, Contact Us (wired to MongoDB enquiries + WhatsApp), FAQ, Privacy Policy, Terms & Conditions, and Cancellation Policy.
- **Global UX Polish:** Animated toast notifications, floating WhatsApp & back-to-top actions, loading skeletons, empty states, and **route-level code splitting** (`React.lazy` + `Suspense`).

### Admin Operations Dashboard (`/admin`)
- **Analytics Overview:** Live KPI cards (revenue, bookings, customers, packages, destinations, open enquiries) and Recharts revenue trend bar chart + category donut chart.
- **Full Add / Edit Package Modal:** Create and edit packages directly in MongoDB with cover image URL, pricing/discounts, hotel details, inclusions/exclusions, departure dates, featured/best-seller flags, and a dynamic **Day-by-Day Itinerary builder**.
- **Bookings Management:** Instant search (by ref, package, guest, email), live status updates, and **one-click CSV export** (`trivago-bookings.csv`).
- **CRUD Panels:** Manage destinations, customer enquiries, promo coupons, reviews, and journal articles.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** (`client/`) | React 18, Vite 6, TypeScript, Tailwind CSS v3, React Router v6, TanStack Query v5, Zustand, React Hook Form, Zod, Framer Motion, Lucide React, Recharts |
| **Backend** (`server/`) | Node.js (ESM), Express 4, MongoDB Atlas + Mongoose 8, JWT, bcryptjs, Zod, Razorpay Orders API (native `fetch` + `crypto` HMAC-SHA256) |

---

## Project Structure

```text
TravelAgency-master/
├── client/                         # React + Vite + TypeScript frontend
│   ├── public/assets/images/       # Brand illustrations & partner logos
│   └── src/
│       ├── components/
│       │   ├── cards/              # DestinationCard, PackageCard
│       │   ├── common/             # UI primitives, Motion helpers, ToastContainer
│       │   └── layout/             # Navbar, Footer, Layout (floating actions)
│       ├── pages/                  # Lazy-loaded route pages (Home, Destinations,
│       │                           # Packages, PackageDetails, Booking, Auth,
│       │                           # Dashboard, AdminDashboard, Blog, About,
│       │                           # Contact, FAQ, Policies)
│       ├── services/api.ts         # Typed REST API client
│       ├── store/                  # Zustand auth & toast stores
│       ├── types/index.ts          # Shared TypeScript interfaces
│       └── utils/format.ts         # INR currency & date formatters
├── server/                         # Express + MongoDB REST API
│   ├── .env.example                # Environment variable template
│   └── src/
│       ├── config/db.js            # MongoDB connection
│       ├── middleware/             # JWT protect, adminOnly, error handlers
│       ├── models/                 # 10 Mongoose schemas
│       ├── routes/                 # auth, destinations, packages, bookings,
│       │                           # payments, reviews, enquiries, coupons,
│       │                           # blogs, wishlist, admin
│       ├── seed/seed.js            # Sample data seeder
│       └── server.js               # Express entry point
├── package.json                    # Root convenience scripts
└── README.md
```

---

## MongoDB Collections

1. `users` — Customer & admin accounts (bcrypt-hashed passwords, roles)
2. `destinations` — Domestic & international places with starting price & popularity
3. `packages` — Tour packages with day-by-day itineraries, inclusions/exclusions, hotels, dates
4. `bookings` — Customer reservations, guest details, add-ons, coupons, totals, status
5. `payments` — Payment transactions linked to bookings (Razorpay payment IDs & status)
6. `reviews` — Verified customer ratings & feedback
7. `enquiries` — Contact form submissions & follow-up status
8. `coupons` — Percentage/fixed promo codes with usage limits & expiry
9. `blogs` — Travel journal articles & guides
10. `wishlists` — Saved user package pairs

---

## API Overview

| Prefix | Highlights |
| --- | --- |
| `/api/health` | Service health check |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PUT /me` |
| `/api/destinations` | Filterable `GET /`, `GET /:slugOrId`, admin `POST`/`PUT`/`DELETE` |
| `/api/packages` | Filter/search/sort `GET /`, `GET /:slugOrId`, admin `POST`/`PUT`/`DELETE` |
| `/api/bookings` | `POST /`, `GET /mine`, `PATCH /:id/cancel`, admin `GET /` & `PATCH /:id/status` |
| `/api/payments` | `POST /create-order`, `POST /verify` (Razorpay HMAC-SHA256 verification) |
| `/api/reviews` | `GET /package/:id`, `POST /`, admin `GET /` & `DELETE /:id` |
| `/api/coupons` | `POST /validate`, admin `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| `/api/enquiries` | Public `POST /`, admin `GET /` & `PATCH /:id` |
| `/api/blogs` | `GET /`, `GET /:slug`, admin `POST /` & `DELETE /:id` |
| `/api/wishlist` | `GET /`, `POST /toggle` |
| `/api/admin/stats` | Protected KPI & Recharts analytics payload |

---

## Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` and add your keys:
```bash
cp server/.env.example server/.env
```

```env
PORT=5001
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/trivago?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Razorpay (Test Mode keys: Dashboard -> Account & Settings -> API Keys)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx

# Optional: Cloudinary (Dashboard -> Programmable Media -> API Keys)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

> **Security:** `server/.env` is ignored by `.gitignore` and must never be committed. Only `RAZORPAY_KEY_ID` is sent to the browser during checkout—secrets stay strictly on the server.

### 3. Seed Sample Data
```bash
npm run seed
```

### 4. Run Development Servers
In two separate terminals:
```bash
npm run dev:server   # Express API at http://localhost:5001
npm run dev:client   # Vite React UI at http://localhost:5173
```

### 5. Build for Production
```bash
npm run build        # Runs tsc -b && vite build (code-split output in client/dist/)
```

---

## Seeded Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@trivago.com` | `Admin@123` |
| **Customer** | `demo@trivago.com` | `Demo@123` |

## Promo Codes

| Code | Discount | Minimum Spend |
| --- | --- | --- |
| `TRIVAGO10` | 10% off | ₹15,000 |
| `HONEYMOON15` | 15% off | ₹50,000 |
| `WELCOME500` | ₹500 flat off | ₹10,000 |

---

## Performance Note
Route-level code splitting via `React.lazy` splits heavy pages (such as the Admin Dashboard and Recharts) into separate chunks, keeping the initial entry bundle around **429 kB** (`~139 kB` gzipped) with zero Vite chunk warnings.

---

## License
Built as a full-stack MERN portfolio project.
