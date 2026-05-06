-- Add payment_receipt_url to orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_receipt_url TEXT;

-- Create storage bucket for payment-receipts if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-receipts', 'payment-receipts', true)
ON CONFLICT (id) DO NOTHING;

-- Set up RLS for payment-receipts bucket
-- Note: policy names must be unique across the entire storage.objects table
CREATE POLICY "Public Read payment-receipts" ON storage.objects
  FOR SELECT
  USING ( bucket_id = 'payment-receipts' );

CREATE POLICY "Users can upload their own receipts" ON storage.objects
  FOR INSERT
  WITH CHECK ( bucket_id = 'payment-receipts' AND auth.uid()::text = split_part(name, '/', 1) );

CREATE POLICY "Users can update their own receipts" ON storage.objects
  FOR UPDATE
  WITH CHECK ( bucket_id = 'payment-receipts' AND auth.uid()::text = split_part(name, '/', 1) );

CREATE POLICY "Users can delete their own receipts" ON storage.objects
  FOR DELETE
  USING ( bucket_id = 'payment-receipts' AND auth.uid()::text = split_part(name, '/', 1) );
