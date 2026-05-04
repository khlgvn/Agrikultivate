-- Add detailed address fields to existing addresses table
ALTER TABLE public.addresses
ADD COLUMN region TEXT,
ADD COLUMN province TEXT,
ADD COLUMN city TEXT,
ADD COLUMN barangay TEXT,
ADD COLUMN street TEXT,
ADD COLUMN zip_code TEXT;

-- Drop home_address from users if it exists (deprecation of address in profiles)
-- But we can't be sure if users table has it as a column or in raw_user_meta_data.
-- Looking at the code, it's saved in raw_user_meta_data via auth.signUp. So we don't need a DB drop for profiles.

-- Deprecate location in products
ALTER TABLE public.products
ALTER COLUMN location DROP NOT NULL;
