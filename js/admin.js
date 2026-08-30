/**
 * MS RESTAURANT - Admin Operations Dashboard Controller (js/admin.js)
 * Full CRUD for Menu Items, Live Order Processing, Reservations, Reviews & Supabase Cloud Sync
 */

document.addEventListener('DOMContentLoaded', () => {
  // Admin State
  const adminState = {
    isAuthenticated: sessionStorage.getItem('ms_admin_auth') === 'true',
    activeTab: 'dashboard',
    orders: [],
    menuItems: [],
    reservations: [],
    reviews: [],
    editingDishId: null,
    audioAlerts: true
  };

  // DOM Elements
  const authOverlay = document.getElementById('adminAuthOverlay');
  const authForm = document.getElementById('adminAuthForm');
  const authPasscode = document.getElementById('adminPasscode');
  const logoutBtn = document.getElementById('adminLogoutBtn');
  const navItemBtns = document.querySelectorAll('.nav-item-btn');
  const contentSections = document.querySelectorAll('.admin-tab-section');

  // KPI Elements
  const kpiRevenue = document.getElementById('kpiRevenue');
  const kpiOrders = document.getElementById('kpiOrders');
  const kpiActiveOrders = document.getElementById('kpiActiveOrders');
  const kpiDishes = document.getElementById('kpiDishes');
  const kpiBookings = document.getElementById('kpiBookings');

  // Table Bodies
  const recentOrdersTableBody = document.getElementById('recentOrdersTableBody');
  const allOrdersTableBody = document.getElementById('allOrdersTableBody');
  const menuTableBody = document.getElementById('menuTableBody');
  const reservationsTableBody = document.getElementById('reservationsTableBody');
  const reviewsTableBody = document.getElementById('reviewsTableBody');

  // Modals & Forms
  const dishModal = document.getElementById('dishModal');
  const dishForm = document.getElementById('dishForm');
  const dishModalTitle = document.getElementById('dishModalTitle');
  const orderDetailsModal = document.getElementById('orderDetailsModal');
  const supabaseSettingsModal = document.getElementById('supabaseSettingsModal');
  const supabaseConfigForm = document.getElementById('supabaseConfigForm');
  const seedDatabaseBtn = document.getElementById('seedDatabaseBtn');
  const cloudStatusBadge = document.getElementById('cloudStatusBadge');

  // ==========================================
  // AUTHENTICATION
  // ==========================================
  function checkAuth() {
    if (!adminState.isAuthenticated) {
      if (authOverlay) authOverlay.style.display = 'flex';
    } else {
      if (authOverlay) authOverlay.style.display = 'none';
      loadAllAdminData();
    }
  }

  if (authForm) {
    authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const code = authPasscode.value.trim();
      // Master credentials or admin PIN
      if (code === 'admin123' || code === 'ms2026' || code === 'admin') {
        adminState.isAuthenticated = true;
        sessionStorage.setItem('ms_admin_auth', 'true');
        authOverlay.style.display = 'none';
        showToast('Welcome to MS Restaurant Management System', 'success');
        loadAllAdminData();
      } else {
        showToast('Invalid Admin Credentials. Try "admin123"', 'error');
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      adminState.isAuthenticated = false;
      sessionStorage.removeItem('ms_admin_auth');
      window.location.reload();
    });
  }

  // ==========================================
  // DATA LOADING & REFRESH
  // ==========================================
  async function loadAllAdminData() {
    updateCloudStatusBadge();
    await Promise.all([
      loadOrders(),
      loadMenu(),
      loadReservations(),
      loadReviews()
    ]);
    calculateKPIs();
  }

  function updateCloudStatusBadge() {
    if (!cloudStatusBadge) return;
    if (window.db.isConfigured) {
      cloudStatusBadge.className = 'cloud-status-badge';
      cloudStatusBadge.innerHTML = '<i class="fas fa-bolt"></i> Supabase Cloud Active';
    } else {
      cloudStatusBadge.className = 'cloud-status-badge local';
      cloudStatusBadge.innerHTML = '<i class="fas fa-database"></i> Local Storage Mode';
    }
  }

  async function loadOrders() {
    adminState.orders = await window.db.getOrders();
    renderOrdersTables();
  }

  async function loadMenu() {
    adminState.menuItems = await window.db.getMenuItems();
    renderMenuTable();
  }

  async function loadReservations() {
    adminState.reservations = await window.db.getReservations();
    renderReservationsTable();
  }

  async function loadReviews() {
    adminState.reviews = await window.db.getReviews();
    renderReviewsTable();
  }

  // ==========================================
  // KPI CALCULATIONS
  // ==========================================
  function calculateKPIs() {
    const totalRev = adminState.orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    const activeOrdersCount = adminState.orders
      .filter(o => ['pending', 'preparing', 'out_for_delivery'].includes(o.status)).length;

    if (kpiRevenue) kpiRevenue.textContent = `$${totalRev.toFixed(2)}`;
    if (kpiOrders) kpiOrders.textContent = adminState.orders.length;
    if (kpiActiveOrders) kpiActiveOrders.textContent = activeOrdersCount;
    if (kpiDishes) kpiDishes.textContent = adminState.menuItems.length;
    if (kpiBookings) kpiBookings.textContent = adminState.reservations.length;
  }

  // ==========================================
  // ORDERS RENDERING & CONTROLS
  // ==========================================
  function renderOrdersTables() {
    const renderRow = (order) => {
      const timeAgo = formatTimeAgo(order.created_at);
      const itemsText = (order.items || []).map(i => `${i.quantity}x ${i.name}`).join(', ');

      return `
        <tr>
          <td>
            <strong style="color: var(--gold-primary);">${order.order_code}</strong>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${timeAgo}</div>
          </td>
          <td>
            <strong style="color: #fff;">${order.customer_name}</strong>
            <div style="font-size: 0.78rem; color: var(--text-muted);">${order.customer_phone}</div>
          </td>
          <td>
            <span style="text-transform: capitalize; font-weight: 600;">${order.order_type}</span>
            <div style="font-size: 0.75rem; color: var(--text-muted); max-width: 200px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">
              ${order.delivery_address || 'Dine-in / Pickup'}
            </div>
          </td>
          <td>
            <div style="max-width: 220px; font-size: 0.82rem; color: var(--text-secondary); text-overflow: ellipsis; overflow: hidden; white-space: nowrap;" title="${itemsText}">
              ${itemsText}
            </div>
          </td>
          <td>
            <strong style="font-family: var(--font-serif); color: #fff;">$${Number(order.total_amount).toFixed(2)}</strong>
            <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase;">${order.payment_method}</div>
          </td>
          <td>
            <span class="status-pill ${order.status}">${order.status.replace('_', ' ')}</span>
          </td>
          <td>
            <div class="table-actions">
              <button class="action-btn-sm" onclick="window.admin.viewOrderDetails('${order.id}')" title="View & Manage">
                <i class="fas fa-eye"></i>
              </button>
              <button class="action-btn-sm" onclick="window.admin.printKOT('${order.id}')" title="Print Kitchen Slip">
                <i class="fas fa-print"></i>
              </button>
              ${getNextStatusButton(order)}
            </div>
          </td>
        </tr>
      `;
    };

    if (recentOrdersTableBody) {
      const recent = adminState.orders.slice(0, 5);
      recentOrdersTableBody.innerHTML = recent.length ? recent.map(renderRow).join('') : '<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No live orders.</td></tr>';
    }

    if (allOrdersTableBody) {
      allOrdersTableBody.innerHTML = adminState.orders.length ? adminState.orders.map(renderRow).join('') : '<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No orders in database.</td></tr>';
    }
  }

  function getNextStatusButton(order) {
    if (order.status === 'pending') {
      return `<button class="action-btn-sm" style="background: rgba(59,130,246,0.2); color: #3b82f6;" onclick="window.admin.updateStatus('${order.id}', 'preparing')"><i class="fas fa-fire-burner"></i> Cook</button>`;
    }
    if (order.status === 'preparing') {
      return `<button class="action-btn-sm" style="background: rgba(168,85,247,0.2); color: #a855f7;" onclick="window.admin.updateStatus('${order.id}', 'out_for_delivery')"><i class="fas fa-motorcycle"></i> Ship</button>`;
    }
    if (order.status === 'out_for_delivery') {
      return `<button class="action-btn-sm" style="background: rgba(16,185,129,0.2); color: #10b981;" onclick="window.admin.updateStatus('${order.id}', 'delivered')"><i class="fas fa-check"></i> Deliver</button>`;
    }
    return '';
  }

  async function updateOrderStatus(orderId, newStatus) {
    const res = await window.db.updateOrderStatus(orderId, newStatus);
    if (res.success) {
      showToast(`Order status changed to "${newStatus.replace('_', ' ')}"`, 'success');
      await loadOrders();
      calculateKPIs();
    }
  }

  function viewOrderDetails(orderId) {
    const order = adminState.orders.find(o => o.id === orderId);
    if (!order) return;

    const modalBody = document.getElementById('orderDetailsBody');
    if (modalBody) {
      modalBody.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-glass); padding-bottom: 1rem; margin-bottom: 1.2rem;">
          <div>
            <h4 style="font-size: 1.2rem; color: #fff;">Order ${order.order_code}</h4>
            <span style="font-size: 0.8rem; color: var(--text-muted);">${new Date(order.created_at).toLocaleString()}</span>
          </div>
          <span class="status-pill ${order.status}">${order.status.replace('_', ' ')}</span>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem; font-size: 0.88rem;">
          <div>
            <strong style="color: var(--gold-primary);">Customer:</strong> ${order.customer_name}<br>
            <strong style="color: var(--gold-primary);">Phone:</strong> ${order.customer_phone}<br>
            <strong style="color: var(--gold-primary);">Email:</strong> ${order.customer_email || 'N/A'}
          </div>
          <div>
            <strong style="color: var(--gold-primary);">Order Type:</strong> ${order.order_type.toUpperCase()}<br>
            <strong style="color: var(--gold-primary);">Address:</strong> ${order.delivery_address || 'Dine-In'}<br>
            <strong style="color: var(--gold-primary);">Payment:</strong> ${order.payment_method.toUpperCase()} (${order.payment_status})
          </div>
        </div>

        <h5 style="margin-bottom: 0.6rem; color: #fff; font-size: 0.95rem;">Order Items:</h5>
        <div style="background: var(--bg-card); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1.2rem; display: flex; flex-direction: column; gap: 0.6rem;">
          ${(order.items || []).map(item => `
            <div style="display: flex; justify-content: space-between; font-size: 0.88rem;">
              <span><strong>${item.quantity}x</strong> ${item.name} ${item.notes ? `<small style="color: var(--text-muted);">(${item.notes})</small>` : ''}</span>
              <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          `).join('')}
          <div style="border-top: 1px solid var(--border-glass); padding-top: 0.5rem; display: flex; justify-content: space-between; font-weight: 800; color: var(--gold-primary); font-size: 1rem;">
            <span>Total:</span>
            <span>$${Number(order.total_amount).toFixed(2)}</span>
          </div>
        </div>

        <div style="display: flex; gap: 0.8rem; flex-wrap: wrap;">
          <button class="btn-outline" onclick="window.admin.updateStatus('${order.id}', 'pending')">Mark Pending</button>
          <button class="btn-outline" onclick="window.admin.updateStatus('${order.id}', 'preparing')">Mark Preparing</button>
          <button class="btn-outline" onclick="window.admin.updateStatus('${order.id}', 'out_for_delivery')">Out For Delivery</button>
          <button class="btn-primary" onclick="window.admin.updateStatus('${order.id}', 'delivered')">Mark Completed</button>
          <button class="action-btn-sm btn-danger" style="margin-left: auto;" onclick="window.admin.updateStatus('${order.id}', 'cancelled')">Cancel Order</button>
        </div>
      `;
    }

    if (orderDetailsModal) orderDetailsModal.classList.add('open');
  }

  function printKOT(orderId) {
    const order = adminState.orders.find(o => o.id === orderId);
    if (!order) return;

    let kotContainer = document.getElementById('kotPrintContainer');
    if (!kotContainer) {
      kotContainer = document.createElement('div');
      kotContainer.id = 'kotPrintContainer';
      document.body.appendChild(kotContainer);
    }

    kotContainer.innerHTML = `
      <div style="text-align: center; border-bottom: 2px dashed #000; padding-bottom: 8px; margin-bottom: 8px;">
        <h2 style="font-size: 18px; margin: 0;">MS RESTAURANT</h2>
        <p style="font-size: 11px; margin: 2px 0;">KITCHEN ORDER TICKET (KOT)</p>
        <p style="font-size: 14px; font-weight: bold; margin: 4px 0;">ORDER: ${order.order_code}</p>
        <p style="font-size: 11px; margin: 0;">Type: ${order.order_type.toUpperCase()} | Time: ${new Date(order.created_at).toLocaleTimeString()}</p>
      </div>

      <table style="width: 100%; font-size: 12px; border-collapse: collapse; margin-bottom: 8px;">
        <thead>
          <tr style="border-bottom: 1px solid #000; text-align: left;">
            <th>QTY</th>
            <th>ITEM</th>
            <th style="text-align: right;">PRICE</th>
          </tr>
        </thead>
        <tbody>
          ${(order.items || []).map(item => `
            <tr>
              <td style="font-weight: bold;">${item.quantity}x</td>
              <td>${item.name} ${item.notes ? `<br><small>NOTE: ${item.notes}</small>` : ''}</td>
              <td style="text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div style="border-top: 1px dashed #000; padding-top: 6px; font-size: 12px;">
        <div style="display: flex; justify-content: space-between; font-weight: bold;">
          <span>GRAND TOTAL:</span>
          <span>$${Number(order.total_amount).toFixed(2)}</span>
        </div>
        <p style="font-size: 10px; margin-top: 6px;">Customer: ${order.customer_name} (${order.customer_phone})<br>Addr: ${order.delivery_address || 'Dine-In'}</p>
      </div>
    `;

    window.print();
  }

  // ==========================================
  // MENU ITEMS CRUD
  // ==========================================
  function renderMenuTable() {
    if (!menuTableBody) return;

    menuTableBody.innerHTML = adminState.menuItems.map(item => `
      <tr>
        <td>
          <img src="${item.image_url}" alt="${item.name}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover;">
        </td>
        <td>
          <strong style="color: #fff;">${item.name}</strong>
          <div style="font-size: 0.78rem; color: var(--text-muted);">${item.ingredients || 'Gourmet recipe'}</div>
        </td>
        <td>
          <span style="text-transform: capitalize; color: var(--gold-primary); font-weight: 600;">${item.category}</span>
        </td>
        <td>
          <strong style="font-family: var(--font-serif); color: #fff;">$${Number(item.price).toFixed(2)}</strong>
          ${item.original_price ? `<span style="font-size: 0.75rem; color: var(--text-muted); text-decoration: line-through; margin-left: 4px;">$${Number(item.original_price).toFixed(2)}</span>` : ''}
        </td>
        <td>
          <label class="switch">
            <input type="checkbox" ${item.is_available !== false ? 'checked' : ''} onchange="window.admin.toggleStock('${item.id}', this.checked)">
            <span class="slider"></span>
          </label>
        </td>
        <td>
          <div class="table-actions">
            <button class="action-btn-sm" onclick="window.admin.openEditDishModal('${item.id}')" title="Edit Dish">
              <i class="fas fa-edit"></i> Edit
            </button>
            <button class="action-btn-sm btn-danger" onclick="window.admin.deleteDish('${item.id}')" title="Delete Dish">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function openAddDishModal() {
    adminState.editingDishId = null;
    if (dishModalTitle) dishModalTitle.textContent = 'Add New Gourmet Dish';
    if (dishForm) dishForm.reset();
    if (dishModal) dishModal.classList.add('open');
  }

  function openEditDishModal(dishId) {
    const dish = adminState.menuItems.find(d => d.id === dishId);
    if (!dish) return;

    adminState.editingDishId = dishId;
    if (dishModalTitle) dishModalTitle.textContent = `Edit Dish: ${dish.name}`;

    document.getElementById('dishName').value = dish.name || '';
    document.getElementById('dishCategory').value = dish.category || 'starters';
    document.getElementById('dishPrice').value = dish.price || '';
    document.getElementById('dishOriginalPrice').value = dish.original_price || '';
    document.getElementById('dishImage').value = dish.image_url || '';
    document.getElementById('dishDietary').value = dish.dietary || 'non-veg';
    document.getElementById('dishSpicy').value = dish.spicy_level || 0;
    document.getElementById('dishPrepTime').value = dish.prep_time || '15-20 min';
    document.getElementById('dishBadge').value = dish.badge || '';
    document.getElementById('dishDesc').value = dish.description || '';
    document.getElementById('dishIngredients').value = dish.ingredients || '';

    if (dishModal) dishModal.classList.add('open');
  }

  async function handleDishFormSubmit(e) {
    e.preventDefault();
    const payload = {
      name: document.getElementById('dishName').value.trim(),
      category: document.getElementById('dishCategory').value,
      price: parseFloat(document.getElementById('dishPrice').value) || 0,
      original_price: parseFloat(document.getElementById('dishOriginalPrice').value) || null,
      image_url: document.getElementById('dishImage').value.trim() || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
      dietary: document.getElementById('dishDietary').value,
      spicy_level: parseInt(document.getElementById('dishSpicy').value, 10) || 0,
      prep_time: document.getElementById('dishPrepTime').value.trim(),
      badge: document.getElementById('dishBadge').value.trim(),
      description: document.getElementById('dishDesc').value.trim(),
      ingredients: document.getElementById('dishIngredients').value.trim()
    };

    if (adminState.editingDishId) {
      await window.db.updateMenuItem(adminState.editingDishId, payload);
      showToast('Dish updated successfully!', 'success');
    } else {
      await window.db.createMenuItem(payload);
      showToast('New dish added to catalog!', 'success');
    }

    if (dishModal) dishModal.classList.remove('open');
    dishForm.reset();
    await loadMenu();
    calculateKPIs();
  }

  async function toggleStock(id, isAvailable) {
    await window.db.updateMenuItem(id, { is_available: isAvailable });
    showToast(isAvailable ? 'Item marked In Stock' : 'Item marked Out of Stock', 'info');
  }

  async function deleteDish(id) {
    if (confirm('Are you sure you want to remove this dish from the menu?')) {
      await window.db.deleteMenuItem(id);
      showToast('Dish deleted.', 'info');
      await loadMenu();
      calculateKPIs();
    }
  }

  // ==========================================
  // RESERVATIONS & REVIEWS CONTROLS
  // ==========================================
  function renderReservationsTable() {
    if (!reservationsTableBody) return;

    reservationsTableBody.innerHTML = adminState.reservations.map(res => `
      <tr>
        <td><strong style="color: var(--gold-primary);">${res.booking_code}</strong></td>
        <td>
          <strong style="color: #fff;">${res.customer_name}</strong>
          <div style="font-size: 0.78rem; color: var(--text-muted);">${res.customer_phone}</div>
        </td>
        <td><strong>${res.guests} Guests</strong></td>
        <td>${res.reservation_date} @ ${res.time_slot}</td>
        <td><span class="text-gold">${res.table_type}</span></td>
        <td><span class="status-pill ${res.status}">${res.status}</span></td>
        <td>
          <div class="table-actions">
            <button class="action-btn-sm" style="color: var(--emerald-green);" onclick="window.admin.updateReservation('${res.id}', 'confirmed')">
              <i class="fas fa-check"></i>
            </button>
            <button class="action-btn-sm btn-danger" onclick="window.admin.updateReservation('${res.id}', 'cancelled')">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  async function updateReservation(id, status) {
    await window.db.updateReservationStatus(id, status);
    showToast(`Reservation marked as ${status}`, 'success');
    await loadReservations();
    calculateKPIs();
  }

  function renderReviewsTable() {
    if (!reviewsTableBody) return;

    reviewsTableBody.innerHTML = adminState.reviews.map(rev => `
      <tr>
        <td><strong style="color: #fff;">${rev.customer_name}</strong></td>
        <td><span style="color: var(--gold-primary);">${'<i class="fas fa-star"></i>'.repeat(rev.rating)}</span></td>
        <td><span style="font-size: 0.85rem; color: var(--text-secondary);">"${rev.comment}"</span></td>
        <td><span class="text-gold">${rev.dish_name || 'General'}</span></td>
        <td>
          <span class="status-pill ${rev.is_approved !== false ? 'ready' : 'pending'}">${rev.is_approved !== false ? 'Approved' : 'Hidden'}</span>
        </td>
      </tr>
    `).join('');
  }

  // ==========================================
  // SUPABASE CONFIGURATION MODAL
  // ==========================================
  function openSupabaseSettings() {
    const config = window.db.getConfig();
    const urlInput = document.getElementById('supabaseUrlInput');
    const keyInput = document.getElementById('supabaseKeyInput');
    if (urlInput) urlInput.value = config.url || '';
    if (keyInput) keyInput.value = config.key || '';

    if (supabaseSettingsModal) supabaseSettingsModal.classList.add('open');
  }

  if (supabaseConfigForm) {
    supabaseConfigForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const url = document.getElementById('supabaseUrlInput').value.trim();
      const key = document.getElementById('supabaseKeyInput').value.trim();

      const res = window.db.saveConfig(url, key);
      showToast(res.message, res.success ? 'success' : 'error');
      updateCloudStatusBadge();
      if (supabaseSettingsModal) supabaseSettingsModal.classList.remove('open');
      loadAllAdminData();
    });
  }

  if (seedDatabaseBtn) {
    seedDatabaseBtn.addEventListener('click', async () => {
      seedDatabaseBtn.disabled = true;
      seedDatabaseBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Seeding Dishes...';
      
      const res = await window.db.seedSupabaseCloud();
      showToast(res.message, res.success ? 'success' : 'error');
      
      seedDatabaseBtn.disabled = false;
      seedDatabaseBtn.innerHTML = '<i class="fas fa-cloud-upload-alt"></i> Seed 20+ Dishes to Supabase';
      await loadMenu();
      calculateKPIs();
    });
  }

  // ==========================================
  // TAB NAVIGATION & LISTENERS
  // ==========================================
  navItemBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      navItemBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      contentSections.forEach(section => {
        section.style.display = section.id === `tab-${targetTab}` ? 'block' : 'none';
      });

      adminState.activeTab = targetTab;
    });
  });

  const addDishBtn = document.getElementById('openAddDishModalBtn');
  if (addDishBtn) addDishBtn.addEventListener('click', openAddDishModal);

  const openSupabaseBtn = document.getElementById('openSupabaseSettingsBtn');
  if (openSupabaseBtn) openSupabaseBtn.addEventListener('click', openSupabaseSettings);

  if (dishForm) dishForm.addEventListener('submit', handleDishFormSubmit);

  // Modal Overlay Click to Close
  document.querySelectorAll('.modal-close-btn, .modal-overlay').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target === el || el.classList.contains('modal-close-btn')) {
        const parentModal = el.closest('.modal-overlay');
        if (parentModal) parentModal.classList.remove('open');
      }
    });
  });

  // Helpers
  function formatTimeAgo(isoString) {
    if (!isoString) return 'Just now';
    const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  }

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

  // Public Interface attached to window for table onclick handlers
  window.admin = {
    updateStatus: updateOrderStatus,
    viewOrderDetails,
    printKOT,
    openEditDishModal,
    toggleStock,
    deleteDish,
    updateReservation,
    openSupabaseSettings
  };

  // Run Check Auth
  checkAuth();
});
