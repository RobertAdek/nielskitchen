# Nielskitchen - Premium Luxury Catering Website

## Overview
A modern, premium-looking responsive website for Nielskitchen featuring a pure black background with gold/cream luxury theme. The site allows customers to browse the food menu, add items to cart, place orders, request catering services, view mocktail offerings, and includes a comprehensive admin dashboard.

## Tech Stack
- **Frontend**: React + Vite with TypeScript
- **Styling**: Tailwind CSS with custom black + gold luxury theme
- **Backend**: Express.js with PostgreSQL database
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT-based admin authentication with bcrypt password hashing
- **State Management**: React Context (Cart, Admin), TanStack Query (API)
- **Routing**: Wouter

## Project Structure
```
client/
├── src/
│   ├── components/
│   │   ├── ui/           # Shadcn UI components
│   │   ├── navigation.tsx
│   │   ├── hero.tsx
│   │   ├── food-menu.tsx
│   │   ├── food-card.tsx
│   │   ├── cart-drawer.tsx
│   │   ├── checkout-modal.tsx
│   │   └── footer.tsx
│   ├── pages/
│   │   ├── home.tsx
│   │   ├── catering.tsx
│   │   ├── mocktails.tsx
│   │   ├── terms.tsx
│   │   ├── privacy.tsx
│   │   ├── about.tsx
│   │   ├── faq.tsx
│   │   ├── gallery.tsx
│   │   ├── not-found.tsx
│   │   └── admin/
│   │       ├── login.tsx
│   │       ├── layout.tsx
│   │       ├── index.tsx (dashboard)
│   │       ├── menu.tsx
│   │       ├── orders.tsx
│   │       ├── catering.tsx
│   │       ├── mocktail-requests.tsx
│   │       ├── settings.tsx
│   │       └── profile.tsx
│   ├── lib/
│   │   ├── cart-context.tsx
│   │   ├── admin-context.tsx
│   │   ├── queryClient.ts
│   │   └── utils.ts
│   ├── App.tsx
│   └── index.css
├── index.html
server/
├── routes.ts          # Public API endpoints
├── admin-routes.ts    # Admin API endpoints with RBAC
├── storage.ts         # Database storage implementation
├── db.ts              # Database connection
├── seed-admin.ts      # Seed script for initial admin
└── index.ts
shared/
└── schema.ts          # Drizzle schema and types
```

## Features

### Public Site

#### Home Page (Food Ordering)
- Hero section with branding and CTAs
- Food menu organized by categories with half-tray pricing
- Search and category filtering
- Add to cart functionality for priced items
- "Price on Request" badge for unpriced items

#### Cart & Checkout
- Slide-out cart drawer
- Quantity controls (+/-)
- Subtotal calculation
- Checkout with invoice generation
- Payment via Zelle (nielskitchenllc@gmail.com) and CashApp

#### Catering Page
- Premium hero section with service highlights
- Comprehensive catering consultation form

#### Mocktails Page
- Non-alcoholic specialty drinks display
- On-ground service booking

#### Informational Pages
- Terms of Service
- Privacy Policy
- About Us
- FAQ
- Gallery with media upload

### Admin Dashboard

#### Authentication
- JWT-based login with 24-hour token expiration
- Password hashing with bcrypt
- Token validation and automatic logout on expiry
- Required SESSION_SECRET environment variable (no fallback)

#### Role-Based Access Control (RBAC)
- **super_admin**: Full access including admin management and audit logs
- **admin**: Can manage menu, orders, catering, settings
- **viewer**: Read-only access to all data

#### Dashboard Features
- Stats overview (orders, catering, revenue)
- Menu management (CRUD for items and categories)
- Orders management with status updates
- Catering requests management
- Mocktail requests management
- Site settings configuration
- Audit logs (super_admin only)
- Admin user management (super_admin only)
- Profile and password management

## API Endpoints

