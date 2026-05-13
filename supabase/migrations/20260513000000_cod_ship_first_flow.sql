-- ============================================================
-- Agrikultivate: COD Ship-First Flow
-- GCash: PENDING → PAID → TO_SHIP → COMPLETED (pay first, then ship)
-- COD:   PENDING → TO_SHIP → COMPLETED  (ship first, pay on delivery)
-- ============================================================

-- Add DISPUTED to the status constraint if not already there
ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('PENDING', 'PAID', 'TO_SHIP', 'COMPLETED', 'CANCELLED', 'FAILED', 'DISPUTED'));

-- ────────────────────────────────────────────────────────────
-- ship_cod_order RPC
-- Used for COD orders: PENDING → TO_SHIP (skip PAID)
-- Only the seller of the order's items may call this.
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.ship_cod_order(p_order_id UUID)
RETURNS VOID AS $$
DECLARE
  v_payment_method TEXT;
BEGIN
  -- Verify caller is the seller
  IF NOT EXISTS (
    SELECT 1
      FROM public.order_items oi
      JOIN public.products p ON p.id = oi.product_id
     WHERE oi.order_id = p_order_id AND p.seller_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: not the seller for this order.';
  END IF;

  -- Verify it is a COD order
  SELECT payment_method INTO v_payment_method
    FROM public.orders
   WHERE id = p_order_id;

  IF v_payment_method NOT ILIKE '%cash%' AND v_payment_method NOT ILIKE '%cod%' THEN
    RAISE EXCEPTION 'ship_cod_order can only be used for Cash on Delivery orders.';
  END IF;

  -- Advance PENDING → TO_SHIP (bypassing PAID)
  UPDATE public.orders
     SET status = 'TO_SHIP'
   WHERE id = p_order_id AND status = 'PENDING';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order is not in PENDING status or does not exist.';
  END IF;

  -- Commit inventory: reserved_stock → sold (same as confirm_order does for GCash)
  UPDATE public.products p
     SET reserved_stock = reserved_stock - oi.quantity
    FROM public.order_items oi
   WHERE oi.order_id = p_order_id AND oi.product_id = p.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- Update complete_order to accept TO_SHIP from either flow
-- (no change needed in logic — both flows end at TO_SHIP → COMPLETED)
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

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order is not in TO_SHIP status or does not exist.';
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ────────────────────────────────────────────────────────────
-- Update cancel_order to also allow cancellation of TO_SHIP
-- for COD orders (buyer hasn't paid yet, so can still cancel)
-- ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.cancel_order(p_order_id UUID)
RETURNS VOID AS $$
DECLARE
  v_current_status TEXT;
  v_payment_method TEXT;
BEGIN
  SELECT status, payment_method INTO v_current_status, v_payment_method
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

  -- For COD: can cancel PENDING or TO_SHIP (not yet paid)
  -- For GCash: can cancel PENDING or PAID
  IF v_payment_method ILIKE '%cash%' OR v_payment_method ILIKE '%cod%' THEN
    IF v_current_status NOT IN ('PENDING', 'TO_SHIP') THEN
      RAISE EXCEPTION 'Cannot cancel a COD order with status: %', v_current_status;
    END IF;
  ELSE
    IF v_current_status NOT IN ('PENDING', 'PAID') THEN
      RAISE EXCEPTION 'Cannot cancel an order with status: %', v_current_status;
    END IF;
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
