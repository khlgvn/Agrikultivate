-- Add bundles column to products table
ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS bundles JSONB DEFAULT '[]'::jsonb;
