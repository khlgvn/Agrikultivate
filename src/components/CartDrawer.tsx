import { useState } from 'react';
import { X, Trash2, ShoppingCart, Plus, Minus, CreditCard, MapPin, CheckCircle, Package } from 'lucide-react';
import { useProducts, CartItem } from '../context/ProductContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface CartDrawerProps {
  onClose: () => void;
  savedAddresses?: Array<{ id: string; fullAddress: string; isDefault: boolean }>;
}

export function CartDrawer({ onClose, savedAddresses = [] }: CartDrawerProps) {
  const { cart, removeFromCart, updateCartQuantity, clearCart, checkoutCart, isLoading } = useProducts();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'meetup'>('gcash');
  const [selectedAddress, setSelectedAddress] = useState(
    savedAddresses.find(addr => addr.isDefault)?.id || savedAddresses[0]?.id || ''
  );

  const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (paymentMethod === 'gcash' && !selectedAddress) {
      alert('Please select an address for GCash delivery');
      return;
    }
    const deliveryAddress = paymentMethod === 'gcash'
      ? savedAddresses.find(addr => addr.id === selectedAddress)?.fullAddress || selectedAddress
      : 'Meet Up at Campus';

    setIsCheckingOut(true);
    await checkoutCart(paymentMethod, deliveryAddress);
    setIsCheckingOut(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-end">
      {/* Background click to close */}
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl relative animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-xl flex items-center justify-center text-white">
              <ShoppingCart size={18} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#2C3E2E]">Your Cart</h2>
              <p className="text-sm text-[#6B7C6E]">{cart.length} item{cart.length !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 text-gray-500 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="w-24 h-24 bg-[#F0F7F0] rounded-full flex items-center justify-center">
                <ShoppingCart size={40} className="text-[#4A7C59]/50" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#2C3E2E]">Your cart is empty</h3>
                <p className="text-sm text-[#6B7C6E] mt-1">Looks like you haven't added any products yet.</p>
              </div>
              <button 
                onClick={onClose}
                className="mt-4 px-6 py-3 bg-[#4A7C59] text-white rounded-xl font-bold hover:bg-[#3d664a] transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.id} className="flex gap-4 bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                  <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                    <ImageWithFallback src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-[#2C3E2E] line-clamp-1 flex-1 pr-2">{item.product.name}</h4>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-[#6B7C6E] mb-2">{item.product.seller}</p>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => updateCartQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="w-7 h-7 rounded border border-gray-200 flex items-center justify-center hover:bg-gray-50 text-gray-600"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                        <button 
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 rounded border border-gray-200 flex items-center justify-center hover:bg-gray-50 text-gray-600"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="font-black text-[#4A7C59]">₱{(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checkout Section */}
        {cart.length > 0 && (
          <div className="border-t border-gray-100 p-6 bg-gray-50">
            {/* Payment Method */}
            <div className="mb-4">
              <p className="text-sm font-bold text-[#2C3E2E] mb-2">Payment Method</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaymentMethod('gcash')}
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left text-sm transition-all ${
                    paymentMethod === 'gcash' ? 'border-[#4A7C59] bg-[#F0F7F0] text-[#4A7C59]' : 'border-gray-200 text-gray-600 bg-white hover:border-[#4A7C59]/40'
                  }`}
                >
                  <CreditCard size={16} />
                  <span className="font-semibold">GCash</span>
                </button>
                <button
                  onClick={() => setPaymentMethod('meetup')}
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left text-sm transition-all ${
                    paymentMethod === 'meetup' ? 'border-[#4A7C59] bg-[#F0F7F0] text-[#4A7C59]' : 'border-gray-200 text-gray-600 bg-white hover:border-[#4A7C59]/40'
                  }`}
                >
                  <MapPin size={16} />
                  <span className="font-semibold">Meet Up</span>
                </button>
              </div>
            </div>

            {/* Address Selection for GCash */}
            {paymentMethod === 'gcash' && (
              <div className="mb-6">
                <p className="text-sm font-bold text-[#2C3E2E] mb-2">Delivery Address</p>
                {savedAddresses.length > 0 ? (
                  <select
                    value={selectedAddress}
                    onChange={(e) => setSelectedAddress(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-gray-200 text-sm bg-white focus:outline-none focus:border-[#4A7C59] focus:ring-1 focus:ring-[#4A7C59]"
                  >
                    {savedAddresses.map(addr => (
                      <option key={addr.id} value={addr.id}>{addr.fullAddress}</option>
                    ))}
                  </select>
                ) : (
                  <p className="text-xs text-orange-600 bg-orange-50 p-2 rounded-lg border border-orange-100">No saved addresses. Add one in Profile.</p>
                )}
              </div>
            )}

            {/* Total & Action */}
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-500 font-medium">Total Amount</span>
              <span className="text-2xl font-black text-[#2C3E2E]">₱{totalAmount.toFixed(2)}</span>
            </div>

            <button 
              onClick={handleCheckout}
              disabled={isCheckingOut || isLoading}
              className="w-full py-4 bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white rounded-xl font-bold text-lg hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isCheckingOut ? (
                <>Processing...</>
              ) : (
                <>
                  <CheckCircle size={20} />
                  Checkout
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
