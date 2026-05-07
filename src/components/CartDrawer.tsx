import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, ShoppingCart, Plus, Minus, CheckCircle, Loader2 } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';
import { GCashPaymentModal } from './GCashPaymentModal';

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

  const totalAmount = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);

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
        const amount = cart.filter(c => c.product.seller_id === sid).reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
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
                return (
                  <div key={item.id} className="flex gap-4 bg-white border-2 border-[#F0F7F0] p-4 rounded-3xl hover:border-[#4A7C59]/30 transition-all group">
                    <div className="w-24 h-24 bg-[#F8FBF8] rounded-2xl overflow-hidden shrink-0 border border-[#F0F7F0]">
                      <ImageWithFallback src={item.product.image} alt={item.product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="font-black text-[#2C3E2E] text-base line-clamp-1 flex-1 pr-2 tracking-tight">{item.product.name}</h4>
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
                            type="number"
                            inputMode="numeric"
                            min={1}
                            value={item.quantity}
                            onChange={e => {
                              const v = parseInt(e.target.value, 10);
                              if (!isNaN(v) && v >= 1) updateCartQuantity(item.id, v);
                            }}
                            onBlur={e => {
                              const v = parseInt(e.target.value, 10);
                              updateCartQuantity(item.id, isNaN(v) || v < 1 ? 1 : v);
                            }}
                            className="w-10 text-center bg-transparent text-sm font-black text-[#2C3E2E] focus:outline-none hide-arrows"
                          />
                          <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white hover:text-[#4A7C59] transition-all text-[#9BAD9B]">
                            <Plus size={14} />
                          </button>
                        </div>
                        <p className="font-black text-[#2C3E2E] text-sm">₱{(item.product.price * item.quantity).toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-8 bg-[#F8FAF8] border-t border-[#F0F7F0] rounded-tl-[40px]">
            <div className="mb-8 space-y-6">
              <div>
                <p className="text-xs font-black text-[#2C3E2E] uppercase tracking-widest mb-4">Payment Method</p>
                <div className="grid grid-cols-2 gap-3">
                  {(['gcash', 'cod'] as const).map(method => (
                    <button key={method} onClick={() => setPaymentMethod(method)} className={`p-4 rounded-2xl border-2 transition-all text-left relative overflow-hidden ${paymentMethod === method ? 'border-[#4A7C59] bg-white shadow-md' : 'border-[#F0F7F0] bg-white opacity-60 hover:opacity-100'}`}>
                      <p className="text-[#2C3E2E] font-black text-sm">{method === 'gcash' ? 'GCash' : 'Cash on Delivery'}</p>
                      <div className={`w-2 h-2 rounded-full mt-2 ${paymentMethod === method ? 'bg-[#4A7C59]' : 'bg-[#D4E8D4]'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-black text-[#2C3E2E] uppercase tracking-widest mb-4">Delivery Address</p>
                {savedAddresses.length > 0 ? (
                  <select value={selectedAddressId} onChange={(e) => setSelectedAddressId(e.target.value)} className="w-full p-4 bg-white border-2 border-[#F0F7F0] rounded-2xl text-sm font-bold text-[#2C3E2E] outline-none focus:border-[#4A7C59] transition-all shadow-sm">
                    {savedAddresses.map(addr => (
                      <option key={addr.id} value={addr.id}>{addr.full_address}</option>
                    ))}
                  </select>
                ) : (
                  <div className="p-4 bg-red-50 border-2 border-red-100 rounded-2xl">
                    <p className="text-red-600 text-[10px] font-black uppercase tracking-wider">No address found</p>
                    <p className="text-red-800 text-xs font-bold mt-1">Please add one in settings.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between mb-8">
              <span className="text-[#6B7C6E] font-black uppercase tracking-widest text-xs">Total Amount</span>
              <span className="text-3xl font-black text-[#4A7C59] tracking-tighter">₱{totalAmount.toLocaleString()}</span>
            </div>

            <button 
              onClick={handleCheckoutClick}
              disabled={isCheckingOut || productsLoading || !selectedAddressId}
              className="w-full py-5 bg-[#4A7C59] text-white rounded-3xl font-black text-lg hover:bg-[#7FB069] hover:shadow-2xl hover:shadow-[#4A7C59]/30 transition-all disabled:opacity-50 flex items-center justify-center gap-3 group"
            >
              {isCheckingOut ? <Loader2 size={24} className="animate-spin" /> : <CheckCircle size={24} className="group-hover:scale-110 transition-transform" />}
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
