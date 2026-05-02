-- Drop the old trigger on orders
DROP TRIGGER IF EXISTS on_new_order ON public.orders;

-- Recreate the trigger function to work on order_items
CREATE OR REPLACE FUNCTION notify_seller_new_order()
RETURNS TRIGGER AS $$
DECLARE
    v_seller_id UUID;
BEGIN
    -- Get the seller of the product
    SELECT seller_id INTO v_seller_id FROM public.products WHERE id = NEW.product_id;
    
    -- Only insert if we haven't already notified this seller for this order
    IF NOT EXISTS (
        SELECT 1 FROM public.notifications 
        WHERE reference_id = NEW.order_id 
          AND type = 'NEW_ORDER' 
          AND user_id = v_seller_id
    ) THEN
        INSERT INTO public.notifications (user_id, title, message, type, reference_id)
        VALUES (
            v_seller_id,
            'New Order Received',
            'You have received a new order.',
            'NEW_ORDER',
            NEW.order_id
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach the trigger to order_items instead
DROP TRIGGER IF EXISTS on_new_order_item ON public.order_items;
CREATE TRIGGER on_new_order_item
    AFTER INSERT ON public.order_items
    FOR EACH ROW
    EXECUTE FUNCTION notify_seller_new_order();

-- Fix order status update trigger
CREATE OR REPLACE FUNCTION notify_order_status_update()
RETURNS TRIGGER AS $$
DECLARE
    v_seller_record RECORD;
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

        -- Notify Sellers if buyer completes or cancels
        IF NEW.status IN ('COMPLETED', 'CANCELLED') THEN
            FOR v_seller_record IN 
                SELECT DISTINCT p.seller_id 
                FROM public.order_items oi
                JOIN public.products p ON p.id = oi.product_id
                WHERE oi.order_id = NEW.id
            LOOP
                INSERT INTO public.notifications (user_id, title, message, type, reference_id)
                VALUES (
                    v_seller_record.seller_id,
                    'Order ' || NEW.status,
                    'An order has been ' || NEW.status || '.',
                    'ORDER_UPDATE',
                    NEW.id
                );
            END LOOP;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
