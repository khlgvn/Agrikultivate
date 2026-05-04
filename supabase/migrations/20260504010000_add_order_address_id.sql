-- Add normalized address reference to orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS address_id UUID REFERENCES public.addresses(id) ON DELETE SET NULL;

ALTER TABLE public.orders
  ALTER COLUMN delivery_address DROP NOT NULL;

-- Replace create_order RPC to use address_id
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

  -- Step 3: Create PENDING order
  INSERT INTO public.orders
    (buyer_id, total_amount, status, payment_method, address_id)
  VALUES
    (auth.uid(), v_total, 'PENDING', p_payment_method, p_address_id)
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
