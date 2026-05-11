-- Migration: Add bundle_label to cart_items and display columns to order_items
-- These columns support the bundle label tracking and dual-unit display features.

-- cart_items: store the bundle label when buyer selected a named bundle
ALTER TABLE public.cart_items
  ADD COLUMN IF NOT EXISTS bundle_label TEXT DEFAULT NULL;

-- order_items: store buyer's display unit (for receipts/history) separately from base-unit quantity
ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS display_quantity DECIMAL DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS display_unit TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS bundle_label TEXT DEFAULT NULL;

-- Comments for clarity
COMMENT ON COLUMN public.cart_items.bundle_label IS
  'Label of the selected bundle (e.g. "5kg Bag"), NULL when buyer used custom quantity';

COMMENT ON COLUMN public.order_items.display_quantity IS
  'Quantity in buyer''s chosen unit (for display/receipts). NULL when same as base quantity.';

COMMENT ON COLUMN public.order_items.display_unit IS
  'Buyer''s chosen unit (e.g. "sack"). NULL when same as product base_unit.';

COMMENT ON COLUMN public.order_items.bundle_label IS
  'Bundle label preserved from cart at order time (e.g. "5kg Bag"), NULL for custom orders.';
