import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';

export type PurchaseStatus = 'PENDING' | 'PAID' | 'TO_SHIP' | 'COMPLETED' | 'CANCELLED' | 'FAILED' | 'DISPUTED';

export interface ProductBundle {
  label: string;
  quantity: number;
}

export interface Product {
  id: string;
  seller_id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  image: string;
  images?: string[];
  available_stock: number;
  reserved_stock: number;
  is_active: boolean;
  bundles?: ProductBundle[];
  seller_name?: string;
  seller?: string;
  // Location info from seller's default address
  city?: string;
  province?: string;
  location?: string; // Derived or fallback
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  product?: Product;
}

export interface Purchase {
  id: string;
  buyer_id: string;
  total_amount: number;
  payment_method: string;
  address_id?: string | null;
  delivery_address?: string | null;
  address?: {
    full_address: string;
    city?: string | null;
    province?: string | null;
    barangay?: string | null;
    street?: string | null;
    zip_code?: string | null;
  } | null;
  status: PurchaseStatus;
  tracking_number: string | null;
  created_at: string;
  order_items?: OrderItem[];
  buyer?: { name: string; email: string };
  seller?: { name: string; email: string };
  seller_id: string;
  payment_receipt_url?: string | null;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
}

interface ProductContextType {
  products: Product[];
  purchases: Purchase[];
  cart: CartItem[];
  isLoading: boolean;
  reviewedKeys: Set<string>;
  addToCart: (product: Product, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  updateCartQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  checkoutCart: (paymentMethod: string, addressId?: string, receipts?: Record<string, string>) => Promise<void>;
  addProduct: (product: any) => Promise<void>;
  editProduct: (editedProduct: any) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  purchase: (purchaseDetails: any) => Promise<{ order_id: string; total: number; unit_price: number } | null>;
  confirmOrder: (orderId: string) => Promise<void>;
  shipOrder: (orderId: string) => Promise<void>;
  completeOrder: (orderId: string) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  updatePurchaseStatus: (purchaseId: string, newStatus: PurchaseStatus) => Promise<void>;
  refreshProducts: () => Promise<void>;
  fetchPurchases: () => Promise<void>;
  submitReview: (orderId: string, productId: string, rating: number, comment: string) => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const { userId, userType } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reviewedKeys, setReviewedKeys] = useState<Set<string>>(new Set());

