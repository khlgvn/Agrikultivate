-- Add seller_id to orders table for easier querying and better performance
-- This reflects the business logic where an order is placed per seller.

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS seller_id UUID REFERENCES public.users(id) ON DELETE RESTRICT;

-- Backfill seller_id from order_items -> products if any exist
UPDATE public.orders o
SET seller_id = (
  SELECT p.seller_id
  FROM public.order_items oi
  JOIN public.products p ON p.id = oi.product_id
  WHERE oi.order_id = o.id
  LIMIT 1
)
WHERE o.seller_id IS NULL;

-- Update create_order RPC to include seller_id
CREATE OR REPLACE FUNCTION public.create_order(
  p_product_id       UUID,
  p_quantity         INT,
  p_payment_method   TEXT,
  p_address_id       UUID
)
RETURNS JSON AS $$
DECLARE
  v_available   INT;
  v_unit_price  DECIMAL(10, 2);
  v_total       DECIMAL(10, 2);
  v_order_id    UUID;
  v_seller_id   UUID;
BEGIN
  -- Validate address ownership
  IF NOT EXISTS (
    SELECT 1
      FROM public.addresses
     WHERE id = p_address_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Invalid address.';
  END IF;

  -- Step 1: Lock row and preflight stock check
  SELECT available_stock, price, seller_id
    INTO v_available, v_unit_price, v_seller_id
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

  -- Step 3: Create PENDING order
  INSERT INTO public.orders
    (buyer_id, seller_id, total_amount, status, payment_method, address_id)
  VALUES
    (auth.uid(), v_seller_id, v_total, 'PENDING', p_payment_method, p_address_id)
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

-- Update RLS policies to use the new column
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  USING (
    auth.uid() = buyer_id
    OR auth.uid() = seller_id
  );
