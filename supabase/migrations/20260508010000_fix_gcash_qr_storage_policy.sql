-- Relax gcash-qr storage policies so sellers can upload QR images with any extension.

DROP POLICY IF EXISTS "Users can upload their own QR" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own QR" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own QR" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;

CREATE POLICY "Public Access gcash-qr"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'gcash-qr');

CREATE POLICY "Users can upload their own QR"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'gcash-qr'
    AND split_part(name, '.', 1) = auth.uid()::text
  );

CREATE POLICY "Users can update their own QR"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'gcash-qr'
    AND split_part(name, '.', 1) = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'gcash-qr'
    AND split_part(name, '.', 1) = auth.uid()::text
  );

CREATE POLICY "Users can delete their own QR"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'gcash-qr'
    AND split_part(name, '.', 1) = auth.uid()::text
  );