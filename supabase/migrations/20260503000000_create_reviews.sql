-- ============================================================
-- Agrikultivate: Review & Rating System Migration
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. Reviews Table
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.reviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id    UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  seller_id   UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  order_id    UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  rating      INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment     TEXT,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc', now()) NOT NULL,

  -- One review per buyer per order per product
  UNIQUE (buyer_id, order_id, product_id)
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can read reviews
CREATE POLICY "Anyone can view reviews"
  ON public.reviews FOR SELECT
  USING (true);

-- Only authenticated buyers (enforced in RPC) can insert via function
-- Direct INSERT is blocked — all writes go through create_review RPC
CREATE POLICY "Reviews inserted via RPC only"
  ON public.reviews FOR INSERT
  WITH CHECK (false);

-- ────────────────────────────────────────────────────────────
-- 2. Denormalized Rating Aggregates on Users Table
-- ────────────────────────────────────────────────────────────

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS rating_sum   INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS rating_count INTEGER NOT NULL DEFAULT 0;

-- ────────────────────────────────────────────────────────────
-- 3. Trigger: Keep denormalized averages in sync
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.sync_seller_rating()
RETURNS trigger AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.users
       SET rating_sum   = rating_sum   + NEW.rating,
           rating_count = rating_count + 1
     WHERE id = NEW.seller_id;

  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.users
       SET rating_sum   = GREATEST(rating_sum   - OLD.rating, 0),
           rating_count = GREATEST(rating_count - 1,          0)
     WHERE id = OLD.seller_id;

  ELSIF (TG_OP = 'UPDATE') THEN
    UPDATE public.users
       SET rating_sum = rating_sum - OLD.rating + NEW.rating
     WHERE id = NEW.seller_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS reviews_sync_rating ON public.reviews;
CREATE TRIGGER reviews_sync_rating
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE PROCEDURE public.sync_seller_rating();

-- ────────────────────────────────────────────────────────────
-- 4. Secure RPC: create_review
--    Guards:
--    • Caller must be the buyer of the order
--    • Order must be COMPLETED
--    • product_id must appear in order_items for that order
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.create_review(
  p_order_id   UUID,
  p_product_id UUID,
  p_rating     INTEGER,
  p_comment    TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_buyer_id  UUID;
  v_seller_id UUID;
  v_status    TEXT;
  v_review_id UUID;
BEGIN
  -- 1. Verify caller is the buyer of this order and order is COMPLETED
  SELECT buyer_id, status
    INTO v_buyer_id, v_status
    FROM public.orders
   WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_buyer_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: you are not the buyer of this order.';
  END IF;

  IF v_status != 'COMPLETED' THEN
    RAISE EXCEPTION 'You can only review a completed order.';
  END IF;

  -- 2. Verify product belongs to this order
  IF NOT EXISTS (
    SELECT 1 FROM public.order_items
     WHERE order_id = p_order_id AND product_id = p_product_id
  ) THEN
    RAISE EXCEPTION 'Product does not belong to this order.';
  END IF;

  -- 3. Get seller_id from product
  SELECT seller_id INTO v_seller_id
    FROM public.products
   WHERE id = p_product_id;

  -- 4. Insert review (bypasses RLS with SECURITY DEFINER)
  INSERT INTO public.reviews
    (buyer_id, seller_id, product_id, order_id, rating, comment)
  VALUES
    (auth.uid(), v_seller_id, p_product_id, p_order_id, p_rating, p_comment)
  RETURNING id INTO v_review_id;

  RETURN v_review_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
