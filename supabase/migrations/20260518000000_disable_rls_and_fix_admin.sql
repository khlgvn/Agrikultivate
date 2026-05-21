-- 1. Disable RLS on all tables
ALTER TABLE public.users        DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses    DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.products     DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders       DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages     DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items   DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews      DISABLE ROW LEVEL SECURITY;

-- Drop existing RLS policies
DROP POLICY IF EXISTS "Users can view all users"                                ON public.users;
DROP POLICY IF EXISTS "Users can update own profile"                            ON public.users;
DROP POLICY IF EXISTS "Users can view own addresses"                            ON public.addresses;
DROP POLICY IF EXISTS "Users can insert own addresses"                          ON public.addresses;
DROP POLICY IF EXISTS "Users can update own addresses"                          ON public.addresses;
DROP POLICY IF EXISTS "Users can delete own addresses"                          ON public.addresses;
DROP POLICY IF EXISTS "Anyone can view products"                                ON public.products;
DROP POLICY IF EXISTS "Sellers can insert products"                             ON public.products;
DROP POLICY IF EXISTS "Sellers can update own products"                         ON public.products;
DROP POLICY IF EXISTS "Sellers can delete own products"                         ON public.products;
DROP POLICY IF EXISTS "Users can view own orders"                               ON public.orders;
DROP POLICY IF EXISTS "Buyers can create orders"                                ON public.orders;
DROP POLICY IF EXISTS "Sellers can update order status"                         ON public.orders;
DROP POLICY IF EXISTS "Users can view own messages"                             ON public.messages;
DROP POLICY IF EXISTS "Users can send messages"                                 ON public.messages;
DROP POLICY IF EXISTS "Users can update own received messages (read receipt)"   ON public.messages;

-- 2. Fix the role CHECK constraint to allow ADMIN
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE public.users
  ADD CONSTRAINT users_role_check
  CHECK (role IN ('BUYER', 'SELLER', 'ADMIN'));

-- 3. Add is_active column to users for ban functionality
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

-- 4. Fix the auth trigger so ADMIN metadata is stored correctly
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
  v_role TEXT;
BEGIN
  v_role := UPPER(COALESCE(new.raw_user_meta_data->>'role', 'BUYER'));

  INSERT INTO public.users (id, email, name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    v_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
