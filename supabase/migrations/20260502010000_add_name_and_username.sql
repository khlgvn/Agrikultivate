-- 1. Add new columns to public.users
ALTER TABLE public.users
ADD COLUMN first_name TEXT,
ADD COLUMN middle_name TEXT,
ADD COLUMN last_name TEXT,
ADD COLUMN username TEXT UNIQUE;

-- 2. Populate them for existing users based on 'name'
UPDATE public.users
SET first_name = split_part(name, ' ', 1),
    last_name = CASE 
                  WHEN position(' ' in name) > 0 THEN split_part(name, ' ', 2)
                  ELSE ''
                END,
    username = split_part(email, '@', 1);

-- 3. Update the handle_new_user trigger
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role, first_name, middle_name, last_name, username)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'role', 'BUYER'),
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'middle_name',
    new.raw_user_meta_data->>'last_name',
    COALESCE(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
