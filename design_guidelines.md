# Nielskitchen Design Guidelines

## Design Approach
**Luxury Restaurant Reference-Based Design** - Drawing inspiration from premium food delivery platforms (Uber Eats Black, Caviar) with a distinctive Nigerian cuisine identity.

## Brand Identity
**Black + Gold Premium Theme**
- Primary: Deep black backgrounds (#000000 to #0a0a0a)
- Accent: Rich gold (#D4AF37, #FFD700) for CTAs, borders, highlights
- Supporting: Warm charcoal (#1a1a1a, #2a2a2a) for cards/sections
- Text: White/cream for primary content, soft gold for accents

## Typography
- **Headings**: Elegant serif or sophisticated sans-serif (Playfair Display, Cormorant Garamond, or Montserrat)
  - H1: Bold, 48-56px desktop / 32-40px mobile
  - H2: Semibold, 36-42px desktop / 28-32px mobile
  - H3: Medium, 24-28px
- **Body**: Clean sans-serif (Inter, Lato), 16-18px, excellent readability on dark backgrounds
- **Prices**: Bold, gold-colored, prominent sizing

## Layout System
**Spacing**: Tailwind units of 4, 6, 8, 12, 16, 20 for consistent rhythm
- Section padding: py-20 desktop, py-12 mobile
- Card spacing: p-6 to p-8
- Component gaps: gap-4 to gap-8

## Navigation
**Sticky top nav** with black background, subtle gold bottom border
- Logo (left): Black + gold lockup
- Nav links (center): Home | Catering | Mocktails
- Cart icon (right): Gold, shows item count badge
- Mobile: Hamburger menu, slide-in drawer

## Page Structures

### Home (Food Ordering)
**Hero Section** (80vh): Full-bleed dark background with subtle gold gradient overlay
- Large centered headline: "Nielskitchen"
- Subheadline: "Fresh Nigerian catering & trays made with love"
- Two CTAs: Primary gold "Order Food" + Secondary outlined "Request Catering"
- Include a high-quality Nigerian cuisine hero image with subtle overlay

**Menu Section**:
- Search bar: Black input with gold focus ring, icon
- Category filter tabs: Horizontal scroll on mobile, gold active state underline
- Food grid: 2 columns mobile, 3-4 columns desktop
- **Food cards**: Charcoal background, gold border on hover, subtle shadow
  - Large food name (white, bold)
  - Optional description (gray-300)
  - Price options as gold badges
  - "Add to Cart" button (gold) or "Price on Request" badge (outlined gold)

**Cart Drawer**: Slide from right, black background, gold header
- Item list with quantity controls (gold +/-)
- Subtotal in large gold text
- "Place Order" button (full-width gold)

**Checkout Modal**: Centered overlay, black card with gold accents
- Form sections clearly divided
- Gold submit button
- Success state: Gold checkmark icon, confirmation message

### Catering Page
**Hero Banner**: Premium imagery of plated Nigerian dishes, gold overlay text
- Headline emphasizing luxury catering service
- "Start Catering Request" CTA (prominent gold button)

**Catering Form**: Single column, progressive sections with gold section headers
- Group fields logically: Customer Info → Event Details → Guest Count → Budget → Menu → Services → Notes
- All inputs: Black background, gold borders, white text
- Checkboxes: Gold when selected
- Kids meal section: Conditionally visible with smooth transition
- Submit button: Large gold with hover glow effect

### Mocktails Page
**Header**: "Mocktails & Specialty Drinks (Non-Alcoholic)" - elegant gold accent
**Drink Cards**: 2 columns mobile, 3-4 desktop, masonry grid layout
- Card design: Black background, gold top border accent
- Drink name: Large, elegant typography
- Ingredients: Bulleted list, soft white/cream text
- Optional: Small decorative gold icon per drink type

## Component Library

**Buttons**:
- Primary: Gold background, black text, hover glow
- Secondary: Gold border, gold text, hover fill
- Disabled: Gray-600 background, gray-400 text

**Cards**: Charcoal background, rounded corners (8-12px), subtle shadow, gold border on hover/active

**Form Inputs**: Black background, gold border, white text, gold focus ring, placeholders in gray-400

**Badges**: Small gold outlined pills for "Price on Request", category tags

**Icons**: Use Heroicons in gold for UI elements (cart, search, menu, checkmarks)

## Visual Enhancements
- **Subtle animations**: Fade-in on scroll, smooth hover transitions (0.3s ease)
- **Gold glow effects**: On CTAs and active cards (box-shadow with gold rgba)
- **Dividers**: Thin gold lines (1px) between major sections
- **Gradients**: Subtle gold-to-transparent overlays on hero images

## Footer
Black background, gold top border
- Three columns desktop, stacked mobile
- Contact info, social placeholders (gold icons), quick links
- Copyright in gray-400

## Images
**Required Images**:
1. **Hero (Home)**: Nigerian cuisine spread - jollof rice, plantains, proteins - professional food photography, warm lighting (full-width, 80vh)
2. **Catering Hero**: Elegant event setup with Nigerian dishes, serving trays, upscale presentation (full-width, 60vh)
3. **Optional**: Category icons or small accent images for food sections

All images: Dark overlays to maintain text readability, gold tint filters for brand consistency