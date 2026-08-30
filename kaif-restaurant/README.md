# ✨ Kaif Restaurant - Ultra-Aesthetic Fine Dining Website

An ultra-luxurious, animation-rich website crafted with modern **HTML5, CSS3, and Vanilla JavaScript** for **Kaif Restaurant** (*"The Euphoria of Fine Dining"*).

---

## 📂 Project Structure

```
kaif-restaurant/
│
├── index.html                  # Main single-page application & semantic layout
│
├── css/
│   ├── style.css               # Luxury theme tokens, typography, glassmorphic layout, buttons, modals
│   ├── animations.css          # Floating items, golden shimmers, 3D tilt, custom cursor & scroll reveals
│   └── responsive.css          # Breakpoints for Mobile (320px+), Tablet, Desktop, & 4K screens
│
├── js/
│   ├── main.js                 # Sticky header blur, mobile drawer, menu filtering, Web Audio synthesizer
│   ├── animations.js           # Ember particle canvas, 3D card tilt physics, custom cursor, counter stats
│   └── reservation.js          # Interactive table reservation system, modal VIP voucher pass generator
│
└── README.md                   # Project documentation & guide
```

---

## 🌟 Key Features & Animations

1. **Ambient Firefly & Ember Canvas Engine**:
   - Canvas-based glowing amber particles drifting across the dark obsidian backdrop.
2. **Interactive 3D Card Tilt & Mouse Parallax**:
   - Moving cards and hero dishes react in 3D perspective to mouse position.
3. **Custom Cursor Follower**:
   - Lagging spring-physics circular cursor with glow expansion on hoverable elements.
4. **Ambient Lounge Audio Synthesizer (Web Audio API)**:
   - Built-in soothing ambient pentatonic lounge synthesizer chord toggle without external audio file dependencies.
5. **Interactive Categorized Menu Filter**:
   - Smoothly filter between *Royal Starters, Artisan Grills, Signature Mains, Euphoric Desserts, Craft Elixirs*.
6. **Multi-Step Table Booking & VIP Voucher Pass**:
   - Interactive booking form that generates a digital printable VIP Pass voucher with barcode and reservation ID.
7. **Dish Quick-View Modal**:
   - High-res preview modal for menu items.
8. **Fully Responsive**:
   - Seamless fluid experience from 320px mobile screens to large desktop monitors.

---

## 🚀 How to Run the Website

### Option 1: Direct File Open
Simply double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, Safari).

### Option 2: Live Server (Recommended)
If using VS Code:
1. Right-click `index.html`
2. Select **"Open with Live Server"**

Or with Python:
```bash
cd kaif-restaurant
python -m http.server 8000
```
Then visit `http://localhost:8000` in your web browser.

---

## 🎨 Design System & Palette

- **Obsidian Black**: `#0A0B0E` / `#12141A`
- **Champagne & Imperial Gold**: `#D4AF37` / `#F3E5AB` / `#AA820A`
- **Ambient Amber**: `rgba(245, 158, 11, 0.15)`
- **Typography**: `Cinzel` & `Cormorant Garamond` (Headings) + `Plus Jakarta Sans` (Body) + `Italianno` (Accent Script)
