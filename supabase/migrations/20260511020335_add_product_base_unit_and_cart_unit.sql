-- Add base_unit to products and unit to cart_items
ALTER TABLE IF EXISTS products
  ADD COLUMN IF NOT EXISTS base_unit TEXT DEFAULT 'pieces';

ALTER TABLE IF EXISTS cart_items
  ADD COLUMN IF NOT EXISTS unit TEXT DEFAULT 'pieces';

-- Backfill: set base_unit to 'pieces' for existing products without it
UPDATE products SET base_unit = 'pieces' WHERE base_unit IS NULL;

-- Note: application code must be updated to store and respect these fields.
