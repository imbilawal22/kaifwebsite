-- ==============================================================================
-- MS RESTAURANT - SUPABASE DATABASE SCHEMA
-- Run this script in your Supabase SQL Editor (https://supabase.com/dashboard)
-- ==============================================================================

-- 1. Create Menu Items Table
CREATE TABLE IF NOT EXISTS public.menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    original_price NUMERIC(10, 2),
    description TEXT,
    ingredients TEXT,
    image_url TEXT,
    dietary TEXT DEFAULT 'non-veg', -- veg, non-veg, vegan, halal
    spicy_level INTEGER DEFAULT 1,  -- 0: Mild, 1: Medium, 2: Spicy, 3: Extra Hot
    prep_time TEXT DEFAULT '20-25 min',
    is_available BOOLEAN DEFAULT true,
    is_featured BOOLEAN DEFAULT false,
    badge TEXT,                      -- 'Chef Special', 'Bestseller', '20% OFF', 'Trending'
    rating NUMERIC(3, 1) DEFAULT 4.8,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_code TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    order_type TEXT DEFAULT 'delivery', -- 'delivery', 'pickup', 'dine_in'
    delivery_address TEXT,
    table_number TEXT,
    items JSONB NOT NULL,              -- Array of cart items: [{id, name, price, quantity, notes, addons}]
    subtotal NUMERIC(10, 2) NOT NULL,
    discount NUMERIC(10, 2) DEFAULT 0.00,
    delivery_fee NUMERIC(10, 2) DEFAULT 0.00,
    tax NUMERIC(10, 2) DEFAULT 0.00,
    total_amount NUMERIC(10, 2) NOT NULL,
    payment_method TEXT DEFAULT 'cash_on_delivery', -- 'cash_on_delivery', 'card', 'online'
    payment_status TEXT DEFAULT 'pending',          -- 'pending', 'paid', 'failed'
    status TEXT DEFAULT 'pending',                  -- 'pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'
    order_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Reservations Table
CREATE TABLE IF NOT EXISTS public.reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_code TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    guests INTEGER NOT NULL DEFAULT 2,
    reservation_date DATE NOT NULL,
    time_slot TEXT NOT NULL,
    table_type TEXT DEFAULT 'Standard Hall', -- 'VIP Lounge', 'Rooftop Garden', 'Romantic Corner', 'Family Suite'
    special_requests TEXT,
    status TEXT DEFAULT 'pending',           -- 'pending', 'confirmed', 'cancelled', 'completed'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Create Customer Reviews Table
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    dish_name TEXT,
    is_approved BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Create Policies for Public Access (Food Ordering Web Applications)
-- Menu Items Policies
CREATE POLICY "Allow public read access on menu_items" ON public.menu_items FOR SELECT USING (true);
CREATE POLICY "Allow public insert on menu_items" ON public.menu_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on menu_items" ON public.menu_items FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on menu_items" ON public.menu_items FOR DELETE USING (true);

-- Orders Policies
CREATE POLICY "Allow public insert on orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public select on orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Allow public update on orders" ON public.orders FOR UPDATE USING (true);

-- Reservations Policies
CREATE POLICY "Allow public insert on reservations" ON public.reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public select on reservations" ON public.reservations FOR SELECT USING (true);
CREATE POLICY "Allow public update on reservations" ON public.reservations FOR UPDATE USING (true);

-- Reviews Policies
CREATE POLICY "Allow public read access on reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Allow public insert on reviews" ON public.reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete on reviews" ON public.reviews FOR DELETE USING (true);

-- ==============================================================================
-- 5. Seed Initial Gourmet Menu Data for MS Restaurant
-- ==============================================================================
INSERT INTO public.menu_items (name, category, price, original_price, description, ingredients, image_url, dietary, spicy_level, prep_time, is_available, is_featured, badge, rating)
VALUES
-- Starters & Appetizers
('Imperial Truffle Fries', 'starters', 12.99, 15.99, 'Hand-cut russet potatoes tossed in black truffle oil, aged parmesan, fresh rosemary and served with garlic aioli.', 'Potatoes, Black Truffle Oil, Parmesan, Rosemary, Garlic Aioli', 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80', 'veg', 0, '12-15 min', true, true, 'Bestseller', 4.9),
('Fire-Roasted Lamb Kebabs', 'starters', 18.50, 22.00, 'Succulent minced lamb infused with crushed pomegranate seeds, smoked paprika, mint, and charred over mesquite embers.', 'Minced Lamb, Pomegranate, Mint, Sumac, Garlic, Charred Peppers', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80', 'halal', 2, '18-20 min', true, true, 'Chef Special', 5.0),
('Crispy Calamari Fritti', 'starters', 16.00, 19.50, 'Tender ocean calamari lightly dusted with lemon pepper crust, served with smoked paprika remoulade and grilled lemon.', 'Squid, Cornflour, Lemon Pepper, Paprika Remoulade, Parsley', 'https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=800&q=80', 'non-veg', 1, '15 min', true, false, NULL, 4.7),

-- Signature Grills & Steaks
('Prime Ribeye Steak Au Poivre', 'grills', 38.00, 45.00, '45-day dry-aged 12oz ribeye seared with crushed peppercorns, flambéed in cognac cream sauce, served with roasted asparagus.', 'Black Angus Ribeye, Green Peppercorns, Cognac, Cream, Asparagus', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80', 'halal', 1, '25-30 min', true, true, 'Signature', 5.0),
('Smoked BBQ Glazed Ribs', 'grills', 32.50, 38.00, 'Fall-off-the-bone tender beef ribs slow-smoked for 14 hours over hickory wood, basted with bourbon honey glaze.', 'Beef Ribs, Bourbon BBQ Sauce, Honey, Apple Cider, Smoked Sea Salt', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80', 'halal', 1, '20-25 min', true, false, 'Bestseller', 4.9),
('Charcoal Grilled Sea Bass', 'grills', 34.00, 39.00, 'Wild Chilean sea bass fillet flame-grilled with herb butter, capers, cherry tomatoes, and saffron lemon broth.', 'Chilean Sea Bass, Herb Butter, Saffron, Capers, Heirloom Tomatoes', 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80', 'non-veg', 0, '22-25 min', true, true, 'Chef Special', 4.8),

-- Biryanis & Royal Karahi
('Royal Dum Pukht Lamb Biryani', 'biryani', 24.99, 29.99, 'Fragrant aged Basmati rice layered with slow-braised Australian lamb, saffron, kewra essence, caramelized onions and sealed in dough.', 'Aged Basmati, Australian Lamb, Saffron, Kewra, Ghee, Fried Onions', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80', 'halal', 2, '25 min', true, true, 'Royal Feast', 5.0),
('MS Special Shinwari Chicken Karahi', 'biryani', 22.00, 26.00, 'Tender organic chicken wok-seared in rich animal ghee with vine-ripened tomatoes, crushed green chilies, ginger, and black pepper.', 'Chicken, Vine Tomatoes, Desi Ghee, Ginger Batons, Fresh Coriander', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80', 'halal', 3, '20-25 min', true, true, 'Trending', 4.9),
('Paneer Butter Masala Royal', 'biryani', 18.00, 21.00, 'Handcrafted cottage cheese cubes simmered in a velvety makhani gravy enriched with cashew cream and kasuri methi.', 'Cottage Cheese, Butter, Cashew Paste, Ripe Tomatoes, Kasuri Methi', 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80', 'veg', 1, '18-20 min', true, false, 'Vegetarian Choice', 4.8),

-- Gourmet Burgers & Artisan Pizzas
('The MS Sovereign Wagyu Burger', 'fastfood', 21.50, 25.00, '8oz Wagyu beef patty, molten smoked gouda, balsamic onion jam, crispy prosciutto (beef bacon), truffle mayo in toasted brioche.', 'Wagyu Beef, Gouda, Beef Bacon, Balsamic Onions, Truffle Aioli, Brioche', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', 'halal', 1, '15-18 min', true, true, 'Top Rated', 4.9),
('Wood-Fired Burrata & Truffle Pizza', 'fastfood', 23.00, 27.00, 'Napoli-style sourdough crust topped with San Marzano sauce, fresh artisanal burrata, wild mushrooms, and shaved black truffles.', 'Sourdough, San Marzano, Fresh Burrata, Wild Mushrooms, Truffle Oil', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80', 'veg', 0, '15 min', true, true, '20% OFF', 4.9),
('Smoked Chipotle Crunch Burger', 'fastfood', 17.50, 20.00, 'Double crispy buttermilk fried chicken breast dipped in spicy Nashville glaze, house slaw, pickles, and chipotle ranch sauce.', 'Fried Chicken, Nashville Glaze, Purple Slaw, Pickles, Chipotle Ranch', 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?auto=format&fit=crop&w=800&q=80', 'halal', 3, '15 min', true, false, 'Spicy Hot', 4.8),

-- Artisan Pastas
('Handmade Lobster Fettuccine', 'pastas', 29.00, 35.00, 'Fresh egg fettuccine tossed with butter-poached Maine lobster tail chunks, sun-dried tomatoes, and rich saffron bisque sauce.', 'Maine Lobster, Egg Fettuccine, Bisque, Sun-Dried Tomato, Micro Herbs', 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80', 'non-veg', 1, '20 min', true, true, 'Luxury Pick', 4.9),
('Creamy Wild Mushroom Tagliatelle', 'pastas', 21.00, 25.00, 'Tagliatelle pasta folded in a velvet garlic parmesan emulsion with sautéed porcini, chanterelles, and white truffle essence.', 'Porcini Mushrooms, Tagliatelle, Aged Parmesan, White Truffle, Garlic', 'https://images.unsplash.com/photo-1621996346565-e3d5d6281577?auto=format&fit=crop&w=800&q=80', 'veg', 0, '18 min', true, false, NULL, 4.7),

-- Euphoric Desserts
('Molten 24K Gold Chocolate Lava', 'desserts', 15.00, 18.00, 'Valrhona 70% dark chocolate cake with a molten truffle center, edible 24K gold leaf, and Madagascar vanilla bean gelato.', 'Valrhona Chocolate, Gold Leaf, Vanilla Bean Gelato, Fresh Raspberries', 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=800&q=80', 'veg', 0, '12 min', true, true, 'Iconic', 5.0),
('Artisanal Pistachio Kunafa Bowl', 'desserts', 13.50, 16.00, 'Crisp spun phyllo pastry layered with stretchy sweet Akawi cheese, soaked in orange blossom syrup and crushed Gaziantep pistachios.', 'Phyllo, Akawi Cheese, Orange Blossom, Pistachios, Rose Petals', 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=800&q=80', 'veg', 0, '15 min', true, true, 'Bestseller', 4.9),
('New York Baked Berry Cheesecake', 'desserts', 12.00, 14.50, 'Velvety cream cheese filling on buttery graham crust topped with macerated wild berries and mint.', 'Cream Cheese, Graham Cracker, Raspberries, Blueberries, Mint', 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80', 'veg', 0, '10 min', true, false, NULL, 4.8),

-- Craft Mocktails & Beverages
('Royal Saffron & Passion Mojito', 'drinks', 9.50, 12.00, 'Crushed passion fruit pulp, Kashmiri saffron water, fresh garden mint, lime, and effervescent sparkling soda.', 'Passion Fruit, Saffron, Lime, Fresh Mint, Sparkling Soda', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80', 'vegan', 0, '5-7 min', true, true, 'Signature Drink', 4.9),
('Blue Velvet Smoke Elixir', 'drinks', 10.50, 13.00, 'Butterfly pea flower tea, wild blueberry cordial, lavender mist, and served with a theatrical dry ice aromatic cloud.', 'Butterfly Pea, Blueberries, Lavender, Citrus, Sparkling Water', 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80', 'vegan', 0, '5-7 min', true, true, 'Theatrical', 5.0),
('Iced Spanish Pistachio Latte', 'drinks', 8.00, 10.00, 'Double shot specialty espresso, sweetened condensed milk, organic oat milk, and blended roasted pistachio paste.', 'Espresso, Oat Milk, Pistachio Puree, Condensed Milk', 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=800&q=80', 'veg', 0, '5 min', true, false, 'Cold Brewed', 4.8);
