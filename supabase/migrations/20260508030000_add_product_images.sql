-- Store up to four product photos for carousel display.

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;

UPDATE public.products
SET images = jsonb_build_array(image)
WHERE (images IS NULL OR images = '[]'::jsonb)
  AND image IS NOT NULL;