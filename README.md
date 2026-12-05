# WanderCraft — Travel Planning & Booking Platform

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built with ES Module (`import`/`export`) syntax and Tailwind CSS. Users can discover destinations, build day-wise trip itineraries, book verified partner packages with a simulated payment workflow, and manage bookings across three role-based portals (**Traveller**, **Travel Partner / Service Provider**, and **Admin**).

---

## Features

- **Strict JWT Authentication & RBAC**:
  - `bcrypt` password hashing, JWT Bearer/cookie authentication, forgot/reset password flow, and role-based route protection on both the Express API and React Router.
- **Destination & Package Discovery**:
  - Keyword search with debounce, category/season/type/price filtering, image galleries, inclusions, real-time date capacity checking, and verified traveller reviews.
- **Trip Planner & Day-Wise Itinerary Builder**:
  - Create trips with destination, dates, and traveller counts; add, edit, delete, and reorder day-by-day itinerary items (`dayNumber`, `time`, `location`, `category`, `notes`).
- **Booking & Simulated Checkout**:
  - Backend-validated capacity and date checks, server-computed totals, clearly labeled simulated payment workflow (no card numbers or CVVs stored), unique `bookingRef` generation, and eligible cancellations with simulated refund status.
- **Service Provider Portal**:
  - Full package CRUD (pricing, inclusions, capacity, images, active/inactive status) and incoming booking request workflow (`Confirm`, `Reject`, `Mark Completed`) with partner notes.
- **Admin Console**:
  - Platform analytics & revenue reports, Destination CRUD, User role/activation management, Package moderation, and Booking status/payment overrides.

---

## Tech Stack

- **Frontend**: React 18, React Router v7, Tailwind CSS v4, Axios, Lucide React, Vite
- **Backend**: Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`
- **Database**: MongoDB

---

## Folder Structure

```text
├── .env.example
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── assets/          # Constants, formatters, fallback image URLs
│       ├── components/      # Reusable UI components, cards, modals, guards
│       ├── context/         # AuthContext & ToastContext
│       ├── hooks/           # useAuth, useToast, useDebounce
│       ├── pages/           # Public, Auth, Traveller, Partner, and Admin pages
│       └── services/        # Axios client & modular REST service wrappers
└── server/
    ├── app.js               # Express app wiring
    ├── server.js            # HTTP server entrypoint
    ├── seed.js              # Demo data & credential seeder
    ├── config/              # Environment & MongoDB connection
    ├── controllers/         # Business logic per module
    ├── middleware/          # Auth/RBAC, validation, centralized error handler
    ├── models/              # Mongoose schemas (User, Destination, Package, Trip, ItineraryItem, Booking, Review)
    ├── routes/              # REST route definitions
    ├── tests/               # Integration tests
    └── utils/               # ApiError, asyncHandler, JWT/token generators
```

---

## Setup Instructions

### Prerequisites
- Node.js 20+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 1. Environment Variables
Copy `.env.example` to `.env` (or `server/.env`) and set your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/wandercraft_travel
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api
```

### 2. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed the Database

```bash
cd server
npm run seed
```

### 4. Run Development Servers

Start the backend API (`http://localhost:5000`):
```bash
cd server
npm run dev
```

Start the frontend app (`http://localhost:5173`):
```bash
cd client
npm run dev
```

---

## Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Traveller** | `traveller@wandercraft.dev` | `Traveller@123` |
| **Travel Partner (Provider)** | `provider@wandercraft.dev` | `Provider@123` |
| **Admin** | `admin@wandercraft.dev` | `Admin@123` |

*(The login screen also includes quick-fill buttons for all 3 demo roles.)*

---

## REST API Endpoints

### Auth & Profile (`/api/auth`)
- `POST /api/auth/register` — Register a new traveller or provider account
- `POST /api/auth/login` — Authenticate and receive JWT token
- `POST /api/auth/logout` — Clear auth cookie
- `GET /api/auth/me` — Get current authenticated user & saved destinations
- `POST /api/auth/forgot-password` — Generate password reset token
- `POST /api/auth/reset-password/:token` — Reset password using token
- `PUT /api/auth/profile` — Update profile, preferences, and saved co-travellers
- `PUT /api/auth/change-password` — Change password
- `GET /api/auth/saved-destinations` — List saved destinations
- `POST /api/auth/saved-destinations/:destinationId` — Toggle destination in wishlist

### Destinations (`/api/destinations`)
- `GET /api/destinations` — List/search destinations (`q`, `category`, `bestSeason`, `featured`)
- `GET /api/destinations/:id` — Get destination details and active packages
- `POST /api/destinations` — Create destination *(Admin)*
- `PUT /api/destinations/:id` — Update destination *(Admin)*
- `DELETE /api/destinations/:id` — Delete destination *(Admin)*

### Packages (`/api/packages`)
- `GET /api/packages` — Search & filter active packages (`q`, `category`, `bestSeason`, `packageType`, `minPrice`, `maxPrice`, `sort`)
- `GET /api/packages/mine` — List provider's own packages *(Provider / Admin)*
- `GET /api/packages/:id` — Get package details, reviews, and date availability
- `POST /api/packages` — Create package *(Provider / Admin)*
- `PUT /api/packages/:id` — Update own package *(Provider Owner / Admin)*
- `DELETE /api/packages/:id` — Delete own package *(Provider Owner / Admin)*

### Trips & Itinerary (`/api/trips`)
- `GET /api/trips` — List authenticated user's trips
- `POST /api/trips` — Create a new trip
- `GET /api/trips/:id` — Get trip details and sorted day-wise itinerary items
- `PUT /api/trips/:id` — Update trip details
- `DELETE /api/trips/:id` — Delete trip and associated itinerary items
- `POST /api/trips/:id/itinerary` — Add itinerary item
- `PUT /api/trips/:id/itinerary/reorder` — Reorder/move itinerary items
- `PUT /api/trips/:id/itinerary/:itemId` — Update itinerary item
- `DELETE /api/trips/:id/itinerary/:itemId` — Delete itinerary item

### Bookings (`/api/bookings`)
- `POST /api/bookings` — Submit booking with backend capacity check & simulated payment
- `GET /api/bookings/my` — List authenticated traveller's bookings
- `GET /api/bookings/provider` — List booking requests for provider's packages *(Provider / Admin)*
- `GET /api/bookings/:id` — Get booking receipt/details *(Owner / Owning Provider / Admin)*
- `PUT /api/bookings/:id/cancel` — Cancel eligible booking & mark simulated refund *(Owner / Admin)*
- `PUT /api/bookings/:id/status` — Confirm, reject, or complete booking *(Owning Provider / Admin)*

### Reviews (`/api/reviews`)
- `GET /api/reviews/package/:packageId` — List reviews for a package
- `POST /api/reviews` — Submit review (requires a `Completed` booking for that package)
- `DELETE /api/reviews/:id` — Delete review *(Author / Admin)*

### Admin (`/api/admin`)
- `GET /api/admin/reports` — Platform metrics, revenue summary, and top packages *(Admin)*
- `GET /api/admin/users` — List & filter users *(Admin)*
- `PUT /api/admin/users/:id` — Update user role or active status *(Admin)*
- `GET /api/admin/packages` — List all packages *(Admin)*
- `PUT /api/admin/packages/:id/status` — Activate/deactivate package *(Admin)*
- `GET /api/admin/bookings` — List all bookings *(Admin)*
- `PUT /api/admin/bookings/:id/override` — Override booking status or payment status *(Admin)*
