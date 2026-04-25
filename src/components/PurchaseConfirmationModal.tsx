import { CheckCircle, Package, MapPin, CreditCard, Calendar, X, Smartphone } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PurchaseDetails {
  product: {
    id: string;
    name: string;
    image: string;
    price: number;
  };
  quantity: number;
  paymentMethod: 'gcash' | 'meetup';
  deliveryAddress: string;
  totalAmount: number;
  orderId?: string; // real UUID from server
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
  const estimatedDelivery = purchaseDetails.paymentMethod === 'gcash' 
    ? '3-5 business days' 
    : 'Coordinated with seller';

  const handleBackgroundClick = () => {
    if (onViewOrders) {
      onViewOrders();
    }
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-[70] p-4 cursor-pointer"
      onClick={handleBackgroundClick}
    >
      <div 
        className="bg-[#F8FAF8] rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl modal-enter cursor-default border border-[#D4E8D4]/50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div className="bg-gradient-to-r from-[#2C3E2E] to-[#4A7C59] px-6 py-4 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
              <CheckCircle size={16} className="text-white" />
            </div>
            <div>
              <h2 className="text-white font-semibold text-[15px] leading-tight">
                Order Confirmed
              </h2>
              <p className="text-white/60 text-xs">Thank you for your purchase</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm hover:bg-[#F0F7F0] transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
          >
            <X size={17} className="text-[#4A7C59]" />
          </button>
        </div>

        {/* ── Order Details ── */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 bg-white">
          {/* Success Banner */}
          <div className="flex items-center gap-4 p-4 bg-[#F0F7F0] border border-[#D4E8D4] rounded-2xl mb-6 shadow-sm">
            <div className="w-12 h-12 bg-[#4A7C59] rounded-xl flex items-center justify-center shrink-0 shadow-sm">
              <CheckCircle size={24} className="text-white" />
            </div>
            <div>
              <h3 className="text-[#2C3E2E] font-bold text-base">Order Placed Successfully!</h3>
              <p className="text-[#6B7C6E] text-xs mt-0.5">Your order has been recorded in our system.</p>
            </div>
          </div>
          {/* Order Number */}
          <div className="text-center mb-6 p-5 bg-[#F8FBF8] border border-[#D4E8D4]/50 rounded-2xl">
            <p className="text-[#6B7C6E] text-xs font-bold uppercase tracking-widest mb-2">Order Reference</p>
            <p className="text-[#4A7C59] font-mono text-xl font-bold tracking-tight bg-white px-4 py-2 rounded-xl inline-block shadow-sm border border-[#D4E8D4]">{orderNumber}</p>
            <p className="text-[#9BAD9B] text-xs mt-3">Keep this for your records — the seller will use this to identify your order</p>
          </div>

          {/* Product Info */}
          <div className="mb-6 p-5 border border-[#E8EDE8] rounded-2xl bg-white shadow-sm">
            <div className="flex gap-5">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#F0F5F0] flex-shrink-0 border border-[#E8EDE8]">
                <ImageWithFallback
                  src={purchaseDetails.product.image}
                  alt={purchaseDetails.product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 flex flex-col justify-center">
                <h3 className="text-[#2C3E2E] font-bold mb-1 text-base">{purchaseDetails.product.name}</h3>
                <p className="text-[#6B7C6E] text-sm mb-3">Quantity: <span className="font-semibold text-[#2C3E2E]">{purchaseDetails.quantity}</span></p>
                <p className="text-[#4A7C59] font-black text-lg">₱{purchaseDetails.product.price.toFixed(2)} <span className="text-[#9BAD9B] font-medium text-sm ml-1">× {purchaseDetails.quantity}</span></p>
              </div>
            </div>
          </div>

          {/* Order Information */}
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-4 p-4 bg-[#F8FAF8] border border-[#E8EDE8] rounded-xl hover:border-[#D4E8D4] transition-colors">
              <div className="w-10 h-10 bg-white border border-[#D4E8D4] rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                <CreditCard size={18} className="text-[#4A7C59]" />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-[#6B7C6E] text-xs font-bold uppercase tracking-wide mb-1">Payment Method</p>
                <p className="text-[#2C3E2E] font-semibold text-sm">
                  {purchaseDetails.paymentMethod === 'gcash' ? 'GCash (Online Payment)' : 'Meet Up (Cash on Delivery)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-[#F8FAF8] border border-[#E8EDE8] rounded-xl hover:border-[#D4E8D4] transition-colors">
              <div className="w-10 h-10 bg-white border border-[#D4E8D4] rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                <MapPin size={18} className="text-[#4A7C59]" />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-[#6B7C6E] text-xs font-bold uppercase tracking-wide mb-1">Delivery Address</p>
                <p className="text-[#2C3E2E] font-semibold text-sm">{purchaseDetails.deliveryAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-[#F8FAF8] border border-[#E8EDE8] rounded-xl hover:border-[#D4E8D4] transition-colors">
              <div className="w-10 h-10 bg-white border border-[#D4E8D4] rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                <Calendar size={18} className="text-[#4A7C59]" />
              </div>
              <div className="flex-1 pt-0.5">
                <p className="text-[#6B7C6E] text-xs font-bold uppercase tracking-wide mb-1">Estimated Delivery</p>
                <p className="text-[#2C3E2E] font-semibold text-sm">{estimatedDelivery}</p>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          {purchaseDetails.paymentMethod === 'gcash' && (
            <div className="p-5 bg-[#E8F4E8] border border-[#A8D5BA] rounded-xl mb-6 shadow-sm">
              <p className="text-[#2C3E2E] text-sm font-bold mb-3 flex items-center gap-2"><Smartphone size={16} className="text-[#4A7C59]"/> Next Steps for GCash Payment:</p>
              <ol className="text-[#4A6250] text-sm space-y-2 ml-5 list-decimal font-medium">
                <li>Check your email for GCash payment instructions</li>
                <li>Complete payment within 24 hours</li>
                <li>Your order will be processed after payment confirmation</li>
              </ol>
            </div>
          )}

          {purchaseDetails.paymentMethod === 'meetup' && (
            <div className="p-5 bg-[#FFF9E6] border border-[#F4E094] rounded-xl mb-6 shadow-sm">
              <p className="text-[#2C3E2E] text-sm font-bold mb-3 flex items-center gap-2"><MapPin size={16} className="text-[#E8C547]"/> Next Steps for Meet Up:</p>
              <ol className="text-[#6B5A24] text-sm space-y-2 ml-5 list-decimal font-medium">
                <li>Seller will contact you to arrange meet-up details</li>
                <li>Check your notifications for seller messages</li>
                <li>Bring exact cash amount when meeting</li>
              </ol>
            </div>
          )}
        </div>

        {/* ── Footer Actions ── */}
        <div className="border-t border-[#E8EDE8] bg-[#F8FAF8] p-6">
          <div className="flex items-center justify-between mb-5 bg-white p-4 rounded-xl border border-[#D4E8D4] shadow-sm">
            <span className="text-[#6B7C6E] font-bold uppercase tracking-wide text-xs">Total Amount Paid</span>
            <span className="text-[#4A7C59] text-2xl font-black tracking-tight">₱{purchaseDetails.totalAmount.toFixed(2)}</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3.5 bg-white border-2 border-[#D4E8D4] text-[#6B7C6E] font-bold rounded-xl hover:bg-[#F0F7F0] hover:text-[#4A7C59] hover:border-[#4A7C59]/40 transition-all focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/20"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => {
                if (onViewOrders) onViewOrders();
                onClose();
              }}
              className="flex-1 px-6 py-3.5 bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white font-bold rounded-xl hover:shadow-lg hover:shadow-[#4A7C59]/20 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/40"
            >
              <Package size={18} />
              View My Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}