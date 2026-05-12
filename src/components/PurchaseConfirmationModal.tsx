import { CheckCircle, Package, MapPin, CreditCard, X, Smartphone } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PurchaseDetails {
  product: {
    id: string;
    name: string;
    image: string;
    price: number;
  };
  quantity: number;
  paymentMethod: 'gcash' | 'cod';
  deliveryAddress: string;
  totalAmount: number;
  orderId?: string;
}

interface PurchaseConfirmationModalProps {
  purchaseDetails: PurchaseDetails;
  onClose: () => void;
  onViewOrders?: () => void;
}

export function PurchaseConfirmationModal({ 
  purchaseDetails, 
  onClose,
  onViewOrders 
}: PurchaseConfirmationModalProps) {
  const orderNumber = purchaseDetails.orderId
    ? `#${purchaseDetails.orderId.slice(0, 8).toUpperCase()}`
    : `#${Date.now().toString().slice(-8)}`;
  
  const estimatedDelivery = '3-5 business days';

  const handleBackgroundClick = () => {
    if (onViewOrders) onViewOrders();
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-70 p-4 cursor-pointer animate-in fade-in duration-300"
      onClick={handleBackgroundClick}
    >
      <div 
        className="bg-white rounded-4xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl scale-in cursor-default border-2 border-[#F0F7F0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#4A7C59] px-8 py-6 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/30">
              <CheckCircle size={24} />
            </div>
            <div>
              <h2 className="text-white font-black text-xl leading-tight">Order Confirmed</h2>
              <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Harvest Securely Placed</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-xl flex items-center justify-center transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
          <div className="flex items-center gap-6 p-6 bg-[#F0F7F0] border-2 border-[#D4E8D4] rounded-3xl mb-8 shadow-sm">
            <div className="w-16 h-16 bg-[#4A7C59] rounded-2xl flex items-center justify-center shrink-0 shadow-lg border-2 border-white">
              <CheckCircle size={32} className="text-white" />
            </div>
            <div>
              <h3 className="text-[#2C3E2E] font-black text-lg">Thank you for your order!</h3>
              <p className="text-[#4A7C59] text-sm font-bold">Your purchase directly supports our local farmers.</p>
            </div>
          </div>

          <div className="text-center mb-8 p-8 bg-[#F8FBF8] border-2 border-[#F0F7F0] rounded-4xl">
            <p className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-[0.2em] mb-3">Order Reference</p>
            <p className="text-[#4A7C59] font-black text-3xl tracking-tight bg-white px-8 py-4 rounded-2xl inline-block shadow-lg border-2 border-[#F0F7F0]">{orderNumber}</p>
            <p className="text-[#9BAD9B] text-xs font-bold mt-4 uppercase tracking-wider">Keep this code for tracking your delivery</p>
          </div>

          <div className="mb-8 p-6 border-2 border-[#F0F7F0] rounded-3xl bg-white group transition-all">
            <div className="flex gap-6">
              <div className="w-28 h-28 rounded-2xl overflow-hidden bg-[#F8FBF8] shrink-0 border-2 border-[#F0F7F0]">
                <ImageWithFallback src={purchaseDetails.product.image} alt={purchaseDetails.product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <h3 className="text-[#2C3E2E] font-black mb-1 text-xl tracking-tight">{purchaseDetails.product.name}</h3>
                <p className="text-[#6B7C6E] text-xs font-bold uppercase tracking-widest mb-4">Quantity: {purchaseDetails.quantity}</p>
                <p className="text-[#4A7C59] font-black text-2xl tracking-tighter">₱{(purchaseDetails.product.price * purchaseDetails.quantity).toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="flex items-start gap-4 p-5 bg-[#F8FAF8] border-2 border-[#F0F7F0] rounded-3xl">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-[#E8EDE8]">
                <CreditCard size={20} className="text-[#4A7C59]" />
              </div>
              <div>
                <p className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-wider mb-1">Payment</p>
                <p className="text-[#2C3E2E] font-black text-sm">{purchaseDetails.paymentMethod === 'gcash' ? 'GCash' : 'Cash on Delivery'}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 bg-[#F8FAF8] border-2 border-[#F0F7F0] rounded-3xl">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-[#E8EDE8]">
                <MapPin size={20} className="text-[#4A7C59]" />
              </div>
              <div>
                <p className="text-[#6B7C6E] text-[10px] font-black uppercase tracking-wider mb-1">Delivery Address</p>
                <p className="text-[#2C3E2E] font-black text-sm line-clamp-1">{purchaseDetails.deliveryAddress}</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#FDF8E6] border-2 border-[#F4E094] rounded-3xl shadow-sm">
            <p className="text-[#2C3E2E] text-sm font-black mb-4 flex items-center gap-2 uppercase tracking-wider"><Smartphone size={18} className="text-[#E8C547]"/> What's Next?</p>
            <ul className="text-[#6B5A24] text-xs space-y-3 font-bold uppercase tracking-wide">
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-[#E8C547] rounded-full" /> {purchaseDetails.paymentMethod === 'gcash' ? 'Scan the GCash QR shown in the payment step' : 'Prepare exact cash for delivery'}</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-[#E8C547] rounded-full" /> Track status in "My Orders"</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-[#E8C547] rounded-full" /> Expect delivery in {estimatedDelivery}</li>
            </ul>
          </div>
        </div>

        <div className="border-t-2 border-[#F0F7F0] bg-[#F8FAF8] p-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <button onClick={onClose} className="flex-1 py-5 bg-white border-4 border-[#F0F7F0] text-[#9BAD9B] font-black rounded-3xl hover:text-[#2C3E2E] hover:border-[#4A7C59]/30 transition-all text-sm uppercase tracking-[0.2em]">
              Marketplace
            </button>
            <button onClick={() => { if (onViewOrders) onViewOrders(); onClose(); }} className="flex-1 py-5 bg-[#4A7C59] text-white font-black rounded-3xl hover:bg-[#7FB069] transition-all flex items-center justify-center gap-3 text-sm uppercase tracking-[0.2em] shadow-xl shadow-[#4A7C59]/20">
              <Package size={20} />
              My Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}