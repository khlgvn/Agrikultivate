-- Add gcash_number column to users

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS gcash_number TEXT;

-- Rollback (manual):
-- ALTER TABLE public.users DROP COLUMN IF EXISTS gcash_number;