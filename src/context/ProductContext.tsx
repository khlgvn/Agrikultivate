import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';

export type PurchaseStatus = 'PENDING' | 'PAID' | 'TO_SHIP' | 'COMPLETED' | 'CANCELLED' | 'FAILED';

export interface Product {
  id: string;
  seller_id: string;
  name: string;
  description?: string;
  location: string;
  price: number;
  category: string;
  image: string;
  available_stock: number;
  reserved_stock: number;
  is_active: boolean;
  seller_name?: string;
  seller?: string; // UI alias for seller_name
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number; // immutable snapshot
  product?: Product;
}

export interface Purchase {
  id: string;
  buyer_id: string;
  total_amount: number;
  payment_method: string;
  delivery_address: string;
  status: PurchaseStatus;
  tracking_number: string | null;
  created_at: string;
  order_items?: OrderItem[];
  buyer?: { name: string; email: string };
}

interface ProductContextType {
  products: Product[];
  purchases: Purchase[];
  isLoading: boolean;
  addProduct: (product: any) => Promise<void>;
  editProduct: (editedProduct: any) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>; // soft delete
  purchase: (purchaseDetails: any) => Promise<{ order_id: string; total: number; unit_price: number } | null>;
  confirmOrder: (orderId: string) => Promise<void>;
  shipOrder: (orderId: string) => Promise<void>;
  completeOrder: (orderId: string) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  updatePurchaseStatus: (purchaseId: string, newStatus: PurchaseStatus) => Promise<void>;
  refreshProducts: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export function ProductProvider({ children }: { children: ReactNode }) {
  const { userId, userType } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshProducts = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*, users!products_seller_id_fkey(name)')
      .eq('is_active', true);

    if (error) {
      console.error('Error fetching products', error);
    } else {
      const formatted = (data || []).map((p: any) => ({
        ...p,
        seller_name: p.users?.name || 'Unknown Seller',
        seller: p.users?.name || 'Unknown Seller',
      }));
      setProducts(formatted);
    }
    setIsLoading(false);
  };

  const fetchPurchases = async () => {
    if (!userId) return;

    // Fetch orders with nested order_items + product data + buyer info
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          *,
          products ( id, name, image, price, seller_id, location, category )
        ),
        users!orders_buyer_id_fkey ( name, email )
      `)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPurchases(data as Purchase[]);
    } else if (error) {
      console.error('Error fetching purchases', error);
    }
  };

  useEffect(() => { refreshProducts(); }, []);
  useEffect(() => {
    if (userId) fetchPurchases();
    else setPurchases([]);
  }, [userId, userType]);

  // ─── Product CRUD ───────────────────────────────────────────

  const addProduct = async (product: any) => {
    if (!userId) return;
    const { error } = await supabase.from('products').insert({
      seller_id:       userId,
      name:            product.name,
      description:     product.description || null,
      location:        product.location,
      price:           product.price,
      category:        product.category,
      image:           product.image,
      available_stock: product.stock ?? product.available_stock ?? 0,
    });
    if (error) { toast.error('Failed to add product'); throw error; }
    toast.success('Product added!');
    refreshProducts();
  };

  const editProduct = async (editedProduct: any) => {
    const { error } = await supabase
      .from('products')
      .update({
        name:            editedProduct.name,
        description:     editedProduct.description || null,
        location:        editedProduct.location,
        price:           editedProduct.price,
        category:        editedProduct.category,
        image:           editedProduct.image,
        available_stock: editedProduct.stock ?? editedProduct.available_stock,
      })
      .eq('id', editedProduct.id);

    if (error) { toast.error('Failed to update product'); throw error; }
    toast.success('Product updated!');
    refreshProducts();
  };

  /** Soft delete — hides from storefront without breaking order history */
  const deleteProduct = async (productId: string) => {
    const { error } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', productId);

    if (error) { toast.error('Failed to remove product'); throw error; }
    toast.success('Product removed from storefront');
    refreshProducts();
  };

  // ─── Order Flow ─────────────────────────────────────────────

  /** Step 1 — place order. Returns server-calculated totals. */
  const purchase = async (purchaseDetails: any) => {
    if (!userId) {
      toast.error('You must be logged in to purchase.');
      return null;
    }

    const { data, error } = await supabase.rpc('create_order', {
      p_product_id:       purchaseDetails.product.id,
      p_quantity:         purchaseDetails.quantity,
      p_payment_method:   purchaseDetails.paymentMethod,
      p_delivery_address: purchaseDetails.deliveryAddress,
    });

    if (error) {
      toast.error(error.message || 'Purchase failed');
      throw error;
    }

    toast.success('Order placed! Awaiting seller confirmation.');
    await refreshProducts();
    await fetchPurchases();
    return data as { order_id: string; total: number; unit_price: number };
  };

  /** Step 2 — seller manually confirms payment received → PAID */
  const confirmOrder = async (orderId: string) => {
    const { error } = await supabase.rpc('confirm_order', { p_order_id: orderId });
    if (error) { toast.error(error.message || 'Failed to confirm order'); throw error; }
    toast.success('Payment confirmed! Order marked as Paid.');
    fetchPurchases();
  };

  /** Step 3 — seller marks as shipped → TO_SHIP */
  const shipOrder = async (orderId: string) => {
    const { error } = await supabase.rpc('ship_order', { p_order_id: orderId });
    if (error) { toast.error(error.message || 'Failed to mark as shipped'); throw error; }
    toast.success('Order marked as shipped!');
    fetchPurchases();
  };

  /** Step 4 — buyer confirms receipt → COMPLETED */
  const completeOrder = async (orderId: string) => {
    const { error } = await supabase.rpc('complete_order', { p_order_id: orderId });
    if (error) { toast.error(error.message || 'Failed to complete order'); throw error; }
    toast.success('Order marked as received!');
    fetchPurchases();
  };

  /** Cancel — works for PENDING or PAID; releases reserved inventory */
  const cancelOrder = async (orderId: string) => {
    const { error } = await supabase.rpc('cancel_order', { p_order_id: orderId });
    if (error) { toast.error(error.message || 'Failed to cancel order'); throw error; }
    toast.success('Order cancelled. Stock released.');
    await refreshProducts();
    fetchPurchases();
  };

  /** Generic status update (kept for compatibility) */
  const updatePurchaseStatus = async (purchaseId: string, newStatus: PurchaseStatus) => {
    // Route to the correct typed RPC where possible
    if (newStatus === 'PAID')      return confirmOrder(purchaseId);
    if (newStatus === 'TO_SHIP')   return shipOrder(purchaseId);
    if (newStatus === 'COMPLETED') return completeOrder(purchaseId);
    if (newStatus === 'CANCELLED') return cancelOrder(purchaseId);

    // Fallback for any future statuses
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', purchaseId);
    if (error) { toast.error('Failed to update order status'); throw error; }
    toast.success('Order status updated!');
    fetchPurchases();
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        purchases,
        isLoading,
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
      }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
}
