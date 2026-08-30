/**
 * MS RESTAURANT - Supabase Client & Data Layer
 * Bridges Supabase Cloud Backend with seamless LocalStorage Fallback
 */

class SupabaseDataService {
  constructor() {
    this.configKey = 'ms_supabase_config';
    this.localMenuKey = 'ms_local_menu_items';
    this.localOrdersKey = 'ms_local_orders';
    this.localReservationsKey = 'ms_local_reservations';
    this.localReviewsKey = 'ms_local_reviews';

    this.client = null;
    this.isConfigured = false;
    this.init();
  }

  init() {
    this.loadConfig();
    this.initLocalStorage();
  }

  loadConfig() {
    const savedConfig = localStorage.getItem(this.configKey);
    if (savedConfig) {
      try {
        const { url, key } = JSON.parse(savedConfig);
        if (url && key && window.supabase) {
          this.client = window.supabase.createClient(url, key);
          this.isConfigured = true;
          this.supabaseUrl = url;
          this.supabaseKey = key;
          console.log("⚡ Supabase Cloud Connected successfully:", url);
        }
      } catch (e) {
        console.error("Failed to parse Supabase config", e);
      }
    }
  }

  saveConfig(url, key) {
    if (!url || !key) {
      localStorage.removeItem(this.configKey);
      this.client = null;
      this.isConfigured = false;
      return { success: true, message: 'Switched to Local Demo Mode' };
    }

    try {
      if (window.supabase) {
        this.client = window.supabase.createClient(url, key);
        this.isConfigured = true;
        this.supabaseUrl = url;
        this.supabaseKey = key;
        localStorage.setItem(this.configKey, JSON.stringify({ url, key }));
        return { success: true, message: 'Connected to Supabase Cloud!' };
      } else {
        throw new Error('Supabase SDK not loaded.');
      }
    } catch (err) {
      console.error(err);
      return { success: false, message: err.message };
    }
  }

  getConfig() {
    const savedConfig = localStorage.getItem(this.configKey);
    if (savedConfig) {
      try {
        return JSON.parse(savedConfig);
      } catch (e) {
        return { url: '', key: '' };
      }
    }
    return { url: '', key: '' };
  }

  initLocalStorage() {
    if (!localStorage.getItem(this.localMenuKey)) {
      localStorage.setItem(this.localMenuKey, JSON.stringify(window.INITIAL_MENU_ITEMS || []));
    }
    if (!localStorage.getItem(this.localReviewsKey)) {
      localStorage.setItem(this.localReviewsKey, JSON.stringify(window.INITIAL_REVIEWS || []));
    }
    if (!localStorage.getItem(this.localOrdersKey)) {
      // Seed an initial demo order so admin panel is never empty
      const demoOrder = {
        id: "ord-demo-01",
        order_code: "MS-849201",
        customer_name: "Eleanor Vance",
        customer_phone: "+1 (555) 392-8190",
        customer_email: "eleanor@example.com",
        order_type: "delivery",
        delivery_address: "Penthouse 14B, 742 Evergreen Terrace",
        table_number: "",
        items: [
          {
            id: "dish-004",
            name: "Prime Ribeye Steak Au Poivre",
            price: 38.00,
            quantity: 1,
            notes: "Medium Rare",
            addons: []
          },
          {
            id: "dish-018",
            name: "Royal Saffron & Passion Mojito",
            price: 9.50,
            quantity: 2,
            notes: "Extra ice",
            addons: []
          }
        ],
        subtotal: 57.00,
        discount: 5.70,
        delivery_fee: 0.00,
        tax: 2.57,
        total_amount: 53.87,
        payment_method: "card",
        payment_status: "paid",
        status: "preparing",
        order_notes: "Please ring doorbell twice upon arrival.",
        created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString()
      };
      localStorage.setItem(this.localOrdersKey, JSON.stringify([demoOrder]));
    }
    if (!localStorage.getItem(this.localReservationsKey)) {
      const demoReservation = {
        id: "res-demo-01",
        booking_code: "BK-7193",
        customer_name: "Harrison Ford",
        customer_phone: "+1 (555) 782-9012",
        customer_email: "harrison@cinema.com",
        guests: 4,
        reservation_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        time_slot: "20:00 (08:00 PM)",
        table_type: "VIP Lounge",
        special_requests: "Anniversary celebration, window table preferred.",
        status: "confirmed",
        created_at: new Date(Date.now() - 3600000 * 5).toISOString()
      };
      localStorage.setItem(this.localReservationsKey, JSON.stringify([demoReservation]));
    }
  }

  // ==========================================
  // MENU ITEMS CRUD
  // ==========================================

