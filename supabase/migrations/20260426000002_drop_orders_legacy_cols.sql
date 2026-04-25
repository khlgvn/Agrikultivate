-- ============================================================
-- Drop remaining legacy columns from orders table that are
-- now superseded by the order_items table.
-- ============================================================

ALTER TABLE public.orders
  DROP COLUMN IF EXISTS quantity,
  DROP COLUMN IF EXISTS total_amount;  -- will re-add as nullable below

-- Re-add total_amount as a computed/stored value (nullable until set by RPC)
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS total_amount DECIMAL(10, 2);