  const refreshProducts = async () => {
    setIsLoading(true);
    // Fetch products and join with seller's default address
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        users!products_seller_id_fkey(name)
      `)
      .eq('is_active', true);

    if (error) {
      console.error('Error fetching products', error);
    } else {
      const sellerIds = Array.from(new Set((data || []).map((p: any) => p.seller_id).filter(Boolean)));
      let addressMap = new Map<string, { city?: string; province?: string }>();

      if (sellerIds.length > 0) {
        const { data: addrData } = await supabase
          .from('addresses')
          .select('user_id, city, province')
          .in('user_id', sellerIds)
          .eq('is_default', true);

        (addrData || []).forEach((addr: any) => {
          addressMap.set(addr.user_id, { city: addr.city, province: addr.province });
        });
      }

      const formatted = (data || []).map((p: any) => {
        const addr = addressMap.get(p.seller_id);
        return {
          ...p,
          seller_name: p.users?.name || 'Unknown Seller',
          seller: p.users?.name || 'Unknown Seller',
          city: addr?.city || '',
          province: addr?.province || '',
          location: addr ? `${addr.city}, ${addr.province}` : (p.location || '')
        };
      });
      setProducts(formatted);
    }
    setIsLoading(false);
  };

  const fetchPurchases = async () => {
    if (!userId) return;

    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        address:addresses(full_address, city, province, barangay, street, zip_code),
        order_items (
          *,
          product:products ( id, name, image, price, seller_id, category )
        ),
        buyer:users!orders_buyer_id_fkey ( name, email ),
        seller:users!orders_seller_id_fkey ( name, email )
      `)
      .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPurchases(data as any[]);
    }
  };

  const fetchReviewedKeys = async () => {
    if (!userId) { setReviewedKeys(new Set()); return; }
    const { data, error } = await supabase
      .from('reviews')
      .select('order_id, product_id')
      .eq('buyer_id', userId);
    if (!error && data) {
      setReviewedKeys(new Set(data.map((r: any) => `${r.order_id}:${r.product_id}`)));
    }
  };

  const fetchCart = async () => {
    if (!userId) { setCart([]); return; }
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        id,
        quantity,
        product:products ( id, name, image, price, seller_id, category )
      `)
      .eq('buyer_id', userId);

    if (!error && data) {
      const validItems = data
        .filter((item: any) => item.product !== null)
        .map((item: any) => ({
          id: item.id,
          product: item.product,
          quantity: item.quantity
        }));
      setCart(validItems);
    }
  };

  useEffect(() => { refreshProducts(); }, []);
  useEffect(() => {
    if (userId) {
      fetchPurchases();
      fetchCart();
      fetchReviewedKeys();
    } else {
      setPurchases([]);
      setCart([]);
      setReviewedKeys(new Set());
    }
  }, [userId, userType]);

  const addProduct = async (product: any) => {
    if (!userId) return;
    const images = Array.isArray(product.images) ? product.images.filter(Boolean).slice(0, 4) : [];
    const { error } = await supabase.from('products').insert({
      seller_id:       userId,
      name:            product.name,
      description:     product.description || null,
      price:           product.price,
      category:        product.category,
      image:           images[0] || product.image,
      images,
      available_stock: product.stock ?? product.available_stock ?? 0,
      bundles:         product.bundles || [],
    });
    if (error) { toast.error('Failed to add product'); throw error; }
    toast.success('Product added!');
    refreshProducts();
  };

  const editProduct = async (editedProduct: any) => {
    const images = Array.isArray(editedProduct.images) ? editedProduct.images.filter(Boolean).slice(0, 4) : [];
    const { error } = await supabase
      .from('products')
      .update({
        name:            editedProduct.name,
        description:     editedProduct.description || null,
        price:           editedProduct.price,
        category:        editedProduct.category,
        image:           images[0] || editedProduct.image,
        images,
        available_stock: editedProduct.stock ?? editedProduct.available_stock,
        bundles:         editedProduct.bundles || [],
      })
      .eq('id', editedProduct.id);

    if (error) { toast.error('Failed to update product'); throw error; }
    toast.success('Product updated!');
    refreshProducts();
  };

  const deleteProduct = async (productId: string) => {
    const { error } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', productId);

    if (error) { toast.error('Failed to remove product'); throw error; }
    toast.success('Product removed from storefront');
    refreshProducts();
  };

  const purchase = async (purchaseDetails: any) => {
    if (!userId) {
      toast.error('You must be logged in to purchase.');
      return null;
    }

    let finalAddressId = purchaseDetails.addressId;
    if (!finalAddressId) {
      const { data: addr } = await supabase
        .from('addresses')
        .select('id')
        .eq('user_id', userId)
        .eq('is_default', true)
        .single();

      if (addr?.id) finalAddressId = addr.id;
      else {
        toast.error('Please select or add a delivery address');
        return null;
      }
    }

    const { data, error } = await supabase.rpc('create_order', {
      p_product_id:       purchaseDetails.product.id,
      p_quantity:         purchaseDetails.quantity,
      p_payment_method:   purchaseDetails.paymentMethod === 'cod' ? 'Cash on Delivery' : 'GCash',
      p_address_id:       finalAddressId,
    });

    if (error) {
      toast.error(error.message || 'Purchase failed');
      throw error;
    }

    if (purchaseDetails.receiptUrl) {
      const orderData = data as any;
      if (orderData && orderData.order_id) {
        await supabase.from('orders').update({ payment_receipt_url: purchaseDetails.receiptUrl }).eq('id', orderData.order_id);
      }
    }

    toast.success('Order placed! Awaiting seller confirmation.');
    await refreshProducts();
    await fetchPurchases();
    return data as { order_id: string; total: number; unit_price: number };
  };

  const confirmOrder = async (orderId: string) => {
    const { error } = await supabase.rpc('confirm_order', { p_order_id: orderId });
    if (error) { toast.error(error.message || 'Failed to confirm order'); throw error; }
    toast.success('Order confirmed!');
    fetchPurchases();
  };

  const shipOrder = async (orderId: string) => {
    const { error } = await supabase.rpc('ship_order', { p_order_id: orderId });
    if (error) { toast.error(error.message || 'Failed to mark as shipped'); throw error; }
    toast.success('Order marked as shipped!');
    fetchPurchases();
  };

  const completeOrder = async (orderId: string) => {
    const { error } = await supabase.rpc('complete_order', { p_order_id: orderId });
    if (error) { toast.error(error.message || 'Failed to complete order'); throw error; }
    toast.success('Order marked as received!');
    fetchPurchases();
  };

  const cancelOrder = async (orderId: string) => {
    const { error } = await supabase.rpc('cancel_order', { p_order_id: orderId });
    if (error) { toast.error(error.message || 'Failed to cancel order'); throw error; }
    toast.success('Order cancelled.');
    await refreshProducts();
    fetchPurchases();
  };

  const submitReview = async (orderId: string, productId: string, rating: number, comment: string) => {
    const { error } = await supabase.rpc('create_review', {
      p_order_id:   orderId,
      p_product_id: productId,
      p_rating:     rating,
      p_comment:    comment || null,
    });
    if (error) { toast.error(error.message || 'Failed to submit review'); throw error; }
    toast.success('Review submitted!');
    setReviewedKeys(prev => new Set([...prev, `${orderId}:${productId}`]));
  };

  const updatePurchaseStatus = async (purchaseId: string, newStatus: PurchaseStatus) => {
    if (newStatus === 'PAID')      return confirmOrder(purchaseId);
    if (newStatus === 'TO_SHIP')   return shipOrder(purchaseId);
    if (newStatus === 'COMPLETED') return completeOrder(purchaseId);
    if (newStatus === 'CANCELLED') return cancelOrder(purchaseId);

    const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', purchaseId);
    if (error) { toast.error('Failed to update order status'); throw error; }
    toast.success('Order status updated!');
    fetchPurchases();
  };

  const addToCart = async (product: Product, quantity: number) => {
    if (!userId) {
      toast.error('You must be logged in to add to cart');
      return;
    }
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      await supabase.from('cart_items').update({ quantity: existing.quantity + quantity }).eq('id', existing.id);
    } else {
      await supabase.from('cart_items').insert({ buyer_id: userId, product_id: product.id, quantity });
    }
    fetchCart();
    toast.success('Added to cart');
  };

  const removeFromCart = async (cartItemId: string) => {
    await supabase.from('cart_items').delete().eq('id', cartItemId);
    fetchCart();
  };

  const updateCartQuantity = async (cartItemId: string, quantity: number) => {
    await supabase.from('cart_items').update({ quantity }).eq('id', cartItemId);
    fetchCart();
  };

  const clearCart = async () => {
    if (!userId) return;
    await supabase.from('cart_items').delete().eq('buyer_id', userId);
    setCart([]);
  };

  const checkoutCart = async (paymentMethod: string, addressId?: string, receipts?: Record<string, string>) => {
    if (!userId || cart.length === 0) return;
    setIsLoading(true);

    let finalAddressId = addressId;
    if (!finalAddressId) {
      const { data: addr } = await supabase
        .from('addresses')
        .select('id')
        .eq('user_id', userId)
        .eq('is_default', true)
        .single();

      if (addr?.id) finalAddressId = addr.id;
      else {
        toast.error('Please select or add a delivery address');
        setIsLoading(false);
        return;
      }
    }
    
    try {
      const sellerGroups = cart.reduce((acc, item) => {
        const sellerId = item.product.seller_id;
        if (!acc[sellerId]) acc[sellerId] = [];
        acc[sellerId].push(item);
        return acc;
      }, {} as Record<string, CartItem[]>);

      for (const sellerId of Object.keys(sellerGroups)) {
        const items = sellerGroups[sellerId];
        let total = 0;
        for (const i of items) total += i.product.price * i.quantity;

        const receiptUrl = receipts ? receipts[sellerId] : null;

        const { data: orderData, error: orderError } = await supabase.from('orders').insert({
          buyer_id: userId,
          seller_id: sellerId,
          total_amount: total,
          payment_method: paymentMethod === 'cod' ? 'Cash on Delivery' : 'GCash',
          address_id: finalAddressId,
          payment_receipt_url: receiptUrl,
          status: 'PENDING'
        }).select().single();

        if (orderError) throw orderError;

        const { error: itemsError } = await supabase.from('order_items').insert(
          items.map(item => ({
            order_id: orderData.id,
            product_id: item.product.id,
            quantity: item.quantity,
            unit_price: item.product.price
          }))
        );
        if (itemsError) throw itemsError;

        // Stock reservation logic
        for (const item of items) {
          const { data: prod } = await supabase.from('products').select('available_stock, reserved_stock').eq('id', item.product.id).single();
          if (prod && prod.available_stock >= item.quantity) {
            await supabase.from('products').update({
              available_stock: prod.available_stock - item.quantity,
              reserved_stock: (prod.reserved_stock || 0) + item.quantity,
            }).eq('id', item.product.id);
          }
        }
      }
      
      toast.success('Checkout successful!');
      await clearCart();
      await refreshProducts();
      await fetchPurchases();
    } catch (e: any) {
      toast.error('Checkout failed: ' + e.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        purchases,
        cart,
        isLoading,
        reviewedKeys,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        checkoutCart,
        addProduct,
        editProduct,
        deleteProduct,
        purchase,
        confirmOrder,
        shipOrder,
        completeOrder,
        cancelOrder,
        updatePurchaseStatus,
        refreshProducts,
        fetchPurchases,
        submitReview,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (context === undefined) throw new Error('useProducts must be used within a ProductProvider');
  return context;
}