  async getMenuItems() {
    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('menu_items')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data;
      } catch (err) {
        console.warn("Supabase fetch failed, falling back to local data:", err.message);
      }
    }
    const local = localStorage.getItem(this.localMenuKey);
    return local ? JSON.parse(local) : (window.INITIAL_MENU_ITEMS || []);
  }

  async createMenuItem(itemData) {
    const newItem = {
      id: itemData.id || `dish-${Date.now()}`,
      created_at: new Date().toISOString(),
      is_available: true,
      rating: 4.9,
      ...itemData
    };

    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('menu_items')
          .insert([newItem])
          .select();
        if (error) throw error;
        // Keep local in sync
        this.saveLocalMenuItem(newItem);
        return { success: true, data: data[0] };
      } catch (err) {
        console.error("Supabase insert error:", err);
      }
    }

    this.saveLocalMenuItem(newItem);
    return { success: true, data: newItem };
  }

  saveLocalMenuItem(item) {
    const localItems = JSON.parse(localStorage.getItem(this.localMenuKey) || '[]');
    localItems.unshift(item);
    localStorage.setItem(this.localMenuKey, JSON.stringify(localItems));
  }

  async updateMenuItem(id, updates) {
    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('menu_items')
          .update(updates)
          .eq('id', id)
          .select();
        if (error) throw error;
      } catch (err) {
        console.error("Supabase update error:", err);
      }
    }

    const localItems = JSON.parse(localStorage.getItem(this.localMenuKey) || '[]');
    const index = localItems.findIndex(i => i.id === id);
    if (index !== -1) {
      localItems[index] = { ...localItems[index], ...updates };
      localStorage.setItem(this.localMenuKey, JSON.stringify(localItems));
      return { success: true, data: localItems[index] };
    }
    return { success: false, message: 'Item not found' };
  }

  async deleteMenuItem(id) {
    if (this.isConfigured && this.client) {
      try {
        const { error } = await this.client
          .from('menu_items')
          .delete()
          .eq('id', id);
        if (error) throw error;
      } catch (err) {
        console.error("Supabase delete error:", err);
      }
    }

    let localItems = JSON.parse(localStorage.getItem(this.localMenuKey) || '[]');
    localItems = localItems.filter(i => i.id !== id);
    localStorage.setItem(this.localMenuKey, JSON.stringify(localItems));
    return { success: true };
  }

  // ==========================================
  // ORDERS CRUD & REALTIME
  // ==========================================

  async getOrders() {
    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) return data;
      } catch (err) {
        console.warn("Supabase orders fetch error, using local:", err.message);
      }
    }
    const local = localStorage.getItem(this.localOrdersKey);
    return local ? JSON.parse(local) : [];
  }

  async getOrderByCode(code) {
    const formattedCode = code.trim().toUpperCase();
    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('orders')
          .select('*')
          .ilike('order_code', formattedCode)
          .maybeSingle();
        if (!error && data) return data;
      } catch (err) {
        console.warn("Supabase lookup error:", err);
      }
    }

    const localOrders = JSON.parse(localStorage.getItem(this.localOrdersKey) || '[]');
    return localOrders.find(o => o.order_code.toUpperCase() === formattedCode) || null;
  }

  async createOrder(orderPayload) {
    const orderCode = `MS-${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = {
      id: `ord-${Date.now()}`,
      order_code: orderCode,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ...orderPayload
    };

    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('orders')
          .insert([newOrder])
          .select();
        if (error) throw error;
        this.saveLocalOrder(newOrder);
        return { success: true, data: data[0] || newOrder };
      } catch (err) {
        console.error("Supabase order insert error:", err);
      }
    }

    this.saveLocalOrder(newOrder);
    return { success: true, data: newOrder };
  }

  saveLocalOrder(order) {
    const localOrders = JSON.parse(localStorage.getItem(this.localOrdersKey) || '[]');
    localOrders.unshift(order);
    localStorage.setItem(this.localOrdersKey, JSON.stringify(localOrders));
  }

  async updateOrderStatus(orderId, newStatus) {
    const updatedAt = new Date().toISOString();
    if (this.isConfigured && this.client) {
      try {
        const { error } = await this.client
          .from('orders')
          .update({ status: newStatus, updated_at: updatedAt })
          .eq('id', orderId);
        if (error) throw error;
      } catch (err) {
        console.error("Supabase order status update error:", err);
      }
    }

    const localOrders = JSON.parse(localStorage.getItem(this.localOrdersKey) || '[]');
    const index = localOrders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      localOrders[index].status = newStatus;
      localOrders[index].updated_at = updatedAt;
      localStorage.setItem(this.localOrdersKey, JSON.stringify(localOrders));
      return { success: true, data: localOrders[index] };
    }
    return { success: false, message: 'Order not found' };
  }

  // ==========================================
  // RESERVATIONS CRUD
  // ==========================================

  async getReservations() {
    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('reservations')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (data) return data;
      } catch (err) {
        console.warn("Supabase reservations fetch error:", err.message);
      }
    }
    const local = localStorage.getItem(this.localReservationsKey);
    return local ? JSON.parse(local) : [];
  }

  async createReservation(reservationPayload) {
    const bookingCode = `BK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReservation = {
      id: `res-${Date.now()}`,
      booking_code: bookingCode,
      status: 'confirmed',
      created_at: new Date().toISOString(),
      ...reservationPayload
    };

    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('reservations')
          .insert([newReservation])
          .select();
        if (error) throw error;
        this.saveLocalReservation(newReservation);
        return { success: true, data: data[0] || newReservation };
      } catch (err) {
        console.error("Supabase reservation insert error:", err);
      }
    }

    this.saveLocalReservation(newReservation);
    return { success: true, data: newReservation };
  }

  saveLocalReservation(reservation) {
    const localRes = JSON.parse(localStorage.getItem(this.localReservationsKey) || '[]');
    localRes.unshift(reservation);
    localStorage.setItem(this.localReservationsKey, JSON.stringify(localRes));
  }

  async updateReservationStatus(id, newStatus) {
    if (this.isConfigured && this.client) {
      try {
        const { error } = await this.client
          .from('reservations')
          .update({ status: newStatus })
          .eq('id', id);
        if (error) throw error;
      } catch (err) {
        console.error("Supabase reservation update error:", err);
      }
    }

    const localRes = JSON.parse(localStorage.getItem(this.localReservationsKey) || '[]');
    const index = localRes.findIndex(r => r.id === id);
    if (index !== -1) {
      localRes[index].status = newStatus;
      localStorage.setItem(this.localReservationsKey, JSON.stringify(localRes));
      return { success: true, data: localRes[index] };
    }
    return { success: false, message: 'Reservation not found' };
  }

  // ==========================================
  // REVIEWS CRUD
  // ==========================================

  async getReviews() {
    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('reviews')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        if (data && data.length > 0) return data;
      } catch (err) {
        console.warn("Supabase reviews fetch error:", err.message);
      }
    }
    const local = localStorage.getItem(this.localReviewsKey);
    return local ? JSON.parse(local) : (window.INITIAL_REVIEWS || []);
  }

  async createReview(reviewPayload) {
    const newReview = {
      id: `rev-${Date.now()}`,
      created_at: new Date().toISOString(),
      is_approved: true,
      ...reviewPayload
    };

    if (this.isConfigured && this.client) {
      try {
        const { data, error } = await this.client
          .from('reviews')
          .insert([newReview])
          .select();
        if (error) throw error;
        this.saveLocalReview(newReview);
        return { success: true, data: data[0] || newReview };
      } catch (err) {
        console.error("Supabase review insert error:", err);
      }
    }

    this.saveLocalReview(newReview);
    return { success: true, data: newReview };
  }

  saveLocalReview(review) {
    const localReviews = JSON.parse(localStorage.getItem(this.localReviewsKey) || '[]');
    localReviews.unshift(review);
    localStorage.setItem(this.localReviewsKey, JSON.stringify(localReviews));
  }

  // ==========================================
  // 1-CLICK SEED UTILITY FOR SUPABASE CLOUD
  // ==========================================

  async seedSupabaseCloud() {
    if (!this.isConfigured || !this.client) {
      return { success: false, message: 'Supabase credentials not configured. Please enter your URL and Key first.' };
    }

    try {
      const itemsToSeed = window.INITIAL_MENU_ITEMS.map(item => ({
        name: item.name,
        category: item.category,
        price: item.price,
        original_price: item.original_price,
        description: item.description,
        ingredients: item.ingredients,
        image_url: item.image_url,
        dietary: item.dietary,
        spicy_level: item.spicy_level,
        prep_time: item.prep_time,
        is_available: item.is_available,
        is_featured: item.is_featured,
        badge: item.badge,
        rating: item.rating
      }));

      const { data, error } = await this.client
        .from('menu_items')
        .insert(itemsToSeed)
        .select();

      if (error) throw error;
      return { success: true, message: `Successfully seeded ${data.length} dishes into Supabase!` };
    } catch (err) {
      console.error("Seeding error:", err);
      return { success: false, message: `Seeding error: ${err.message}` };
    }
  }
}

window.db = new SupabaseDataService();