### Public API
- `POST /api/orders` - Create a new food order
- `GET /api/orders/:id` - Get specific order
- `POST /api/catering` - Submit catering request
- `POST /api/mocktail-requests` - Submit mocktail request

### Admin API (all require authentication)
- `POST /api/admin/login` - Admin login
- `GET /api/admin/me` - Get current admin profile
- `PATCH /api/admin/me` - Update profile
- `POST /api/admin/change-password` - Change password
- Menu items, categories, orders, catering, mocktails CRUD
- Settings management
- Audit logs (super_admin)
- Admin management (super_admin)

## Design System
- **Primary Color**: Gold (hsl 45 90% 55%)
- **Secondary**: Cream (hsl 42 35% 88%)
- **Background**: Pure black (hsl 0 0% 4%)
- **Cards**: Dark charcoal (hsl 0 0% 7%)
- **Typography**: 
  - Headings: Playfair Display (serif)
  - Body: Inter (sans-serif)
- **Effects**: Gold glow on CTAs, smooth hover transitions

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Required for JWT authentication (no fallback allowed)

## Running the Application
```bash
npm run dev
```
The application runs on port 5000.

## Seeding Admin User
```bash
npx tsx server/seed-admin.ts
```
Creates default super_admin: admin@nielskitchen.com / admin123

## Contact Information
- **WhatsApp**: 3177601549
- **Email**: nielskitchenllc@gmail.com
- **Instagram**: https://www.instagram.com/nielskitchen/
- **Zelle Payment**: nielskitchenllc@gmail.com

## User Preferences
- Universal luxury catering language only - NO regional/African references
- Pure black background with gold/cream color scheme
- NK monogram logo (77x77px in header)
- Manual payment verification (Zelle/CashApp)

## Recent Changes
- Added homepage category quick-links bar (below hero) for mobile accessibility - links to Food Menu, Catering, Mocktails, Event Planning, Gallery, About Us
- Renamed "Event Planning" to "Kids Party" throughout nav, footer, hero, page title, services section
- Rebuilt Event Planning page (/event-planning) with full booking form: fullName, phone, email, eventDate, eventLocation, preferredServingTime, services (checkboxes), guestCount, eventType, preferredContact, depositAgreed, electricalAgreed, socialMediaPermission, referralSource, additionalNotes
- Event booking form submits to POST /api/event-requests (database-backed), sends EmailJS notifications
- EventInvoice component displayed on success with printable confirmation
- Admin event requests management page at /admin/event-requests with search, status filter, detail modal, and status update
- Added event_requests table to PostgreSQL database with full CRUD
- Converted to full PWA: manifest.json, service worker (sw.js), VAPID keys, push_subscriptions table
- Admin dashboard push notification toggle ("Enable Notifications" button) for real-time browser notifications
- Checkout modal "Notify Me" prompt after successful order placement for client push notifications
- Admin push notifications on all new order/catering/mocktail/event submissions
- Client push notifications on order status changes
- Added real-time admin dashboard with live activity feed (15s auto-polling for orders, catering, mocktails, event bookings)
- Dashboard shows NEW badges on unseen items, live indicator, total revenue, total pending counts
- Event Bookings stat card added to dashboard alongside orders, catering, and mocktails
- Added idempotent auto-seeding of 36 menu items across 7 categories on server startup
- Added super_admin password reset functionality in Admin Users management
- Added PostgreSQL database with Drizzle ORM
- Implemented comprehensive admin dashboard with RBAC
- Added JWT authentication with security best practices
- Created seed script for initial admin user

## Admin Credentials
- Email: adedolapoadehinmoye@gmail.com
- Password: admin123 (change after login)

## PWA / Push Notifications
- VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VITE_VAPID_PUBLIC_KEY stored as env vars
- Push subscriptions stored in push_subscriptions table: endpoint, p256dh, auth, role (admin/client), phone
- Service worker: client/public/sw.js
- Manifest: client/public/manifest.json
