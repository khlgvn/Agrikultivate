-- Ensure profile_picture column exists on users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS profile_picture TEXT;

-- Create storage bucket for profiles if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('profiles', 'profiles', true)
ON CONFLICT (id) DO NOTHING;

-- Set up RLS for profiles bucket
-- Allow public read access to all profiles
-- Use unique policy names to avoid conflicts
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public Access Profiles' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Public Access Profiles" ON storage.objects
          FOR SELECT
          USING ( bucket_id = 'profiles' );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can upload own avatar' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Users can upload own avatar" ON storage.objects
          FOR INSERT
          WITH CHECK ( 
            bucket_id = 'profiles' 
            AND (storage.foldername(name))[1] = 'avatars'
          );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can update own avatar' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Users can update own avatar" ON storage.objects
          FOR UPDATE
          WITH CHECK ( 
            bucket_id = 'profiles' 
            AND (storage.foldername(name))[1] = 'avatars'
          );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can delete own avatar' AND tablename = 'objects' AND schemaname = 'storage') THEN
        CREATE POLICY "Users can delete own avatar" ON storage.objects
          FOR DELETE
          USING ( 
            bucket_id = 'profiles' 
            AND (storage.foldername(name))[1] = 'avatars'
          );
    END IF;
END $$;
