-- 1. Setup Auth Trigger to create user
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'role', 'BUYER')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 2. Setup RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Users
CREATE POLICY "Users can view all users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

-- Addresses
CREATE POLICY "Users can view own addresses" ON public.addresses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own addresses" ON public.addresses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own addresses" ON public.addresses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own addresses" ON public.addresses FOR DELETE USING (auth.uid() = user_id);

-- Products
CREATE POLICY "Anyone can view products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Sellers can insert products" ON public.products FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Sellers can update own products" ON public.products FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Sellers can delete own products" ON public.products FOR DELETE USING (auth.uid() = seller_id);

-- Orders
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() IN (SELECT seller_id FROM public.products WHERE id = product_id));
CREATE POLICY "Buyers can create orders" ON public.orders FOR INSERT WITH CHECK (auth.uid() = buyer_id);
CREATE POLICY "Sellers can update order status" ON public.orders FOR UPDATE USING (auth.uid() IN (SELECT seller_id FROM public.products WHERE id = product_id));

-- Messages
CREATE POLICY "Users can view own messages" ON public.messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "Users can send messages" ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);
CREATE POLICY "Users can update own received messages (read receipt)" ON public.messages FOR UPDATE USING (auth.uid() = receiver_id);

-- 3. Checkout RPC Function
CREATE OR REPLACE FUNCTION public.create_order(
  p_product_id UUID,
  p_quantity INT,
  p_total_amount DECIMAL,
  p_payment_method TEXT,
  p_delivery_address TEXT
) RETURNS UUID AS $$
DECLARE
  v_stock INT;
  v_order_id UUID;
BEGIN
  -- Lock row
  SELECT stock INTO v_stock FROM public.products WHERE id = p_product_id FOR UPDATE;
  
  IF v_stock < p_quantity THEN
    RAISE EXCEPTION 'Not enough stock available.';
  END IF;

  -- Deduct stock
  UPDATE public.products SET stock = stock - p_quantity WHERE id = p_product_id;

  -- Create order
  INSERT INTO public.orders (buyer_id, product_id, quantity, total_amount, status, payment_method, delivery_address, tracking_number)
  VALUES (auth.uid(), p_product_id, p_quantity, p_total_amount, 'PENDING', p_payment_method, p_delivery_address, 'TRK' || upper(substr(md5(random()::text), 1, 9)))
  RETURNING id INTO v_order_id;

  RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
