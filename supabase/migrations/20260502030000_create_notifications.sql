-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- 'NEW_ORDER', 'ORDER_UPDATE', 'LOW_STOCK', 'SYSTEM'
    reference_id UUID,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
    ON public.notifications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
    ON public.notifications FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
    ON public.notifications FOR INSERT
    WITH CHECK (true); -- Triggers use security definer or bypass RLS, but just in case.

-- Enable realtime
alter publication supabase_realtime add table public.notifications;

-- Trigger: Notify seller on new order
CREATE OR REPLACE FUNCTION notify_seller_new_order()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.notifications (user_id, title, message, type, reference_id)
    VALUES (
        NEW.seller_id,
        'New Order Received',
        'You have received a new order.',
        'NEW_ORDER',
        NEW.id
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_new_order
    AFTER INSERT ON public.orders
    FOR EACH ROW
    EXECUTE FUNCTION notify_seller_new_order();

-- Trigger: Notify buyer/seller on order status update
CREATE OR REPLACE FUNCTION notify_order_status_update()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        -- Notify Buyer
        IF NEW.status IN ('PAID', 'TO_SHIP', 'COMPLETED', 'CANCELLED') THEN
            INSERT INTO public.notifications (user_id, title, message, type, reference_id)
            VALUES (
                NEW.buyer_id,
                'Order Update',
                'Your order status has changed to ' || NEW.status || '.',
                'ORDER_UPDATE',
                NEW.id
            );
        END IF;

        -- Notify Seller if buyer completes or cancels
        IF NEW.status IN ('COMPLETED', 'CANCELLED') THEN
            INSERT INTO public.notifications (user_id, title, message, type, reference_id)
            VALUES (
                NEW.seller_id,
                'Order ' || NEW.status,
                'An order has been ' || NEW.status || '.',
                'ORDER_UPDATE',
                NEW.id
            );
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_order_status_update
    AFTER UPDATE ON public.orders
    FOR EACH ROW
    EXECUTE FUNCTION notify_order_status_update();

-- Trigger: Notify seller on low stock
CREATE OR REPLACE FUNCTION notify_low_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.available_stock <= 5 AND OLD.available_stock > 5 THEN
        INSERT INTO public.notifications (user_id, title, message, type, reference_id)
        VALUES (
            NEW.seller_id,
            'Low Stock Alert',
            'Product "' || NEW.name || '" has low stock (' || NEW.available_stock || ' left).',
            'LOW_STOCK',
            NEW.id
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_product_stock_update
    AFTER UPDATE ON public.products
    FOR EACH ROW
    EXECUTE FUNCTION notify_low_stock();
