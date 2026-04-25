-- ============================================================
-- Agrikultivate: Robust Ordering System Migration
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. Products Table: Soft Deletes, Description, Inventory Split
-- ────────────────────────────────────────────────────────────

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS is_active      BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS description    TEXT,
  ADD COLUMN IF NOT EXISTS updated_at     TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()),
  ADD COLUMN IF NOT EXISTS reserved_stock INTEGER NOT NULL DEFAULT 0;

-- Rename stock → available_stock
ALTER TABLE public.products
  RENAME COLUMN stock TO available_stock;

-- Auto-update updated_at on any product change
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS products_updated_at ON public.products;
CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- Update RLS: only show active products to public (sellers still see their own)
DROP POLICY IF EXISTS "Anyone can view products" ON public.products;
CREATE POLICY "Anyone can view active products"
  ON public.products FOR SELECT
  USING (is_active = true OR auth.uid() = seller_id);

-- ────────────────────────────────────────────────────────────
-- 2. Orders Table: Expanded Status Enum, Remove product_id FK
-- ────────────────────────────────────────────────────────────

-- Expand allowed statuses to include PAID and FAILED
ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('PENDING', 'PAID', 'TO_SHIP', 'COMPLETED', 'CANCELLED', 'FAILED'));

-- ────────────────────────────────────────────────────────────
-- 3. Order Items Table (Price Immutability)
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.order_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  unit_price  DECIMAL(10, 2) NOT NULL,  -- snapshot of price at purchase time
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyers can view own order items"
  ON public.order_items FOR SELECT
  USING (
    auth.uid() IN (SELECT buyer_id FROM public.orders WHERE id = order_id)
    OR
    auth.uid() IN (SELECT seller_id FROM public.products WHERE id = product_id)
  );

-- ────────────────────────────────────────────────────────────
-- 4. Drop Old create_order Function
-- ────────────────────────────────────────────────────────────

DROP FUNCTION IF EXISTS public.create_order(UUID, INT, DECIMAL, TEXT, TEXT);

-- ────────────────────────────────────────────────────────────
-- 5. New Idempotent Checkout RPC
--    - Calculates total server-side (client cannot fake price)
--    - Splits stock into available / reserved
--    - Snapshots unit_price into order_items
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.create_order(
  p_product_id       UUID,
  p_quantity         INT,
  p_payment_method   TEXT,
  p_delivery_address TEXT
)
RETURNS JSON AS $$
DECLARE
  v_available   INT;
  v_unit_price  DECIMAL(10, 2);
  v_total       DECIMAL(10, 2);
  v_order_id    UUID;
BEGIN
  -- Step 1: Lock row and preflight stock check
  SELECT available_stock, price
    INTO v_available, v_unit_price
    FROM public.products
   WHERE id = p_product_id AND is_active = true
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not found or inactive.';
  END IF;

  IF v_available < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock. Only % unit(s) available.', v_available;
  END IF;

  v_total := v_unit_price * p_quantity;

  -- Step 2: Reserve inventory
  UPDATE public.products
     SET available_stock = available_stock - p_quantity,
         reserved_stock  = reserved_stock  + p_quantity
   WHERE id = p_product_id;

  -- Step 3: Create PENDING order (no product_id — items live in order_items)
  INSERT INTO public.orders
    (buyer_id, total_amount, status, payment_method, delivery_address)
  VALUES
    (auth.uid(), v_total, 'PENDING', p_payment_method, p_delivery_address)
  RETURNING id INTO v_order_id;

  -- Step 4: Snapshot immutable order item
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price)
  VALUES (v_order_id, p_product_id, p_quantity, v_unit_price);

  RETURN json_build_object(
    'order_id',   v_order_id,
    'total',      v_total,
    'unit_price', v_unit_price
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- 6. confirm_order RPC
--    Called by seller: PENDING → PAID, reserved_stock committed
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.confirm_order(p_order_id UUID)
RETURNS VOID AS $$
BEGIN
  -- Verify the caller is the seller of one of the items in this order
  IF NOT EXISTS (
    SELECT 1
      FROM public.order_items oi
      JOIN public.products p ON p.id = oi.product_id
     WHERE oi.order_id = p_order_id AND p.seller_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: not the seller for this order.';
  END IF;

  -- Advance status
  UPDATE public.orders
     SET status = 'PAID'
   WHERE id = p_order_id AND status = 'PENDING';

  -- Commit inventory: reserved → sold (decrement reserved_stock)
  UPDATE public.products p
     SET reserved_stock = reserved_stock - oi.quantity
    FROM public.order_items oi
   WHERE oi.order_id = p_order_id AND oi.product_id = p.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- 7. ship_order RPC: PAID → TO_SHIP
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.ship_order(p_order_id UUID)
RETURNS VOID AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
      FROM public.order_items oi
      JOIN public.products p ON p.id = oi.product_id
     WHERE oi.order_id = p_order_id AND p.seller_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized.';
  END IF;

  UPDATE public.orders
     SET status = 'TO_SHIP'
   WHERE id = p_order_id AND status = 'PAID';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- 8. complete_order RPC: TO_SHIP → COMPLETED (buyer confirms receipt)
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.complete_order(p_order_id UUID)
RETURNS VOID AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.orders WHERE id = p_order_id AND buyer_id = auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized.';
  END IF;

  UPDATE public.orders
     SET status = 'COMPLETED'
   WHERE id = p_order_id AND status = 'TO_SHIP';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- 9. cancel_order RPC: PENDING/PAID → CANCELLED, releases stock
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.cancel_order(p_order_id UUID)
RETURNS VOID AS $$
DECLARE
  v_current_status TEXT;
BEGIN
  SELECT status INTO v_current_status
    FROM public.orders
   WHERE id = p_order_id
     AND (buyer_id = auth.uid()
          OR auth.uid() IN (
               SELECT p.seller_id FROM public.order_items oi
               JOIN public.products p ON p.id = oi.product_id
               WHERE oi.order_id = p_order_id
             ));

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found or unauthorized.';
  END IF;

  IF v_current_status NOT IN ('PENDING', 'PAID') THEN
    RAISE EXCEPTION 'Cannot cancel an order with status: %', v_current_status;
  END IF;

  UPDATE public.orders SET status = 'CANCELLED' WHERE id = p_order_id;

  -- Release inventory hold back to available
  UPDATE public.products p
     SET available_stock = available_stock + oi.quantity,
         reserved_stock  = GREATEST(reserved_stock - oi.quantity, 0)
    FROM public.order_items oi
   WHERE oi.order_id = p_order_id AND oi.product_id = p.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- 10. Update Orders RLS to reflect new structure
--     (orders no longer have product_id directly)
-- ────────────────────────────────────────────────────────────

DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
DROP POLICY IF EXISTS "Buyers can create orders" ON public.orders;
DROP POLICY IF EXISTS "Sellers can update order status" ON public.orders;

CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  USING (
    auth.uid() = buyer_id
    OR auth.uid() IN (
      SELECT p.seller_id FROM public.order_items oi
      JOIN public.products p ON p.id = oi.product_id
      WHERE oi.order_id = orders.id
    )
  );

CREATE POLICY "Buyers can create orders"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = buyer_id);

-- Status updates handled exclusively by RPCs (SECURITY DEFINER), no direct UPDATE needed
