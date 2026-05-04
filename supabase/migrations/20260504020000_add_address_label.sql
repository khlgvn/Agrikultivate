-- Add missing label column to addresses table
ALTER TABLE public.addresses
ADD COLUMN label TEXT DEFAULT 'Home';
