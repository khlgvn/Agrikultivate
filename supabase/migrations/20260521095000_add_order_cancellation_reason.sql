ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS cancellation_reason TEXT,
  ADD COLUMN IF NOT EXISTS cancelled_by UUID REFERENCES public.users(id),
  ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP WITH TIME ZONE;

CREATE OR REPLACE FUNCTION public.cancel_order(
  p_order_id UUID,
  p_cancel_reason TEXT DEFAULT NULL
)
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

  UPDATE public.orders
     SET status = 'CANCELLED',
         cancellation_reason = NULLIF(btrim(p_cancel_reason), ''),
         cancelled_by = auth.uid(),
         cancelled_at = timezone('utc', now())
   WHERE id = p_order_id;

  -- Release inventory hold back to available
  UPDATE public.products p
     SET available_stock = available_stock + oi.quantity,
         reserved_stock  = GREATEST(reserved_stock - oi.quantity, 0)
    FROM public.order_items oi
   WHERE oi.order_id = p_order_id AND oi.product_id = p.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
