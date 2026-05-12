import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, ShoppingCart, Plus, Minus, CheckCircle, Loader2 } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';
import { GCashPaymentModal } from './GCashPaymentModal';
import { convert, formatQty } from '../lib/measurements';

interface CartDrawerProps {
  onClose: () => void;
}

export function CartDrawer({ onClose }: CartDrawerProps) {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const { cart, removeFromCart, updateCartQuantity, checkoutCart, isLoading: productsLoading } = useProducts();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'cod'>('gcash');
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showGCashModal, setShowGCashModal] = useState(false);
  const [gcashSellers, setGcashSellers] = useState<any[]>([]);

  const totalAmount = cart.reduce((sum, item) => {
    const prodBase = item.product?.base_unit || 'pieces';
    const itemUnit = item.unit || prodBase;
    const conv = convert(item.quantity, itemUnit, prodBase);
    const qty = isNaN(conv) ? item.quantity : conv;
    return sum + (item.product?.price || 0) * qty;
  }, 0);

  useEffect(() => {
    if (userId) {
      supabase.from('addresses').select('*').eq('user_id', userId).then(({ data }) => {
        if (data) {
          setSavedAddresses(data);
          const def = data.find(a => a.is_default) || data[0];
          if (def) setSelectedAddressId(def.id);
        }
      });
    }
  }, [userId]);

  const handleCheckoutClick = async () => {
    if (!selectedAddressId) {
      toast.error('Please add a delivery address in your profile');
      return;
    }
    
    if (paymentMethod === 'gcash') {
      setIsCheckingOut(true);
      const sellerIds = Array.from(new Set(cart.map(item => item.product.seller_id)));
      
      const { data: usersData } = await supabase
        .from('users')
        .select('id, name, gcash_qr_url, phone_number, gcash_number')
        .in('id', sellerIds);
        
      const sellersWithAmounts = sellerIds.map(sid => {
        const sellerUser = usersData?.find(u => u.id === sid);
        const amount = cart.filter(c => c.product.seller_id === sid).reduce((sum, item) => {
          const prodBase = item.product.base_unit || 'pieces';
          const itemUnit = item.unit || prodBase;
          const conv = convert(item.quantity, itemUnit, prodBase);
          const qty = isNaN(conv) ? item.quantity : conv;
          return sum + item.product.price * qty;
        }, 0);
        const name = sellerUser?.name || cart.find(c => c.product.seller_id === sid)?.product.seller_name || 'Seller';
        return {
          id: sid,
          name,
          amount,
          qrUrl: sellerUser?.gcash_qr_url,
          phone: sellerUser?.gcash_number || sellerUser?.phone_number || null,
        };
      });
      
      setGcashSellers(sellersWithAmounts);
      setShowGCashModal(true);
      setIsCheckingOut(false);
    } else {
      executeCheckout();
    }
  };

  const executeCheckout = async (receipts?: Record<string, string>) => {
    setIsCheckingOut(true);
    await checkoutCart(paymentMethod, selectedAddressId, receipts);
    setIsCheckingOut(false);
    setShowGCashModal(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] flex items-end sm:justify-end">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="bg-white w-full sm:max-w-md sm:h-full flex flex-col shadow-2xl relative sheet-up sm:animate-in sm:slide-in-from-right sm:duration-500 rounded-t-4xl sm:rounded-t-none sm:rounded-l-4xl max-h-[92dvh] sm:max-h-full">
        <div className="flex items-center justify-between p-5 sm:p-8 border-b border-[#F0F7F0]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#4A7C59] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-[#4A7C59]/20">
              <ShoppingCart size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-[#2C3E2E]">My Cart</h2>
              <p className="text-sm text-[#6B7C6E] font-bold uppercase tracking-wider">{cart.length} item{cart.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#F8FBF8] text-[#9BAD9B] transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
              <div className="w-32 h-32 bg-[#F8FBF8] rounded-[40px] flex items-center justify-center shadow-inner">
                <ShoppingCart size={56} className="text-[#4A7C59]/20" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-[#2C3E2E]">Empty Cart</h3>
                <p className="text-[#6B7C6E] font-medium mt-2 max-w-50 mx-auto">Fill your basket with fresh local harvests!</p>
              </div>
              <button
                onClick={() => {
                  navigate('/marketplace');
                  onClose();
                }}
                className="px-8 py-4 bg-[#4A7C59] text-white rounded-2xl font-black text-sm hover:bg-[#7FB069] transition-all shadow-lg shadow-[#4A7C59]/20"
              >
                Browse Market
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(item => {
                if (!item.product) return null;
                const itemUnit = item.unit || item.product.base_unit || 'pieces';
                const itemBase = item.product.base_unit || 'pieces';
                const baseQty = convert(item.quantity, itemUnit, itemBase);
                const showConversion = itemUnit !== itemBase && !isNaN(baseQty);
                return (
                  <div key={item.id} className="flex gap-4 bg-white border-2 border-[#F0F7F0] p-4 rounded-3xl hover:border-[#4A7C59]/30 transition-all group">
                    <div className="w-24 h-24 bg-[#F8FBF8] rounded-2xl overflow-hidden shrink-0 border border-[#F0F7F0]">
                      <ImageWithFallback src={item.product.image} alt={item.product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex justify-between items-start">
                          <div className="flex-1 pr-2">
                            <h4 className="font-black text-[#2C3E2E] text-base line-clamp-1 tracking-tight">{item.product.name}</h4>
                            {item.bundle_label && (
                              <span className="inline-block mt-0.5 px-2 py-0.5 bg-[#F0F7F0] border border-[#D4E8D4] text-[#4A7C59] text-[9px] font-black rounded-full uppercase tracking-widest">
                                {item.bundle_label}
                              </span>
                            )}
                          </div>
                          <button onClick={() => removeFromCart(item.id)} className="text-[#9BAD9B] hover:text-red-500 transition-colors p-1">
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <p className="text-xs font-bold text-[#4A7C59] uppercase tracking-widest mt-1">₱{item.product.price.toLocaleString()}</p>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 bg-[#F8FBF8] px-2 py-1.5 rounded-xl border border-[#F0F7F0]">
                          <button onClick={() => updateCartQuantity(item.id, Math.max(1, item.quantity - 1))} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white hover:text-[#4A7C59] transition-all text-[#9BAD9B]">
                            <Minus size={14} />
                          </button>
                          <input
                            type="number" inputMode="numeric" min={1} value={item.quantity}
                            onChange={e => { const v = parseInt(e.target.value, 10); if (!isNaN(v) && v >= 1) updateCartQuantity(item.id, v); }}
                            onBlur={e => { const v = parseInt(e.target.value, 10); updateCartQuantity(item.id, isNaN(v) || v < 1 ? 1 : v); }}
                            className="w-10 text-center bg-transparent text-sm font-black text-[#2C3E2E] focus:outline-none hide-arrows"
                          />
                          <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white hover:text-[#4A7C59] transition-all text-[#9BAD9B]">
                            <Plus size={14} />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-[#2C3E2E] text-sm">
                            {item.quantity} × {itemUnit}
                            {showConversion && (
                              <span className="text-[#9BAD9B] font-bold text-xs"> = {formatQty(baseQty)} {itemBase}</span>
                            )}
                          </p>
                          <p className="text-[#4A7C59] font-black text-xs">₱{(item.product.price * (isNaN(baseQty) ? item.quantity : baseQty)).toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 bg-[#F8FAF8] border-t border-[#F0F7F0] rounded-t-3xl shrink-0">
            <div className="flex gap-4 mb-5">
              <div className="flex-1">
                <p className="text-[10px] font-black text-[#9BAD9B] uppercase tracking-widest mb-2">Payment Method</p>
                <div className="flex gap-2">
                  {(['gcash', 'cod'] as const).map(method => (
                    <button key={method} onClick={() => setPaymentMethod(method)} className={`flex-1 py-2 rounded-xl border transition-all text-center ${paymentMethod === method ? 'border-[#4A7C59] bg-[#4A7C59] text-white shadow-sm' : 'border-[#D4E8D4] bg-white text-[#6B7C6E] hover:border-[#4A7C59]/40'}`}>
                      <p className="font-black text-[11px] uppercase tracking-wider">{method === 'gcash' ? 'GCash' : 'COD'}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-[1.5]">
                <p className="text-[10px] font-black text-[#9BAD9B] uppercase tracking-widest mb-2">Delivery Address</p>
                {savedAddresses.length > 0 ? (
                  <select value={selectedAddressId} onChange={(e) => setSelectedAddressId(e.target.value)} className="w-full py-2 px-3 bg-white border border-[#D4E8D4] rounded-xl text-xs font-bold text-[#2C3E2E] outline-none focus:border-[#4A7C59] transition-all h-[34px] truncate">
                    {savedAddresses.map(addr => (
                      <option key={addr.id} value={addr.id}>{addr.full_address}</option>
                    ))}
                  </select>
                ) : (
                  <div className="py-2 px-3 bg-red-50 border border-red-100 rounded-xl h-[34px] flex items-center">
                    <p className="text-red-600 text-[10px] font-black uppercase tracking-wider">No address found</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <span className="text-[#6B7C6E] font-black uppercase tracking-widest text-[11px]">Total Amount</span>
              <span className="text-2xl font-black text-[#4A7C59] tracking-tighter">₱{totalAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            </div>

            <button 
              onClick={handleCheckoutClick}
              disabled={isCheckingOut || productsLoading || !selectedAddressId}
              className="w-full py-3.5 bg-[#4A7C59] text-white rounded-2xl font-black text-sm hover:bg-[#7FB069] hover:shadow-lg hover:shadow-[#4A7C59]/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2 group"
            >
              {isCheckingOut ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} className="group-hover:scale-110 transition-transform" />}
              {isCheckingOut ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        )}
      </div>

      {showGCashModal && (
        <GCashPaymentModal
          sellers={gcashSellers}
          totalAmount={totalAmount}
          onConfirm={executeCheckout}
          onCancel={() => setShowGCashModal(false)}
          isSubmitting={isCheckingOut}
        />
      )}
    </div>
  );
}
