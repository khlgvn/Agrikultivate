import { createPortal } from 'react-dom';
import { X, CheckCircle, Truck, CreditCard, Clock, AlertCircle, MapPin, MessageCircle, Star, Loader2 } from 'lucide-react';
import { Purchase } from '../context/ProductContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface OrderDetailsDrawerProps {
  order: Purchase;
  userType: 'buyer' | 'seller';
  onClose: () => void;
  onContactUser: (userId: string) => void;
  // Action handlers
  onConfirm?: () => void;
  onShip?: () => void;
  onShipCod?: () => void;
  onReceive?: () => void;
  onCancel?: () => void;
  onLeaveReview?: () => void;
  onDispute?: () => void;
  isLoading?: boolean;
}


export function OrderDetailsDrawer({
  order, userType, onClose, onContactUser,
  onConfirm, onShip, onShipCod, onReceive, onCancel, onLeaveReview, onDispute, isLoading
}: OrderDetailsDrawerProps) {
  const isFailed = order.status === 'CANCELLED' || order.status === 'FAILED';
  const isDisputed = order.status === 'DISPUTED';
  const normalizedPaymentMethod = (order.payment_method || '').toLowerCase();
  const isGcashPayment = normalizedPaymentMethod === 'gcash';
  const isCodPayment = !isGcashPayment;
  const hasReceipt = isGcashPayment && !!order.payment_receipt_url;

  // COD: PENDING → TO_SHIP → COMPLETED (3 steps, no PAID)
  // GCash: PENDING → PAID → TO_SHIP → COMPLETED (4 steps)
  const COD_STEPS = ['PENDING', 'TO_SHIP', 'COMPLETED'];
  const COD_STATUS_INDEX: Record<string, number> = { 'PENDING': 0, 'TO_SHIP': 1, 'COMPLETED': 2 };
  const GCASH_STEPS = ['PENDING', 'PAID', 'TO_SHIP', 'COMPLETED'];
  const GCASH_STATUS_INDEX: Record<string, number> = { 'PENDING': 0, 'PAID': 1, 'TO_SHIP': 2, 'COMPLETED': 3 };

  const activeSteps = isCodPayment ? COD_STEPS : GCASH_STEPS;
  const activeIndex = isCodPayment ? COD_STATUS_INDEX : GCASH_STATUS_INDEX;
  const currentStep = activeIndex[order.status] ?? -1;

  const otherPartyId = userType === 'buyer' ? order.seller_id : order.buyer_id;
  const displayAddress = order.address?.full_address || order.delivery_address || '—';
  const cancelledByLabel = order.cancelled_by
    ? (order.cancelled_by === order.buyer_id ? 'Buyer' : order.cancelled_by === order.seller_id ? 'Seller' : 'User')
    : null;
  const cancellationReason = order.cancellation_reason?.trim();

  const dateStr = new Date(order.created_at).toLocaleDateString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const StepperItem = ({ label, idx, icon: Icon }: any) => {
    const isCompleted = currentStep >= idx && !isFailed;
    const isCurrent = currentStep === idx && !isFailed;

    return (
      <div className="flex-1 flex flex-col items-center group relative">
        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 z-10 transition-all duration-500 ${
          isCompleted ? 'bg-[#4A7C59] text-white shadow-lg shadow-[#4A7C59]/20 scale-110' : 'bg-[#F8FAF8] text-[#D4E8D4] border-2 border-[#F0F7F0]'
        } ${isCurrent ? 'animate-pulse ring-4 ring-[#4A7C59]/10' : ''}`}>
          <Icon size={18} className={isCurrent ? 'animate-bounce-slow' : ''} />
        </div>
        <p className={`mt-3 text-[10px] font-black uppercase tracking-widest text-center transition-colors ${isCompleted ? 'text-[#2C3E2E]' : 'text-[#9BAD9B]'}`}>
          {label}
        </p>
        {idx < activeSteps.length - 1 && (
          <div className={`absolute top-5 left-1/2 w-full h-0.5 -z-0 transition-colors duration-700 ${currentStep > idx ? 'bg-[#4A7C59]' : 'bg-[#F0F7F0]'}`} />
        )}
      </div>
    );
  };

  return createPortal(
    <div className="fixed inset-0 bg-[#2C3E2E]/40 backdrop-blur-md z-9999 flex justify-end animate-in fade-in duration-500">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="bg-[#F5F7F5] w-full max-w-lg h-full flex flex-col shadow-2xl relative animate-in slide-in-from-right duration-500 ease-out border-l border-white/20">

        {/* Top Header */}
        <div className="bg-[#2C3E2E] p-8 flex items-center justify-between shadow-lg relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-[#4A7C59] text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest">Receipt</span>
              <p className="text-white/40 text-[10px] font-mono tracking-widest uppercase">#{order.id.slice(0, 8)}</p>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Order Details</h2>
          </div>
          <button
            onClick={onClose}
            className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white/10 border border-white/10 text-white hover:bg-white hover:text-[#2C3E2E] transition-all group active:scale-95"
          >
            <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-8 space-y-8">

            {/* Status Info */}
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-[#F0F7F0] overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#4A7C59]/5 rounded-bl-[100px] -mr-8 -mt-8" />

              <div className="relative z-10">
                <h3 className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-[0.2em] mb-6">Delivery Progress</h3>

                {isFailed || isDisputed ? (
                  <div className={`p-6 rounded-2xl flex items-start gap-4 ${isFailed ? 'bg-red-50 border-2 border-red-100' : 'bg-orange-50 border-2 border-orange-100'}`}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isFailed ? 'bg-white text-red-500 shadow-sm' : 'bg-white text-orange-500 shadow-sm'}`}>
                      <AlertCircle size={24} />
                    </div>
                    <div>
                      <p className={`font-black text-base ${isFailed ? 'text-red-700' : 'text-orange-700'}`}>
                        Order {order.status === 'CANCELLED' ? 'Cancelled' : isDisputed ? 'Under Dispute' : 'Failed'}
                      </p>
                      <p className={`text-sm font-medium mt-1 leading-relaxed ${isFailed ? 'text-red-500' : 'text-orange-600'}`}>
                        {isFailed ? 'This transaction has been terminated and will not proceed further.' : 'A dispute has been filed. Our team is reviewing the transaction details.'}
                      </p>
                      {order.status === 'CANCELLED' && (cancellationReason || cancelledByLabel) && (
                        <div className="mt-4 rounded-2xl border border-red-100 bg-white/70 px-4 py-3">
                          {cancelledByLabel && (
                            <p className="text-[10px] font-black uppercase tracking-widest text-red-600">Cancelled by {cancelledByLabel}</p>
                          )}
                          {cancellationReason && (
                            <p className="text-sm font-semibold text-red-700 mt-2">{cancellationReason}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : isCodPayment ? (
                  // COD stepper: Placed → Shipped → Received
                  <>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-100">COD — Pay on Delivery</span>
                    </div>
                    <div className="flex justify-between relative">
                      <StepperItem label="Placed" idx={0} icon={Clock} />
                      <StepperItem label="Shipped" idx={1} icon={Truck} />
                      <StepperItem label="Received" idx={2} icon={CheckCircle} />
                    </div>
                  </>
                ) : (
                  // GCash stepper: Placed → Paid → In Transit → Done
                  <>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-lg bg-[#007DFE]/5 text-[#007DFE] border border-[#007DFE]/10">GCash — Pay First</span>
                    </div>
                    <div className="flex justify-between relative">
                      <StepperItem label="Placed" idx={0} icon={Clock} />
                      <StepperItem label="Paid" idx={1} icon={CreditCard} />
                      <StepperItem label="In Transit" idx={2} icon={Truck} />
                      <StepperItem label="Done" idx={3} icon={CheckCircle} />
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Receipt Summary Card */}
            <div className="bg-white rounded-[32px] shadow-sm border border-[#F0F7F0] overflow-hidden">
              <div className="px-8 py-6 bg-[#F8FAF8] border-b border-[#F0F7F0] flex items-center justify-between">
                <h3 className="text-[#2C3E2E] font-black text-sm tracking-tight uppercase tracking-widest">Purchase Summary</h3>
                <span className="text-[#9BAD9B] text-[10px] font-black uppercase">{dateStr}</span>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  {order.order_items?.map(item => (
                    <div key={item.id} className="flex gap-5 group">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#F5F7F5] shrink-0 border border-[#F0F7F0] transition-transform group-hover:scale-105">
                        <ImageWithFallback src={item.product?.image || ''} alt={item.product?.name || ''} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 py-1">
                        <h4 className="font-black text-[#2C3E2E] text-sm group-hover:text-[#4A7C59] transition-colors">{item.product?.name}</h4>
                        <p className="text-[11px] font-bold text-[#9BAD9B] mt-1 tracking-widest uppercase">Qty: {item.quantity} × ₱{item.unit_price.toFixed(2)}</p>
                      </div>
                      <div className="font-black text-[#2C3E2E] text-sm py-1">
                        ₱{(item.quantity * item.unit_price).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t-2 border-dashed border-[#F0F7F0] space-y-4">
                  <div className="flex justify-between text-xs font-bold text-[#6B7C6E]">
                    <span className="uppercase tracking-widest">Subtotal</span>
                    <span>₱{order.total_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-[#6B7C6E]">
                    <span className="uppercase tracking-widest">Delivery Fee</span>
                    <span className="text-[#4A7C59]">FREE</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-[#2C3E2E] font-black text-sm uppercase tracking-[0.2em]">Total</span>
                    <span className="text-3xl font-black text-[#4A7C59] tracking-tighter">₱{order.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-3xl p-6 border border-[#F0F7F0] shadow-sm">
                <div className="flex items-center gap-2 text-[#9BAD9B] mb-4">
                  <CreditCard size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Payment</span>
                </div>
                <p className="font-black text-[#2C3E2E] text-sm">{isGcashPayment ? 'GCash Transfer' : 'Cash on Delivery'}</p>
                <div className={`mt-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${isGcashPayment ? 'bg-[#007DFE]/5 text-[#007DFE]' : 'bg-amber-50 text-amber-700'}`}>
                  <div className={`w-1 h-1 rounded-full ${isGcashPayment ? 'bg-[#007DFE]' : 'bg-amber-600'}`} />
                  {order.status === 'PENDING' ? 'Awaiting Verification' : 'Payment Verified'}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-[#F0F7F0] shadow-sm">
                <div className="flex items-center gap-2 text-[#9BAD9B] mb-4">
                  <MapPin size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Delivery</span>
                </div>
                <p className="font-black text-[#2C3E2E] text-sm line-clamp-2 leading-relaxed">{displayAddress}</p>
              </div>
            </div>

            {/* Receipt Preview if GCash */}
            {hasReceipt && (
              <div className="bg-white rounded-[32px] p-8 border border-[#F0F7F0] shadow-sm group">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-[#9BAD9B]">
                    <CreditCard size={14} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Transfer Receipt</span>
                  </div>
                  <a href={order.payment_receipt_url || undefined} target="_blank" rel="noopener noreferrer" className="text-[#4A7C59] text-[10px] font-black uppercase tracking-widest hover:underline">Download</a>
                </div>
                <div className="aspect-[3/4] bg-[#F8FAF8] rounded-2xl overflow-hidden border-2 border-[#F0F7F0] relative">
                  <img src={order.payment_receipt_url || undefined} alt="Payment Receipt" className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                    <a href={order.payment_receipt_url || undefined} target="_blank" rel="noopener noreferrer" className="bg-white text-[#2C3E2E] px-6 py-3 rounded-xl font-black text-xs shadow-2xl hover:scale-105 transition-transform">
                      View Full Image
                    </a>
                  </div>
                </div>
                <p className="text-[#9BAD9B] text-[10px] font-bold text-center mt-4 italic tracking-wide">Please verify the Reference Number in your GCash App</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-8 border-t border-[#F0F7F0] bg-white shadow-2xl relative z-10">
          <div className="grid grid-cols-1 gap-4">
            {userType === 'buyer' && order.status === 'TO_SHIP' && onReceive && (
              <button
                onClick={onReceive}
                disabled={isLoading}
                className="w-full py-4 bg-[#4A7C59] text-white font-black text-sm rounded-2xl hover:bg-[#7FB069] shadow-xl shadow-[#4A7C59]/20 transition-all flex justify-center items-center gap-3 active:scale-95 disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                Confirm Order Received
              </button>
            )}

            {userType === 'buyer' && order.status === 'COMPLETED' && (
              <div className="grid grid-cols-2 gap-4">
                {onLeaveReview && (
                  <button onClick={onLeaveReview} className="py-4 bg-[#E8C547] text-[#2C3E2E] font-black text-sm rounded-2xl hover:bg-[#F4D14E] shadow-xl shadow-[#E8C547]/20 transition-all flex justify-center items-center gap-3 active:scale-95">
                    <Star size={18} className="fill-[#2C3E2E]" /> Leave Review
                  </button>
                )}
                {onDispute && (
                  <button onClick={onDispute} disabled={isLoading} className="py-4 bg-white border-2 border-red-100 text-red-500 font-black text-sm rounded-2xl hover:bg-red-50 transition-all flex justify-center items-center gap-3 active:scale-95">
                    Report Issue
                  </button>
                )}
              </div>
            )}

            {/* Seller actions */}
            {userType === 'seller' && order.status === 'PENDING' && isCodPayment && onShipCod && (
              <button
                onClick={onShipCod}
                disabled={isLoading}
                className="w-full py-4 bg-[#4A7C59] text-white font-black text-sm rounded-2xl hover:bg-[#3D6649] shadow-xl shadow-[#4A7C59]/20 transition-all flex justify-center items-center gap-3 active:scale-95 disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Truck size={18} />}
                Ship Order (COD — Collect on Delivery)
              </button>
            )}

            {userType === 'seller' && order.status === 'PENDING' && isGcashPayment && onConfirm && (
              <button
                onClick={onConfirm}
                disabled={isLoading}
                className="w-full py-4 bg-[#4A7C59] text-white font-black text-sm rounded-2xl hover:bg-[#3D6649] shadow-xl shadow-[#4A7C59]/20 transition-all flex justify-center items-center gap-3 active:scale-95 disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                Approve GCash Transfer
              </button>
            )}

            {userType === 'seller' && order.status === 'PAID' && onShip && (
              <button
                onClick={onShip}
                disabled={isLoading}
                className="w-full py-4 bg-[#4A7C59] text-white font-black text-sm rounded-2xl hover:bg-[#3D6649] shadow-xl shadow-[#4A7C59]/20 transition-all flex justify-center items-center gap-3 active:scale-95 disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Truck size={18} />}
                Mark as Handed Over / Shipped
              </button>
            )}

            <div className="flex gap-4">
              <button
                onClick={() => onContactUser(otherPartyId)}
                className="flex-1 py-4 bg-[#F8FAF8] border-2 border-[#F0F7F0] text-[#2C3E2E] font-black text-sm rounded-2xl hover:bg-white hover:border-[#4A7C59] transition-all flex items-center justify-center gap-3 group active:scale-95"
              >
                <MessageCircle size={18} className="text-[#4A7C59] group-hover:scale-110 transition-transform" />
                Chat with {userType === 'buyer' ? 'Seller' : 'Buyer'}
              </button>

              {/* GCash: can cancel PENDING or PAID; COD: can cancel PENDING or TO_SHIP (not yet paid) */}
              {((isGcashPayment && (order.status === 'PENDING' || order.status === 'PAID'))
                || (isCodPayment && (order.status === 'PENDING' || order.status === 'TO_SHIP')))
                && onCancel && (
                <button
                  onClick={onCancel}
                  disabled={isLoading}
                  className="px-8 py-4 bg-white border-2 border-red-50 text-red-500 font-black text-sm rounded-2xl hover:bg-red-50 hover:border-red-100 transition-all active:scale-95 disabled:opacity-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
