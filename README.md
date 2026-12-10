# SmartPark — Smart Parking Management System

**Park Smarter. Move Faster.**

SmartPark is a modern, frontend-only Smart Parking Management System built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**. It delivers a complete commercial SaaS booking and operations experience across **Kathmandu**, **Lalitpur**, and **Bhaktapur**, featuring interactive OpenStreetMap discovery, visual slot selection with double-booking prevention, printable demonstration receipts, a driver dashboard, and an administrative analytics console.

> **Demonstration Notice:** SmartPark is a frontend-only prototype. Availability counts, reservations, user accounts, and analytics are simulated locally in your browser using structured mock data and `localStorage` persistence. No backend servers, databases, or payment gateways are connected.

---

## Key Capabilities

### Public Discovery & Booking Experience
- **Landing Page (`/`):** Hero search bar (location, arrival date, entry/exit times), demonstration platform statistics, featured Kathmandu Valley facilities, 3-step workflow overview, capability highlights, testimonials, and expandable FAQs.
- **Interactive Parking Discovery (`/explore`):** Multi-criteria filtering by city (`Kathmandu`, `Lalitpur`, `Bhaktapur`), hourly budget slider, vehicle category, minimum available bays, amenities, rating, open-now status, and sorting—paired with **Split**, **List**, and **Map** views powered by **Leaflet & OpenStreetMap**.
- **Facility Details & Visual Slot Grid (`/parking/:id`):** Photo gallery, facility specifications, embedded map, driver feedback, live fee estimator, and an interactive floor-by-floor slot selector color-coded with accessible labels (`Available`, `Occupied`, `Reserved`, `Unavailable`).
- **6-Step Booking Wizard (`/book/:facilityId`):** Guided selection of facility, vehicle profile, visual bay, date/time window, pricing review, and confirmation with automatic time-overlap conflict prevention and print-ready receipts (`SPK-*` references).
- **Demo Authentication & Support (`/login`, `/register`, `/about`, `/contact`, `/faq`):** Client-side form validation, password visibility toggles, one-click Demo Driver and Demo Admin access, Kathmandu operations contact portal, and searchable FAQ accordion.

### Driver Workspace (`/dashboard/*`)
- **Overview (`/dashboard`):** Summary KPIs, upcoming reservation spotlight, saved vehicle overview, and recent booking history.
- **My Bookings & Receipts (`/dashboard/bookings`, `/dashboard/bookings/:bookingId`):** Status filters (`All`, `Upcoming`, `Active`, `Completed`, `Cancelled`), search, cancellation confirmation dialogs that release slots, and printable gate pass receipts.
- **My Vehicles (`/dashboard/vehicles`):** Full modal CRUD for `Car`, `SUV`, `Motorcycle`, and `Electric Vehicle` profiles with default vehicle selection.
- **Saved Parking, Notifications, Profile & Settings:** Bookmark management, read/unread booking notifications, local profile editing, and persistent Light/Dark mode preferences.

### Admin Operations Console (`/admin/*`)
- **Admin Dashboard (`/admin`):** 8 operational KPIs, slot occupancy distribution bar, Recharts revenue trend, peak parking hours, facility occupancy comparison, and recent reservations.
- **Parking Facility Management (`/admin/parking`):** Search, city filters, facility detail inspection, and modal CRUD to adjust capacity, hourly/daily pricing, opening hours, and amenities.
- **Parking Slot Management (`/admin/slots`):** Visual slot editor by facility to add bays, toggle statuses, mark bays unavailable, or reassign vehicle categories.
- **Booking & User Management (`/admin/bookings`, `/admin/users`):** Search, filtering, sorting, status updates, cancellations, role switching (`Customer` / `Admin`), and account status management (`Active` / `Suspended`).
- **Analytics & Reports (`/admin/analytics`):** Interactive Recharts line, bar, and donut charts with facility/date filters, **CSV export**, and print-ready reports.
- **Admin Settings (`/admin/settings`):** Pricing configuration (service fee %, EV surcharge, grace period), maintenance banner toggle, theme selection, and one-click demo data reset.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| Framework | React 19, Vite, TypeScript |
| Routing | React Router DOM |
| Styling | Tailwind CSS v4 (Light & Dark themes) |
| Maps | Leaflet + OpenStreetMap |
| Charts | Recharts |
| Icons & Toasts | Lucide React, Sonner |
| Persistence | Browser `localStorage` |

---

## Project Structure

```text
src/
├── assets/images/             # Generated facility & hero visuals
├── components/
│   ├── common/                # Modal, ConfirmDialog, StatusBadge, EmptyState, SmartImage
│   ├── layout/                # PublicLayout, UserDashboardLayout, AdminLayout
│   └── parking/               # ParkingMap (Leaflet), ParkingCard, SlotLayoutGrid
├── context/
│   ├── SmartParkContext.tsx   # Global bookings, facilities, vehicles, users & localStorage sync
│   └── ThemeContext.tsx       # Persistent light/dark theme provider
├── data/
│   ├── mockAnalytics.ts       # Chart series, testimonials, FAQs
│   ├── mockBookings.ts        # Initial bookings, vehicles, notifications
│   ├── mockParking.ts         # Kathmandu, Lalitpur & Bhaktapur facilities + slots
│   └── mockUsers.ts           # Demonstration customer & admin accounts
├── pages/
│   ├── public/                # Home, Explore, ParkingDetails, BookingWizard, Auth, Info
│   ├── user/                  # Driver dashboard, bookings, vehicles, saved, profile, settings
│   └── admin/                 # Admin dashboard, parking, slots, bookings, users, analytics, settings
├── types/                     # TypeScript interfaces & domain types
├── utils/                     # Currency, duration, overlap checks, CSV export helpers
├── App.tsx                    # Route configuration & providers
├── index.css                  # Tailwind v4 setup, theme variables & print styles
└── main.tsx                   # Application entry point
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation & Local Development
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

### Type Checking & Production Build
```bash
npm run lint
npm run build
```
The production bundle is output to `dist/` and can be deployed directly to static hosting providers such as Vercel or Netlify (configure SPA fallback routing to `index.html`).

---

