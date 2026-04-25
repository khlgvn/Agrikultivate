import { ShoppingCart, CreditCard, MapPin, ArrowRight } from 'lucide-react';

interface BuyNowConfirmModalProps {
  product: { name: string; price: number; image: string };
  quantity: number;
  totalAmount: number;
  paymentMethod: 'gcash' | 'meetup';
  deliveryAddress: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function BuyNowConfirmModal({ product, quantity, totalAmount, paymentMethod, deliveryAddress, onConfirm, onClose }: BuyNowConfirmModalProps) {
  const subtotal = product.price * quantity;

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-[#D4E8D4]/50 overflow-hidden modal-enter">

        {/* Header */}
        <div className="bg-gradient-to-r from-[#2C3E2E] to-[#4A7C59] px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/15 rounded-xl flex items-center justify-center border border-white/20">
              <ShoppingCart size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-white font-semibold">Order Summary</h2>
              <p className="text-white/60 text-xs">Review your order before confirming</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Product */}
          <div className="flex items-center gap-4 p-4 bg-[#F5F1E8] rounded-xl border border-[#4A7C59]/10">
            <div className="w-14 h-14 bg-gray-200 rounded-xl overflow-hidden flex-shrink-0">
              {product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[#2C3E2E] font-semibold text-sm truncate">{product.name}</p>
              <p className="text-[#6B7C6E] text-xs mt-0.5">Qty: {quantity} unit{quantity > 1 ? 's' : ''}</p>
            </div>
          </div>

          {/* Price breakdown */}
          <div className="space-y-2">
            {[
              { label: 'Unit Price', value: `₱${product.price.toFixed(2)}` },
              { label: 'Quantity', value: `×${quantity}` },
              { label: 'Subtotal', value: `₱${subtotal.toFixed(2)}` },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center text-sm">
                <span className="text-[#6B7C6E]">{label}</span>
                <span className="text-[#2C3E2E] font-medium">{value}</span>
              </div>
            ))}
            <div className="h-px bg-[#E8EDE8] my-2" />
            <div className="flex justify-between items-center">
              <span className="text-[#2C3E2E] font-semibold">Total</span>
              <span className="text-[#4A7C59] font-bold text-xl">₱{totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment & Delivery */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 bg-[#F5F1E8] rounded-xl border border-[#4A7C59]/10">
              <div className="flex items-center gap-2 mb-1.5">
                <CreditCard size={13} className="text-[#4A7C59]" />
                <p className="text-[#6B7C6E] text-xs font-medium uppercase tracking-wider">Payment</p>
              </div>
              <p className="text-[#2C3E2E] text-sm font-semibold">{paymentMethod === 'gcash' ? 'GCash' : 'Meet Up'}</p>
            </div>
            <div className="p-3.5 bg-[#F5F1E8] rounded-xl border border-[#4A7C59]/10">
              <div className="flex items-center gap-2 mb-1.5">
                <MapPin size={13} className="text-[#4A7C59]" />
                <p className="text-[#6B7C6E] text-xs font-medium uppercase tracking-wider">{paymentMethod === 'gcash' ? 'Delivery' : 'Pickup'}</p>
              </div>
              <p className="text-[#2C3E2E] text-sm font-semibold truncate" title={deliveryAddress}>{deliveryAddress}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button onClick={onClose}
              className="flex-1 py-3 text-[#6B7C6E] bg-white border-2 border-[#D4E8D4] rounded-xl hover:bg-[#F0F7F0] hover:border-[#4A7C59]/50 hover:text-[#4A7C59] transition-all text-sm font-semibold">
              Back
            </button>
            <button onClick={onConfirm}
              className="flex-1 py-3 bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white rounded-xl hover:opacity-90 transition-all text-sm font-semibold shadow-lg shadow-[#4A7C59]/20 flex items-center justify-center gap-2 group">
              Confirm Order
              <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}