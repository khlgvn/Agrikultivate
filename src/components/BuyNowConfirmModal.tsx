import { ShoppingCart, CreditCard, MapPin, ArrowRight } from 'lucide-react';

interface BuyNowConfirmModalProps {
  product: { name: string; price: number; image: string };
  quantity: number;
  totalAmount: number;
  paymentMethod: 'gcash' | 'cod';
  deliveryAddress: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function BuyNowConfirmModal({ product, quantity, totalAmount, paymentMethod, deliveryAddress, onConfirm, onClose }: BuyNowConfirmModalProps) {
  const subtotal = product.price * quantity;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-[32px] w-full max-w-md shadow-2xl border-2 border-[#F0F7F0] overflow-hidden scale-in">

        <div className="bg-[#4A7C59] px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30">
              <ShoppingCart size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-white font-black text-lg">Order Summary</h2>
              <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Final Review</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="flex items-center gap-4 p-4 bg-[#F8FBF8] rounded-2xl border-2 border-[#F0F7F0]">
            <div className="w-16 h-16 bg-white rounded-xl overflow-hidden flex-shrink-0 border border-[#E8EDE8]">
              {product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[#2C3E2E] font-black text-base truncate tracking-tight">{product.name}</p>
              <p className="text-[#6B7C6E] text-xs font-bold mt-1 uppercase tracking-wider">Quantity: {quantity}</p>
            </div>
          </div>

          <div className="space-y-3 bg-[#F8FAF8] p-6 rounded-[24px] border-2 border-[#F0F7F0]">
            {[
              { label: 'Subtotal', value: `₱${subtotal.toLocaleString()}` },
              { label: 'Delivery Fee', value: 'FREE' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center">
                <span className="text-[#6B7C6E] text-xs font-black uppercase tracking-widest">{label}</span>
                <span className="text-[#2C3E2E] font-bold text-sm">{value}</span>
              </div>
            ))}
            <div className="h-0.5 bg-[#E8EDE8] my-4" />
            <div className="flex justify-between items-center">
              <span className="text-[#2C3E2E] font-black text-sm uppercase tracking-[0.2em]">Total</span>
              <span className="text-[#4A7C59] font-black text-3xl tracking-tighter">₱{totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded-2xl border-2 border-[#F0F7F0]">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard size={14} className="text-[#4A7C59]" />
                <p className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-wider">Payment</p>
              </div>
              <p className="text-[#2C3E2E] text-sm font-black tracking-tight">{paymentMethod === 'gcash' ? 'GCash' : 'COD'}</p>
            </div>
            <div className="p-4 bg-white rounded-2xl border-2 border-[#F0F7F0]">
              <div className="flex items-center gap-2 mb-2">
                <MapPin size={14} className="text-[#4A7C59]" />
                <p className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-wider">Delivery</p>
              </div>
              <p className="text-[#2C3E2E] text-sm font-black truncate tracking-tight" title={deliveryAddress}>{deliveryAddress}</p>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button onClick={onClose}
              className="flex-1 py-4 text-[#9BAD9B] bg-white border-2 border-[#F0F7F0] rounded-2xl hover:bg-[#F8FBF8] hover:text-[#2C3E2E] transition-all font-black text-sm uppercase tracking-widest">
              Back
            </button>
            <button onClick={onConfirm}
              className="flex-2 py-4 bg-[#4A7C59] text-white rounded-2xl hover:bg-[#7FB069] transition-all font-black text-sm uppercase tracking-widest shadow-xl shadow-[#4A7C59]/20 flex items-center justify-center gap-3 group">
              Confirm Order
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}