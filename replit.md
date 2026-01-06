# Nielskitchen - Premium Nigerian Catering Website

## Overview
A modern, premium-looking responsive website for Nielskitchen featuring a black + gold luxury theme. The site allows customers to browse the food menu, add items to cart, place orders, request catering services, and view mocktail offerings.

## Tech Stack
- **Frontend**: React + Vite with TypeScript
- **Styling**: Tailwind CSS with custom black + gold luxury theme
- **Backend**: Express.js with in-memory storage
- **State Management**: React Context (Cart), TanStack Query (API)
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
│   │   └── not-found.tsx
│   ├── lib/
│   │   ├── cart-context.tsx
│   │   ├── queryClient.ts
│   │   └── utils.ts
│   ├── App.tsx
│   └── index.css
├── index.html
server/
├── routes.ts          # API endpoints
├── storage.ts         # In-memory data storage
└── index.ts
shared/
└── schema.ts          # Data models and types
```

## Features

### Home Page (Food Ordering)
- Hero section with branding and CTAs
- Food menu organized by categories:
  - Rice & Main Staples (priced)
  - Proteins (priced)
  - Soups (priced)
  - Small Chops / Snacks (priced)
  - Entrees / Main Dishes (price on request)
  - Salads (price on request)
  - Sides (price on request)
- Search and category filtering
- Add to cart functionality for priced items
- "Price on Request" badge for unpriced items

### Cart & Checkout
- Slide-out cart drawer
- Quantity controls (+/-)
- Subtotal calculation
- Checkout modal with:
  - Customer name
  - Phone number
  - Pickup/Delivery note
  - Preferred date/time
  - Order notes
- Success confirmation message

### Catering Page
- Premium hero section with service highlights
- Comprehensive catering request form:
  - Customer info (name, email, phone)
  - Event details (date, location, times)
  - Guest count and budget
  - Menu selections (main dishes, proteins, sides, sauces, appetizers)
  - Service add-ons (servers, drinks, dining ware)
  - Kids party options (conditional)
  - Dietary restrictions and notes

### Mocktails Page
- Non-alcoholic specialty drinks display
- Card layout with drink names and ingredients
- 8 signature mocktails included

## API Endpoints

### Orders
- `POST /api/orders` - Create a new food order
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get specific order

### Catering
- `POST /api/catering` - Submit catering request
- `GET /api/catering` - Get all catering requests
- `GET /api/catering/:id` - Get specific request

## Design System
- **Primary Color**: Gold (#D4AF37 / hsl 45 93% 47%)
- **Background**: Deep black (4% lightness)
- **Cards**: Dark charcoal (7% lightness)
- **Typography**: 
  - Headings: Playfair Display (serif)
  - Body: Inter (sans-serif)
- **Effects**: Gold glow on CTAs, smooth hover transitions

## Running the Application
```bash
npm run dev
```
The application runs on port 5000.

## Recent Changes
- Initial implementation of complete MVP
- Black + gold luxury theme configuration
- Food ordering with cart functionality
- Comprehensive catering request form
- Mocktails showcase page
- Backend API for orders and catering requests
