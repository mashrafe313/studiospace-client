# StudioSpace — Peer-to-Peer Creative Workspace & Production Studio Sharing Platform

**Live site:** _add your deployed client URL here (e.g. https://studiospace.vercel.app)_
**Server repository:** _add your server GitHub repo URL here_

StudioSpace is a marketplace where studio owners list creative spaces — photography
cyc walls, cinema sound stages, podcast lounges, music recording suites and art
workshops — and fellow creators discover, filter and reserve them by the hour with
transparent pricing and real-time booking management.

## Features

- **Home page** with a 3-slide Swiper hero, dynamically fetched top-rated Featured
  Studios (MongoDB `.limit(6)`), browse-by-category cards that open Explore with the
  category pre-selected, a 4-step "How Booking Works" section and a Host Guarantee section
- **Explore Studios** with live search, category filtering, sorting (rating / price /
  newest), skeleton loaders and a friendly empty state
- **Studio details** with a gallery carousel, amenities, verified host card, creator
  reviews and a booking modal with a live price breakdown
- **Authentication** with BetterAuth (MongoDB adapter): email/password registration
  with validation (uppercase + lowercase + minimum 6 characters), login, and Google
  social sign-in; private routes survive page reloads without bouncing to Login
- **Full CRUD** — hosts add studios (with optional imgbb photo upload), manage them in
  My Studio Listings (table with Update / Delete + confirmation modal) and edit them
  through a pre-filled form; all data is stored in MongoDB
- **Booking system** — reservations are saved with Pending status, shown in My Bookings
  with status badges (Pending / Confirmed / Completed / Cancelled), pending bookings
  can be cancelled, and hosts confirm/complete incoming requests from the Dashboard
- **Challenge 1 — JWT security:** server mutations require a JWT stored in an
  HTTPOnly cookie and return `401 Unauthorized` without one
- **Challenge 2 — double-booking prevention:** new reservations are checked for time
  overlap against existing Confirmed bookings and rejected with a clear error
- **Challenge 3 — theme customization:** light/dark toggle that themes the whole system
- **Optional extras:** saved-studios wishlist (heart icon) and a downloadable PDF
  booking invoice
- Toast notifications (Sonner) for every auth, CRUD and booking action — no default
  alerts, no Lorem ipsum; custom 404 page; fully responsive on mobile, tablet and desktop

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), JavaScript, Tailwind CSS, DaisyUI, Swiper.js, Sonner, Lucide icons |
| Authentication | BetterAuth with MongoDB adapter, Google OAuth, JWT (HTTPOnly cookie) |
| Backend | Express.js (separate repository), MongoDB |
| Hosting | Vercel (client), Render (server) |

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the values below
npm run dev                  # http://localhost:3000
```

Start the server repository first (`npm run dev`, port 5000). With
`NEXT_PUBLIC_BETTER_AUTH_ENABLED=false` the client runs in demo auth mode so the UI
can be explored before MongoDB/BetterAuth credentials are configured; set it to
`true` with the variables below for the real BetterAuth flow.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Deployed Express API URL (no trailing slash) |
| `NEXT_PUBLIC_BETTER_AUTH_ENABLED` | `true` to use BetterAuth, `false` for demo auth |
| `BETTER_AUTH_SECRET` | Long random secret (32+ characters) |
| `BETTER_AUTH_URL` | This site's URL (e.g. `https://studiospace.vercel.app`) |
| `MONGODB_URI` | MongoDB Atlas connection string (BetterAuth adapter) |
| `DB_NAME` | Database name (default `studiospace`) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `TOKEN_BRIDGE_SECRET` | Shared secret for minting the API JWT cookie (same value as server) |
| `NEXT_PUBLIC_IMGBB_KEY` | Optional — enables studio photo upload via imgbb |

## Examiner test credentials

| Role | Email | Password |
| --- | --- | --- |
| Examiner (host + creator) | `examiner@studiospace.com` | `Examiner@123` |

> With BetterAuth enabled, register this account once on the live site (Register page)
> so it exists in MongoDB, then use it for all testing: adding a studio, booking,
> My Listings and My Bookings. In demo auth mode it works out of the box.
