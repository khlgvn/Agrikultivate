ALTER TABLE public.users
  ADD COLUMN phone_number TEXT,
  ADD COLUMN home_address TEXT;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role, phone_number, home_address)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'role', 'BUYER'),
    new.raw_user_meta_data->>'phone_number',
    new.raw_user_meta_data->>'home_address'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
