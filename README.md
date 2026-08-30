# 🍽️ MS RESTAURANT & LOUNGE - Modern E-Commerce Web App & Supabase Admin Panel

An ultra-modern, high-converting e-commerce restaurant website and kitchen operations management portal crafted with **HTML5, CSS3, Vanilla JavaScript**, and backed by **Supabase PostgreSQL Cloud**.

---

## 🌟 Key Features

### 🛒 1. Customer E-Commerce Experience (`index.html`)
- **Luxury Aesthetic**: Obsidian dark theme with imperial gold & ember flame accents, glassmorphic navigation, micro-interactions, and typography.
- **Dynamic Food Catalog**:
  - 8 Culinary Categories: *Royal Starters, Signature Grills & Steaks, Biryanis & Karahi, Gourmet Burgers & Pizzas, Artisan Pastas, Euphoric Desserts, Craft Elixirs*.
  - Real-time instant search by dish name, spice level, or ingredients.
  - Dietary Filters (*100% Halal, Vegetarian, Vegan, Spicy & Hot, Chef's Specials*).
  - Sorting (*Featured, Price: Low to High, Price: High to Low, Highest Rated*).
- **Dish Quick-View Modal**:
  - Full ingredient transparency, portion notes, calorie indicators, and custom cooking instructions.
- **Interactive Slide-Over Shopping Basket**:
  - Real-time quantity adjustment (+ / -), item removal, cooking notes per item.
  - Live **Free Delivery Progress Meter** (Free express delivery on orders over $40).
  - Promotional Coupon Codes:
    - `MSROYAL20` -> 20% OFF Entire Order
    - `FREEDEL` -> Free Express Delivery
    - `FEAST10` -> $10 Instant Voucher
    - `MSWELCOME` -> 15% OFF Welcome Deal
  - Comprehensive bill breakdown: Subtotal, Discount, Delivery Fee, Tax (5%), Grand Total.
- **Multi-Step Checkout**:
  - Order types: *Home Delivery*, *Takeaway / Pickup*, *Dine-In Table*.
  - Payment modes: *Cash on Delivery (COD)*, *Credit/Debit Card*, *Digital Wallet / UPI*.
  - Synthesizer audio fanfare on order placement (via Web Audio API).
- **Live Order Tracking**:
  - Real-time status lookup using Order Code (e.g. `MS-849201`).
  - Animated 4-step progress timeline: *Order Received ➔ Chef Preparing ➔ Out for Delivery ➔ Delivered*.
- **VIP Table Reservation**:
  - Date, time, party size, and zone selection (*VIP Royal Lounge, Rooftop Garden, Candlelight Corner, Grand Hall*).
  - Generates a digital printable **VIP Reservation Pass** with barcode and reservation code.
- **Customer Reviews & Feedback**:
  - Real-time patron reviews with star rating breakdown and interactive submission form.

---

### 🛡️ 2. Admin Operations Management Panel (`admin.html`)
- **Admin Authentication**: Passcode gateway (Demo Passcode: `admin123` or `ms2026`).
- **Live KPI Overview**: Real-time revenue ($), total orders, active kitchen orders, menu count, and reservations.
- **Live Order Management**:
  - Real-time incoming orders feed.
  - 1-Click status advancements (*Pending ➔ Preparing ➔ Out for Delivery ➔ Delivered*).
  - Printable **Kitchen Order Ticket (KOT)** and customer receipts formatted for 80mm thermal receipt printers.
- **Menu Management (Full CRUD)**:
  - Add new dishes with image URL, pricing, strike-through discounts, spicy levels, prep time, and badges.
  - In-place dish editing.
  - Instant stock availability toggle (*In Stock / Out of Stock* switch).
  - Dish deletion with confirmation.
- **Table Bookings Manager**: View, confirm, or cancel table reservations.
- **Supabase Cloud Synchronization & Seeder**:
  - Enter Supabase Project URL and Anon API key directly in the UI.
  - **1-Click Seed Database Button**: Populates 20+ gourmet dishes into Supabase automatically!
  - Seamless LocalStorage fallback engine: If Supabase keys are not yet entered, the entire app works flawlessly in local demo mode.

---

## 📂 Project Structure

```
students_projetcs/
│
├── index.html                   # Customer E-Commerce Restaurant Website
├── admin.html                   # Admin & Kitchen Management Portal
├── schema.sql                   # Complete Supabase PostgreSQL Schema & Seed SQL
├── README.md                    # Documentation & Setup Guide
│
├── css/
│   ├── style.css                # Base theme tokens, navbar, hero, cart drawer, modals
│   ├── menu.css                 # Food catalog, dish cards, quick view, checkout, tracking
│   ├── admin.css                # Admin dashboard layout, tables, status pills, KOT print
│   └── responsive.css           # Mobile & tablet responsive adaptations
│
└── js/
    ├── menu-data.js             # Initial 20+ gourmet dishes catalog with photos & nutritional info
    ├── sound-effects.js         # Web Audio API synthesizer for sound feedback (no external assets)
    ├── supabase-client.js       # Unified data service (Supabase SDK + LocalStorage fallback)
    ├── app.js                   # Customer application controller (Cart, Checkout, Tracker, Booking)
    └── admin.js                 # Admin dashboard controller (Auth, CRUD, Orders, KOT Print)
```

---

## 🚀 How to Run the Website

### Option 1: Direct Browser Launch
Simply double-click `index.html` (for customer website) or `admin.html` (for admin dashboard) in any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Safari).

### Option 2: Local HTTP Server (Recommended)
Using Python:
```bash
python -m http.server 8000
```
Then visit:
- **Customer Storefront**: `http://localhost:8000/index.html`
- **Admin Dashboard**: `http://localhost:8000/admin.html` (Passcode: `admin123`)

---

## ⚡ Connecting to Supabase Cloud Backend

1. **Create a Free Supabase Project**:
   - Go to [supabase.com](https://supabase.com) and create a free account & project.

2. **Run the Database Schema**:
   - Open your project dashboard on Supabase.
   - Navigate to **SQL Editor** on the left sidebar.
   - Open the `schema.sql` file from this project, copy its entire contents, paste it into the Supabase SQL editor, and click **Run**.
   - This creates tables for `menu_items`, `orders`, `reservations`, and `reviews` with Row Level Security (RLS) policies and seeds initial dishes.

3. **Get Your API Credentials**:
   - On Supabase, navigate to **Project Settings** ➔ **API**.
   - Copy your **Project URL** (e.g. `https://xyzabcdef.supabase.co`).
   - Copy your **anon / public key**.

4. **Connect via Admin Panel**:
   - Open `admin.html`, unlock with passcode `admin123`.
   - Click **Supabase Setup** in the top bar (or the **Supabase Settings** tab in the sidebar).
   - Paste your **Project URL** and **Anon Key**, then click **Save & Connect Supabase**.
   - You can also click **Seed 20+ Dishes to Supabase** to populate fresh items anytime!

---

## 🎨 Color Palette & Typography

- **Obsidian Black**: `#0A0C10` / `#11141C` / `#161A24`
- **Imperial Gold**: `#D4AF37` / `#F3E5AB` / `#AA820A`
- **Flame Orange**: `#FF6B35`
- **Emerald Green**: `#10B981`
- **Fonts**: `Cinzel` (Headings) + `Plus Jakarta Sans` (Body & UI)
