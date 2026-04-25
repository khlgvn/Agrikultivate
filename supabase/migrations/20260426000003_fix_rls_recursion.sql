-- ============================================================
-- Fix infinite recursion between orders and order_items RLS
-- ============================================================

DROP POLICY IF EXISTS "Buyers can view own order items" ON public.order_items;
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;

-- Helper function to check if current user is the buyer of an order (bypasses RLS)
CREATE OR REPLACE FUNCTION public.is_order_buyer(p_order_id UUID)
RETURNS BOOLEAN
LANGUAGE sql SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.orders
    WHERE id = p_order_id AND buyer_id = auth.uid()
  );
$$;

-- Helper function to check if current user is a seller of any item in an order (bypasses RLS)
CREATE OR REPLACE FUNCTION public.is_order_seller(p_order_id UUID)
RETURNS BOOLEAN
LANGUAGE sql SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.order_items oi
    JOIN public.products p ON p.id = oi.product_id
    WHERE oi.order_id = p_order_id AND p.seller_id = auth.uid()
  );
$$;

-- Recreate policy for orders
CREATE POLICY "Users can view own orders"
  ON public.orders FOR SELECT
  USING (
    buyer_id = auth.uid() OR public.is_order_seller(id)
  );

-- Recreate policy for order_items
CREATE POLICY "Users can view own order items"
  ON public.order_items FOR SELECT
  USING (
    public.is_order_buyer(order_id) OR auth.uid() IN (SELECT seller_id FROM public.products WHERE id = product_id)
  );
