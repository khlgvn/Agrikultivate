-- ============================================================
-- Drop legacy product_id column from orders table
-- We now use order_items for the product → order relationship.
-- ============================================================

-- Step 1: Drop the NOT NULL constraint + FK so the column is safe to remove
ALTER TABLE public.orders
  DROP COLUMN IF EXISTS product_id;
