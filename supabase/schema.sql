-- EasyMarket Database Schema
-- Run this in the Supabase SQL editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- NextAuth schema (required by @auth/supabase-adapter)
-- ============================================
CREATE SCHEMA IF NOT EXISTS next_auth;

GRANT USAGE ON SCHEMA next_auth TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA next_auth TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA next_auth TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA next_auth GRANT ALL ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA next_auth GRANT ALL ON SEQUENCES TO service_role;

CREATE TABLE IF NOT EXISTS next_auth.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT,
  email TEXT UNIQUE,
  "emailVerified" TIMESTAMPTZ,
  image TEXT,
  password_hash TEXT
);

CREATE TABLE IF NOT EXISTS next_auth.sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "sessionToken" TEXT UNIQUE NOT NULL,
  "userId" UUID NOT NULL REFERENCES next_auth.users(id) ON DELETE CASCADE,
  expires TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS next_auth.accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL,
  provider TEXT NOT NULL,
  "providerAccountId" TEXT NOT NULL,
  refresh_token TEXT,
  access_token TEXT,
  expires_at BIGINT,
  token_type TEXT,
  scope TEXT,
  id_token TEXT,
  session_state TEXT,
  "userId" UUID NOT NULL REFERENCES next_auth.users(id) ON DELETE CASCADE,
  UNIQUE(provider, "providerAccountId")
);

CREATE TABLE IF NOT EXISTS next_auth.verification_tokens (
  identifier TEXT NOT NULL,
  token TEXT NOT NULL,
  expires TIMESTAMPTZ NOT NULL,
  UNIQUE(identifier, token)
);

-- ============================================
-- Cities
-- ============================================
CREATE TABLE cities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO cities (name, department) VALUES ('Trujillo', 'La Libertad');

-- ============================================
-- Categories
-- ============================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO categories (name, slug, icon) VALUES
  ('Electrónica', 'electronica', '📱'),
  ('Ropa y Accesorios', 'ropa-accesorios', '👕'),
  ('Hogar y Muebles', 'hogar-muebles', '🏠'),
  ('Deportes', 'deportes', '⚽'),
  ('Vehículos', 'vehiculos', '🚗'),
  ('Libros y Educación', 'libros-educacion', '📚'),
  ('Juguetes y Niños', 'juguetes-ninos', '🧸'),
  ('Otros', 'otros', '📦');

-- ============================================
-- Seller Profiles
-- ============================================
CREATE TABLE seller_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES next_auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  bio TEXT,
  whatsapp_number TEXT,
  city_id UUID NOT NULL REFERENCES cities(id),
  stripe_account_id TEXT,
  stripe_charges_enabled BOOLEAN DEFAULT FALSE,
  stripe_onboarding_complete BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================
-- Products
-- ============================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id),
  city_id UUID NOT NULL REFERENCES cities(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  price_cents INTEGER NOT NULL CHECK (price_cents > 0),
  condition TEXT NOT NULL CHECK (condition IN ('new', 'like_new', 'good', 'fair')),
  images TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'sold', 'deleted')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_products_status ON products(status);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_city ON products(city_id);
CREATE INDEX idx_products_seller ON products(seller_id);

-- ============================================
-- Orders
-- ============================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT UNIQUE NOT NULL,
  buyer_id UUID NOT NULL REFERENCES next_auth.users(id),
  seller_id UUID NOT NULL REFERENCES seller_profiles(id),
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  total_cents INTEGER NOT NULL,
  platform_fee_cents INTEGER NOT NULL,
  seller_amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  stripe_checkout_session_id TEXT,
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_orders_buyer ON orders(buyer_id);
CREATE INDEX idx_orders_seller ON orders(seller_id);
CREATE INDEX idx_orders_status ON orders(status);

-- ============================================
-- Order Status History
-- ============================================
CREATE TABLE order_status_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_status_history_order ON order_status_history(order_id);

-- ============================================
-- Row Level Security
-- ============================================

-- Cities: public read
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Cities are public" ON cities FOR SELECT USING (true);

-- Categories: public read
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are public" ON categories FOR SELECT USING (true);

-- Seller Profiles: public read, owner can update
ALTER TABLE seller_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Seller profiles are public" ON seller_profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert own seller profile" ON seller_profiles FOR INSERT WITH CHECK (auth.uid()::UUID = user_id);
CREATE POLICY "Users can update own seller profile" ON seller_profiles FOR UPDATE USING (auth.uid()::UUID = user_id);

-- Products: active products are public, seller manages own
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active products are public" ON products FOR SELECT USING (status = 'active');
CREATE POLICY "Sellers can view own products" ON products FOR SELECT USING (
  seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()::UUID)
);
CREATE POLICY "Sellers can insert own products" ON products FOR INSERT WITH CHECK (
  seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()::UUID)
);
CREATE POLICY "Sellers can update own products" ON products FOR UPDATE USING (
  seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()::UUID)
);

-- Orders: buyer and seller can view their own
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers can view own orders" ON orders FOR SELECT USING (buyer_id = auth.uid()::UUID);
CREATE POLICY "Sellers can view own orders" ON orders FOR SELECT USING (
  seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()::UUID)
);

-- Order Status History: via order access
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view status history of their orders" ON order_status_history FOR SELECT USING (
  order_id IN (
    SELECT id FROM orders WHERE buyer_id = auth.uid()::UUID
    UNION
    SELECT o.id FROM orders o JOIN seller_profiles sp ON o.seller_id = sp.id WHERE sp.user_id = auth.uid()::UUID
  )
);

-- ============================================
-- Storage bucket for product images
-- ============================================
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view product images" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
CREATE POLICY "Authenticated users can upload product images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'product-images' AND auth.role() = 'authenticated');
CREATE POLICY "Users can delete own product images" ON storage.objects FOR DELETE USING (bucket_id = 'product-images' AND auth.uid()::TEXT = (storage.foldername(name))[1]);
