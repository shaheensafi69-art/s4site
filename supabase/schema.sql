-- S4 BEAUTY LONDON ATELIER - SUPABASE MASTER SCHEMA
-- Database: PostgreSQL / Supabase
-- Target: S4 HEL Eyelash Serum UK E-Commerce & Inventory Management

-- 1. Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    address TEXT,
    product TEXT NOT NULL DEFAULT 'S4 HEL Eyelash Serum (3ml)',
    quantity INTEGER NOT NULL DEFAULT 1,
    total_price TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'dispatched', 'delivered', 'cancelled')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Inquiries Table (Customer contact desk)
CREATE TABLE IF NOT EXISTS public.inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    category TEXT NOT NULL DEFAULT 'General Inquiry',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Products & Inventory Table (Optional relational model)
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    batch_number TEXT NOT NULL,
    initial_stock INTEGER NOT NULL DEFAULT 120,
    current_stock INTEGER NOT NULL DEFAULT 120,
    price_gbp NUMERIC(10, 2) NOT NULL DEFAULT 39.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert initial product record
INSERT INTO public.products (id, name, sku, batch_number, initial_stock, current_stock, price_gbp)
VALUES (
    's4-hel-3ml',
    'S4 HEL Eyelash Serum (3ml)',
    'S4-HEL-003ML-CH',
    'BATCH #04-CH (UK Dispatch)',
    120,
    120,
    39.00
) ON CONFLICT (id) DO NOTHING;

-- Indexing for high-speed queries
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.inquiries(created_at DESC);
