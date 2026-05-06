-- Add gcash_qr_url to users table
ALTER TABLE users ADD COLUMN IF NOT EXISTS gcash_qr_url TEXT;

-- Create storage bucket for gcash-qr if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('gcash-qr', 'gcash-qr', true)
ON CONFLICT (id) DO NOTHING;

-- Set up RLS for gcash-qr bucket
CREATE POLICY "Public Access" ON storage.objects
  FOR SELECT
  USING ( bucket_id = 'gcash-qr' );

CREATE POLICY "Users can upload their own QR" ON storage.objects
  FOR INSERT
  WITH CHECK ( bucket_id = 'gcash-qr' AND name = auth.uid()::text || '.png' );

CREATE POLICY "Users can update their own QR" ON storage.objects
  FOR UPDATE
  WITH CHECK ( bucket_id = 'gcash-qr' AND name = auth.uid()::text || '.png' );

CREATE POLICY "Users can delete their own QR" ON storage.objects
  FOR DELETE
  USING ( bucket_id = 'gcash-qr' AND name = auth.uid()::text || '.png' );
