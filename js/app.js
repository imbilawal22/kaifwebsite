/**
 * MS RESTAURANT - Main Customer Web App (js/app.js)
 * High-performance e-commerce shopping, menu filtering, checkout, tracking & booking
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global State
  const state = {
    menuItems: [],
    filteredItems: [],
    selectedCategory: 'all',
    selectedDiet: 'all',
    searchQuery: '',
    sortBy: 'default',
    cart: JSON.parse(localStorage.getItem('ms_cart') || '[]'),
    appliedCoupon: null,
    discountAmount: 0,
    quickViewItem: null,
    deliveryFeeBase: 4.99,
    freeDeliveryThreshold: 40.00,
    taxRate: 0.05
  };

  // Coupons database
  const COUPONS = {
    'MSROYAL20': { type: 'percent', value: 0.20, label: '20% OFF' },
    'FREEDEL': { type: 'free_shipping', value: 0, label: 'Free Delivery' },
    'FEAST10': { type: 'fixed', value: 10.00, label: '$10 OFF' },
    'MSWELCOME': { type: 'percent', value: 0.15, label: '15% OFF Welcome Deal' }
  };

  // DOM Elements
  const dishesGrid = document.getElementById('dishesGrid');
  const categoryTabs = document.getElementById('categoryTabs');
  const dietaryFilters = document.getElementById('dietaryFilters');
  const searchInput = document.getElementById('menuSearchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const sortSelect = document.getElementById('sortSelect');
  const cartBtn = document.getElementById('cartBtn');
  const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  const cartBadge = document.getElementById('cartBadge');
  const cartBody = document.getElementById('cartBody');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartDiscountEl = document.getElementById('cartDiscount');
  const cartDeliveryEl = document.getElementById('cartDelivery');
  const cartTaxEl = document.getElementById('cartTax');
  const cartTotalEl = document.getElementById('cartTotal');
  const freeDelBar = document.getElementById('freeDelProgress');
  const freeDelText = document.getElementById('freeDelText');
  const couponInput = document.getElementById('couponInput');
  const applyCouponBtn = document.getElementById('applyCouponBtn');
  const proceedCheckoutBtn = document.getElementById('proceedCheckoutBtn');

  // Modals
  const quickViewModal = document.getElementById('quickViewModal');
  const checkoutModal = document.getElementById('checkoutModal');
  const trackingModal = document.getElementById('trackingModal');
  const vipPassModal = document.getElementById('vipPassModal');
  const reviewModal = document.getElementById('reviewModal');

  // Forms
  const checkoutForm = document.getElementById('checkoutForm');
  const reservationForm = document.getElementById('reservationForm');
  const reviewForm = document.getElementById('reviewForm');
  const orderTrackForm = document.getElementById('orderTrackForm');

  // Header Scroll Effect
  const headerMain = document.getElementById('headerMain');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      headerMain.classList.add('scrolled');
    } else {
      headerMain.classList.remove('scrolled');
    }
  });

  // Mobile Menu Toggle
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const navLinks = document.getElementById('navLinks');
  if (mobileMenuToggle && navLinks) {
    mobileMenuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('mobile-open');
    });
    // Close on link click
    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('mobile-open'));
    });
  }

  // Audio Toggle
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
      const isMuted = window.soundEngine.toggleMute();
      soundToggleBtn.innerHTML = isMuted ? '<i class="fas fa-volume-mute"></i>' : '<i class="fas fa-volume-up"></i>';
      showToast(isMuted ? 'Sound muted' : 'Sound enabled', 'info');
    });
  }

  // ==========================================
  // INITIALIZATION
  // ==========================================
  async function initApp() {
    await loadMenu();
    await loadReviews();
    updateCartUI();
    setupEventListeners();
  }

  async function loadMenu() {
    if (dishesGrid) {
      dishesGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 4rem 0;">
          <i class="fas fa-spinner fa-spin fa-2x" style="color: var(--gold-primary);"></i>
          <p style="margin-top: 1rem; color: var(--text-muted);">Curating exquisite dishes...</p>
        </div>
      `;
    }
    state.menuItems = await window.db.getMenuItems();
    filterAndRenderDishes();
  }

  // ==========================================
  // FILTER & RENDER DISHES
  // ==========================================
  function filterAndRenderDishes() {
    let list = [...state.menuItems];

    // Category Filter
    if (state.selectedCategory !== 'all') {
      list = list.filter(item => item.category === state.selectedCategory);
    }

    // Dietary Filter
    if (state.selectedDiet !== 'all') {
      list = list.filter(item => {
        if (state.selectedDiet === 'spicy') return (item.spicy_level || 0) > 1;
        if (state.selectedDiet === 'featured') return item.is_featured;
        return item.dietary === state.selectedDiet;
      });
    }

    // Search Query
    if (state.searchQuery.trim() !== '') {
      const q = state.searchQuery.toLowerCase();
      list = list.filter(item => 
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.ingredients && item.ingredients.toLowerCase().includes(q))
      );
    }

    // Sort By
    if (state.sortBy === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    state.filteredItems = list;
    renderDishesGrid(list);
  }

  function renderDishesGrid(items) {
    if (!dishesGrid) return;

    if (items.length === 0) {
      dishesGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem;">
          <i class="fas fa-utensils fa-3x" style="color: var(--text-muted); opacity: 0.3; margin-bottom: 1rem;"></i>
          <h3 style="font-size: 1.3rem; margin-bottom: 0.5rem;">No Dishes Found</h3>
          <p style="color: var(--text-muted); font-size: 0.9rem;">Try selecting a different category or refining your search term.</p>
        </div>
      `;
      return;
    }

    dishesGrid.innerHTML = items.map(dish => {
      const isAvailable = dish.is_available !== false;
      const spicyIcons = dish.spicy_level > 0 ? `<span style="color: #ff6b35;" title="Spiciness: Level ${dish.spicy_level}">🌶️ ${dish.spicy_level > 1 ? '🌶️' : ''}</span>` : '';
      
      let badgeHtml = '';
      if (dish.badge) {
        badgeHtml = `<span class="dish-badge">${dish.badge}</span>`;
      } else if (dish.original_price && dish.original_price > dish.price) {
        const discountPct = Math.round(((dish.original_price - dish.price) / dish.original_price) * 100);
        badgeHtml = `<span class="dish-badge" style="background: var(--flame-orange); color: #fff;">${discountPct}% OFF</span>`;
      }

      return `
        <div class="dish-card" data-id="${dish.id}">
          <div class="dish-media">
            <img src="${dish.image_url}" alt="${dish.name}" class="dish-img" loading="lazy">
            ${badgeHtml}
            <button class="dish-quickview-btn" onclick="window.app.openQuickView('${dish.id}')" title="Quick View">
              <i class="fas fa-eye"></i>
            </button>
            <div class="dish-prep-time">
              <i class="far fa-clock"></i> ${dish.prep_time || '15-20 min'}
            </div>
          </div>
          <div class="dish-content">
            <div class="dish-header">
              <h4 class="dish-title">${dish.name}</h4>
              <span class="dish-rating"><i class="fas fa-star"></i> ${dish.rating || '4.9'}</span>
            </div>
            <p class="dish-desc">${dish.description || ''}</p>
            <div class="dish-footer">
              <div class="dish-pricing">
                <span class="current-price">$${Number(dish.price).toFixed(2)}</span>
                ${dish.original_price ? `<span class="original-price">$${Number(dish.original_price).toFixed(2)}</span>` : ''}
              </div>
              ${isAvailable ? `
                <button class="add-cart-btn" onclick="window.app.addToCart('${dish.id}')">
                  <i class="fas fa-plus"></i> Add
                </button>
              ` : `
                <button class="add-cart-btn" disabled style="opacity: 0.5; cursor: not-allowed;">
                  Sold Out
                </button>
              `}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // ==========================================
  // SHOPPING CART OPERATIONS
  // ==========================================
  function addToCart(dishId, quantity = 1, notes = '', addons = []) {
    const dish = state.menuItems.find(item => item.id === dishId);
    if (!dish) return;

    window.soundEngine.playAddToCart();

    const existingIndex = state.cart.findIndex(c => c.id === dishId && c.notes === notes);
    if (existingIndex > -1) {
      state.cart[existingIndex].quantity += quantity;
    } else {
      state.cart.push({
        id: dish.id,
        name: dish.name,
        price: dish.price,
        image_url: dish.image_url,
        quantity: quantity,
        notes: notes,
        addons: addons
      });
    }

    saveCart();
    updateCartUI();
    showToast(`Added ${quantity}x "${dish.name}" to cart!`, 'success');
  }

  function updateQuantity(index, delta) {
    if (state.cart[index]) {
      state.cart[index].quantity += delta;
      if (state.cart[index].quantity <= 0) {
        state.cart.splice(index, 1);
      }
      saveCart();
      updateCartUI();
      window.soundEngine.playClick();
    }
  }

  function removeFromCart(index) {
    if (state.cart[index]) {
      const removed = state.cart.splice(index, 1);
      saveCart();
      updateCartUI();
      showToast(`Removed "${removed[0].name}"`, 'info');
      window.soundEngine.playClick();
    }
  }

  function saveCart() {
    localStorage.setItem('ms_cart', JSON.stringify(state.cart));
  }

  function calculateCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Discount
    let discount = 0;
    if (state.appliedCoupon) {
      if (state.appliedCoupon.type === 'percent') {
        discount = subtotal * state.appliedCoupon.value;
      } else if (state.appliedCoupon.type === 'fixed') {
        discount = Math.min(subtotal, state.appliedCoupon.value);
      }
    }

    // Delivery Fee
    let deliveryFee = subtotal > 0 ? state.deliveryFeeBase : 0;
    if (subtotal >= state.freeDeliveryThreshold || (state.appliedCoupon && state.appliedCoupon.type === 'free_shipping')) {
      deliveryFee = 0;
    }

    // Tax
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * state.taxRate;
    const grandTotal = taxableAmount + deliveryFee + tax;

    return {
      subtotal,
      discount,
      deliveryFee,
      tax,
      grandTotal,
      totalCount: state.cart.reduce((sum, item) => sum + item.quantity, 0)
    };
  }

  function updateCartUI() {
    const totals = calculateCartTotals();

    // Badge
    if (cartBadge) {
      cartBadge.textContent = totals.totalCount;
      cartBadge.style.display = totals.totalCount > 0 ? 'flex' : 'none';
    }

    // Free delivery progress
    if (freeDelBar && freeDelText) {
      if (totals.subtotal >= state.freeDeliveryThreshold) {
        freeDelBar.style.width = '100%';
        freeDelText.innerHTML = `<span>🎉 <strong>Free Delivery Unlocked!</strong></span>`;
      } else {
        const remaining = (state.freeDeliveryThreshold - totals.subtotal).toFixed(2);
        const percent = Math.min(100, (totals.subtotal / state.freeDeliveryThreshold) * 100);
        freeDelBar.style.width = `${percent}%`;
        freeDelText.innerHTML = `<span>Add <strong>$${remaining}</strong> for Free Express Delivery</span>`;
      }
    }

    // Cart Items Rendering
    if (cartBody) {
      if (state.cart.length === 0) {
        cartBody.innerHTML = `
          <div class="cart-empty-state">
            <i class="fas fa-shopping-bag cart-empty-icon"></i>
            <h4 style="font-size: 1.1rem; color: #fff;">Your Cart is Empty</h4>
            <p style="font-size: 0.85rem;">Discover our culinary delights and add your favorite dishes.</p>
            <button class="btn-outline" style="margin-top: 0.5rem;" onclick="document.getElementById('cartDrawerOverlay').classList.remove('open')">Browse Menu</button>
          </div>
        `;
      } else {
        cartBody.innerHTML = state.cart.map((item, idx) => `
          <div class="cart-item">
            <img src="${item.image_url}" alt="${item.name}" class="cart-item-thumb">
            <div class="cart-item-details">
              <h4>${item.name}</h4>
              <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
              ${item.notes ? `<div class="cart-item-notes"><i class="fas fa-pen-nib"></i> ${item.notes}</div>` : ''}
            </div>
            <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.4rem;">
              <button class="cart-item-remove" onclick="window.app.removeFromCart(${idx})" title="Remove item">
                <i class="fas fa-trash-alt"></i>
              </button>
              <div class="cart-qty-ctrls">
                <button class="qty-btn" onclick="window.app.updateQuantity(${idx}, -1)">-</button>
                <span class="qty-val">${item.quantity}</span>
                <button class="qty-btn" onclick="window.app.updateQuantity(${idx}, 1)">+</button>
              </div>
            </div>
          </div>
        `).join('');
      }
    }

    // Bill Elements
    if (cartSubtotalEl) cartSubtotalEl.textContent = `$${totals.subtotal.toFixed(2)}`;
    if (cartDiscountEl) {
      cartDiscountEl.textContent = `-$${totals.discount.toFixed(2)}`;
      cartDiscountEl.parentElement.style.display = totals.discount > 0 ? 'flex' : 'none';
    }
    if (cartDeliveryEl) {
      cartDeliveryEl.textContent = totals.deliveryFee === 0 ? 'FREE' : `$${totals.deliveryFee.toFixed(2)}`;
    }
    if (cartTaxEl) cartTaxEl.textContent = `$${totals.tax.toFixed(2)}`;
    if (cartTotalEl) cartTotalEl.textContent = `$${totals.grandTotal.toFixed(2)}`;

    // Disable proceed button if cart empty
    if (proceedCheckoutBtn) {
      proceedCheckoutBtn.disabled = state.cart.length === 0;
      proceedCheckoutBtn.style.opacity = state.cart.length === 0 ? '0.5' : '1';
    }
  }

  // ==========================================
  // QUICK VIEW MODAL
  // ==========================================
  function openQuickView(dishId) {
    const dish = state.menuItems.find(i => i.id === dishId);
    if (!dish) return;
    state.quickViewItem = dish;

    const content = document.getElementById('quickViewBody');
    if (content) {
      content.innerHTML = `
        <div class="quickview-grid">
          <div>
            <img src="${dish.image_url}" alt="${dish.name}" class="quickview-img">
          </div>
          <div class="quickview-info">
            <div class="quickview-tags">
              <span class="quickview-tag" style="color: var(--gold-primary); text-transform: uppercase;">${dish.category}</span>
              <span class="quickview-tag"><i class="fas fa-star" style="color: var(--gold-primary);"></i> ${dish.rating || '4.9'}</span>
              ${dish.calories ? `<span class="quickview-tag"><i class="fas fa-fire"></i> ${dish.calories}</span>` : ''}
            </div>
            <h3 class="quickview-title">${dish.name}</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary);">${dish.description || ''}</p>
            
            <div class="quickview-ingredients">
              <strong>Ingredients:</strong> ${dish.ingredients || 'Fresh artisan ingredients sourced daily.'}
            </div>

            <div class="form-group" style="margin-top: 0.5rem;">
              <label style="font-size: 0.8rem; font-weight: 700;">Special Instructions / Cooking Notes:</label>
              <input type="text" id="quickViewNotes" class="form-control" placeholder="e.g. Less spicy, dressing on side">
            </div>

            <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-glass);">
              <span style="font-family: var(--font-serif); font-size: 1.5rem; font-weight: 800; color: var(--gold-primary);">$${Number(dish.price).toFixed(2)}</span>
              <button class="btn-primary" onclick="window.app.addQuickViewToCart()">
                <i class="fas fa-shopping-bag"></i> Add to Cart
              </button>
            </div>
          </div>
        </div>
      `;
    }

    if (quickViewModal) quickViewModal.classList.add('open');
  }

  function addQuickViewToCart() {
    if (!state.quickViewItem) return;
    const notesInput = document.getElementById('quickViewNotes');
    const notes = notesInput ? notesInput.value.trim() : '';
    addToCart(state.quickViewItem.id, 1, notes);
    if (quickViewModal) quickViewModal.classList.remove('open');
  }

  // ==========================================
  // CHECKOUT & ORDER SUBMISSION
  // ==========================================
  function openCheckoutModal() {
    if (state.cart.length === 0) {
      showToast('Your cart is empty!', 'error');
      return;
    }
    const totals = calculateCartTotals();
    const miniSummary = document.getElementById('checkoutSummaryMini');
    if (miniSummary) {
      miniSummary.innerHTML = `
        <div style="background: var(--bg-card); border: 1px solid var(--border-glass); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1rem;">
          <div style="display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 0.5rem;">
            <span>Items (${totals.totalCount}):</span>
            <span class="text-gold">$${totals.grandTotal.toFixed(2)}</span>
          </div>
          <p style="font-size: 0.8rem; color: var(--text-muted);">${state.cart.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
        </div>
      `;
    }

    if (cartDrawerOverlay) cartDrawerOverlay.classList.remove('open');
    if (checkoutModal) checkoutModal.classList.add('open');
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('checkoutName').value.trim();
    const phone = document.getElementById('checkoutPhone').value.trim();
    const email = document.getElementById('checkoutEmail').value.trim();
    const address = document.getElementById('checkoutAddress').value.trim();
    const notes = document.getElementById('checkoutNotes').value.trim();
    const orderType = document.querySelector('input[name="orderType"]:checked')?.value || 'delivery';
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'cash_on_delivery';

    if (!name || !phone || (orderType === 'delivery' && !address)) {
      showToast('Please complete all required fields', 'error');
      return;
    }

    const totals = calculateCartTotals();
    const submitBtn = checkoutForm.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Placing Order...';
    }

    const payload = {
      customer_name: name,
      customer_phone: phone,
      customer_email: email,
      order_type: orderType,
      delivery_address: address,
      items: state.cart,
      subtotal: totals.subtotal,
      discount: totals.discount,
      delivery_fee: totals.deliveryFee,
      tax: totals.tax,
      total_amount: totals.grandTotal,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'card' ? 'paid' : 'pending',
      order_notes: notes
    };

    const result = await window.db.createOrder(payload);

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Place Order Now';
    }

    if (result.success) {
      window.soundEngine.playSuccess();
      state.cart = [];
      saveCart();
      updateCartUI();
      if (checkoutModal) checkoutModal.classList.remove('open');
      checkoutForm.reset();

      // Open tracking modal with new order details
      renderLiveOrderTracking(result.data);
      showToast(`Order Placed Successfully! Code: ${result.data.order_code}`, 'success');
    } else {
      showToast('Failed to place order. Please try again.', 'error');
    }
  }

  // ==========================================
  // LIVE ORDER TRACKING
  // ==========================================
  async function searchAndTrackOrder(code) {
    if (!code) return;
    const order = await window.db.getOrderByCode(code);
    if (!order) {
      showToast(`No order found with code "${code}"`, 'error');
      return;
    }
    renderLiveOrderTracking(order);
  }

  function renderLiveOrderTracking(order) {
    const trackBody = document.getElementById('trackingModalBody');
    if (!trackBody) return;

    const statusList = ['pending', 'preparing', 'out_for_delivery', 'delivered'];
    const currentIdx = statusList.indexOf(order.status || 'pending');

    trackBody.innerHTML = `
      <div class="tracking-header">
        <h4>Order Status Tracking</h4>
        <div class="tracking-code-pill">
          <span>${order.order_code}</span>
          <i class="far fa-copy" onclick="navigator.clipboard.writeText('${order.order_code}'); alert('Order code copied!');" style="cursor: pointer; font-size: 0.9rem;" title="Copy Code"></i>
        </div>
        <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.5rem;">Estimated Delivery: <strong>25-35 Minutes</strong></p>
      </div>

      <div class="tracking-timeline">
        <div class="timeline-step ${currentIdx >= 0 ? (currentIdx === 0 ? 'active' : 'completed') : ''}">
          <div class="timeline-dot"><i class="fas fa-check"></i></div>
          <h5>Order Received</h5>
          <p>Your order has been sent to our kitchen team.</p>
        </div>
        <div class="timeline-step ${currentIdx >= 1 ? (currentIdx === 1 ? 'active' : 'completed') : ''}">
          <div class="timeline-dot"><i class="fas fa-fire-burner"></i></div>
          <h5>Master Chef Preparing</h5>
          <p>Fresh ingredients are sizzling in our kitchen.</p>
        </div>
        <div class="timeline-step ${currentIdx >= 2 ? (currentIdx === 2 ? 'active' : 'completed') : ''}">
          <div class="timeline-dot"><i class="fas fa-motorcycle"></i></div>
          <h5>Out for Delivery</h5>
          <p>Our priority courier is racing to your doorstep.</p>
        </div>
        <div class="timeline-step ${currentIdx >= 3 ? 'completed' : ''}">
          <div class="timeline-dot"><i class="fas fa-hand-holding-heart"></i></div>
          <h5>Delivered & Enjoy!</h5>
          <p>Bon Appétit! Have a wonderful dining experience.</p>
        </div>
      </div>

      <div style="background: var(--bg-card); border: 1px solid var(--border-glass); border-radius: var(--radius-md); padding: 1.2rem; margin-top: 1.5rem;">
        <h5 style="font-size: 0.95rem; margin-bottom: 0.6rem; color: #fff;">Order Summary (${order.customer_name})</h5>
        <div style="display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.85rem; color: var(--text-secondary);">
          ${order.items.map(item => `
            <div style="display: flex; justify-content: space-between;">
              <span>${item.quantity}x ${item.name}</span>
              <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          `).join('')}
          <div style="border-top: 1px solid var(--border-glass); padding-top: 0.5rem; display: flex; justify-content: space-between; font-weight: 800; color: var(--gold-primary);">
            <span>Total Paid:</span>
            <span>$${Number(order.total_amount).toFixed(2)}</span>
          </div>
        </div>
      </div>
    `;

    if (trackingModal) trackingModal.classList.add('open');
  }

  // ==========================================
  // TABLE RESERVATIONS
  // ==========================================
  async function handleReservationSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('resName').value.trim();
    const phone = document.getElementById('resPhone').value.trim();
    const email = document.getElementById('resEmail').value.trim();
    const guests = parseInt(document.getElementById('resGuests').value, 10) || 2;
    const date = document.getElementById('resDate').value;
    const time = document.getElementById('resTime').value;
    const tableType = document.getElementById('resTableType').value;
    const requests = document.getElementById('resRequests').value.trim();

    if (!name || !phone || !date || !time) {
      showToast('Please fill in required reservation details', 'error');
      return;
    }

    const payload = {
      customer_name: name,
      customer_phone: phone,
      customer_email: email,
      guests: guests,
      reservation_date: date,
      time_slot: time,
      table_type: tableType,
      special_requests: requests
    };

    const result = await window.db.createReservation(payload);

    if (result.success) {
      window.soundEngine.playSuccess();
      reservationForm.reset();
      renderVipVoucher(result.data);
      showToast(`Reservation Confirmed! Code: ${result.data.booking_code}`, 'success');
    } else {
      showToast('Reservation could not be processed.', 'error');
    }
  }

  function renderVipVoucher(booking) {
    const passBody = document.getElementById('vipPassBody');
    if (!passBody) return;

    passBody.innerHTML = `
      <div class="vip-pass-card">
        <div style="font-size: 0.8rem; letter-spacing: 4px; text-transform: uppercase; color: var(--gold-primary); font-weight: 700; margin-bottom: 0.5rem;">VIP RESERVATION PASS</div>
        <h2 style="font-family: var(--font-serif); font-size: 1.8rem; margin-bottom: 1rem;">MS RESTAURANT & LOUNGE</h2>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: left; background: rgba(0,0,0,0.3); padding: 1.2rem; border-radius: var(--radius-md); font-size: 0.88rem;">
          <div>
            <span style="color: var(--text-muted); display: block; font-size: 0.75rem;">GUEST NAME</span>
            <strong>${booking.customer_name}</strong>
          </div>
          <div>
            <span style="color: var(--text-muted); display: block; font-size: 0.75rem;">PARTY SIZE</span>
            <strong>${booking.guests} Guests</strong>
          </div>
          <div>
            <span style="color: var(--text-muted); display: block; font-size: 0.75rem;">DATE & TIME</span>
            <strong>${booking.reservation_date} @ ${booking.time_slot}</strong>
          </div>
          <div>
            <span style="color: var(--text-muted); display: block; font-size: 0.75rem;">TABLE ZONE</span>
            <strong class="text-gold">${booking.table_type}</strong>
          </div>
        </div>

        <div class="vip-pass-barcode">||| | | || ||| || ||| | ${booking.booking_code} | |||| | |</div>
        <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 1rem;">Please present this digital pass upon arrival at the VIP Host Stand.</p>
        
        <button class="btn-primary" style="margin-top: 1.5rem;" onclick="window.print()">
          <i class="fas fa-print"></i> Print VIP Pass
        </button>
      </div>
    `;

    if (vipPassModal) vipPassModal.classList.add('open');
  }

  // ==========================================
  // REVIEWS & TESTIMONIALS
  // ==========================================
  async function loadReviews() {
    const reviewsGrid = document.getElementById('reviewsGrid');
    if (!reviewsGrid) return;

    const reviews = await window.db.getReviews();
    reviewsGrid.innerHTML = reviews.map(rev => `
      <div class="review-card">
        <div class="review-stars">
          ${'<i class="fas fa-star"></i>'.repeat(rev.rating)}
        </div>
        <p class="review-comment">"${rev.comment}"</p>
        <div class="review-author">
          <span class="review-author-name">${rev.customer_name}</span>
          ${rev.dish_name ? `<span class="review-dish-tag"><i class="fas fa-utensil-spoon"></i> ${rev.dish_name}</span>` : ''}
        </div>
      </div>
    `).join('');
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('reviewName').value.trim();
    const rating = parseInt(document.getElementById('reviewRating').value, 10) || 5;
    const dish = document.getElementById('reviewDish').value.trim();
    const comment = document.getElementById('reviewComment').value.trim();

    if (!name || !comment) {
      showToast('Please provide your name and review', 'error');
      return;
    }

    const result = await window.db.createReview({
      customer_name: name,
      rating: rating,
      dish_name: dish,
      comment: comment
    });

    if (result.success) {
      window.soundEngine.playSuccess();
      reviewForm.reset();
      if (reviewModal) reviewModal.classList.remove('open');
      await loadReviews();
      showToast('Thank you for your review!', 'success');
    }
  }

  // ==========================================
  // EVENT LISTENERS SETUP
  // ==========================================
  function setupEventListeners() {
    // Category Tabs
    if (categoryTabs) {
      categoryTabs.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          categoryTabs.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          state.selectedCategory = btn.getAttribute('data-category');
          filterAndRenderDishes();
        });
      });
    }

    // Dietary Filter Chips
    if (dietaryFilters) {
      dietaryFilters.querySelectorAll('.diet-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          dietaryFilters.querySelectorAll('.diet-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          state.selectedDiet = chip.getAttribute('data-diet');
          filterAndRenderDishes();
        });
      });
    }

    // Search Input
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        if (searchClearBtn) {
          searchClearBtn.classList.toggle('visible', state.searchQuery.length > 0);
        }
        filterAndRenderDishes();
      });
    }

    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        state.searchQuery = '';
        searchClearBtn.classList.remove('visible');
        filterAndRenderDishes();
      });
    }

    // Sort Dropdown
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        filterAndRenderDishes();
      });
    }

    // Cart Drawer Toggle
    if (cartBtn && cartDrawerOverlay) {
      cartBtn.addEventListener('click', () => cartDrawerOverlay.classList.add('open'));
    }
    if (cartCloseBtn && cartDrawerOverlay) {
      cartCloseBtn.addEventListener('click', () => cartDrawerOverlay.classList.remove('open'));
    }
    if (cartDrawerOverlay) {
      cartDrawerOverlay.addEventListener('click', (e) => {
        if (e.target === cartDrawerOverlay) cartDrawerOverlay.classList.remove('open');
      });
    }

    // Coupon Code
    if (applyCouponBtn && couponInput) {
      applyCouponBtn.addEventListener('click', () => {
        const code = couponInput.value.trim().toUpperCase();
        if (!code) return;
        if (COUPONS[code]) {
          state.appliedCoupon = COUPONS[code];
          showToast(`Coupon "${code}" applied: ${COUPONS[code].label}!`, 'success');
          updateCartUI();
        } else {
          showToast('Invalid Coupon Code', 'error');
        }
      });
    }

    // Proceed to Checkout
    if (proceedCheckoutBtn) {
      proceedCheckoutBtn.addEventListener('click', openCheckoutModal);
    }

    // Checkout Form
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', handleCheckoutSubmit);
    }

    // Order Tracking Form
    if (orderTrackForm) {
      orderTrackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('trackOrderInput').value.trim();
        searchAndTrackOrder(code);
      });
    }

    // Reservation Form
    if (reservationForm) {
      reservationForm.addEventListener('submit', handleReservationSubmit);
    }

    // Review Form
    if (reviewForm) {
      reviewForm.addEventListener('submit', handleReviewSubmit);
    }

    // Modal Close Buttons
    document.querySelectorAll('.modal-close-btn, .modal-overlay').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target === el || el.classList.contains('modal-close-btn')) {
          const parentModal = el.closest('.modal-overlay');
          if (parentModal) parentModal.classList.remove('open');
        }
      });
    });

    // Star Rating Widget for Reviews
    const starPicker = document.getElementById('starRatingPicker');
    if (starPicker) {
      const stars = starPicker.querySelectorAll('i');
      stars.forEach((star, idx) => {
        star.addEventListener('click', () => {
          const rating = idx + 1;
          document.getElementById('reviewRating').value = rating;
          stars.forEach((s, sIdx) => {
            s.classList.toggle('active', sIdx < rating);
          });
        });
      });
    }
  }

  // Toast Function
  function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';

    toast.innerHTML = `
      <i class="fas ${icon} toast-icon"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 50);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3500);
  }

  // Public Interface attached to window for HTML event handlers
  window.app = {
    addToCart,
    updateQuantity,
    removeFromCart,
    openQuickView,
    addQuickViewToCart,
    openCheckoutModal,
    searchAndTrackOrder,
    showToast
  };

  // Run App
  initApp();
});
