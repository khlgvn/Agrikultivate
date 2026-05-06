import { createPortal } from 'react-dom';
import { X, CheckCircle, Truck, CreditCard, Clock, AlertCircle, MapPin, MessageCircle } from 'lucide-react';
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
  onReceive?: () => void;
  onCancel?: () => void;
  onLeaveReview?: () => void;
  onDispute?: () => void;
  isLoading?: boolean;
}

const STATUS_STEPS = ['PENDING', 'PAID', 'TO_SHIP', 'COMPLETED'];
const STATUS_INDEX: Record<string, number> = {
  'PENDING': 0, 'PAID': 1, 'TO_SHIP': 2, 'COMPLETED': 3
};

export function OrderDetailsDrawer({ 
  order, userType, onClose, onContactUser,
  onConfirm, onShip, onReceive, onCancel, onLeaveReview, onDispute, isLoading 
}: OrderDetailsDrawerProps) {
  const isFailed = order.status === 'CANCELLED' || order.status === 'FAILED';
  const isDisputed = order.status === 'DISPUTED';
  const currentStep = STATUS_INDEX[order.status] ?? -1;

  const otherPartyId = userType === 'buyer' ? order.seller_id : order.buyer_id;
  const displayAddress = order.address?.full_address || order.delivery_address || '—';

  const dateStr = new Date(order.created_at).toLocaleDateString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const StepperItem = ({ label, idx, icon: Icon }: any) => {
    const isCompleted = currentStep >= idx && !isFailed;
    const isCurrent = currentStep === idx && !isFailed;
    
    return (
      <div className="flex gap-4 relative">
        {idx !== STATUS_STEPS.length - 1 && (
          <div className={`absolute top-8 left-4.75 w-0.5 h-full -ml-px ${isCompleted && currentStep > idx ? 'bg-[#4A7C59]' : 'bg-gray-200'}`} />
        )}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 transition-colors ${
          isCompleted ? 'bg-[#4A7C59] text-white' : 'bg-gray-100 text-gray-400'
        } ${isCurrent ? 'ring-4 ring-[#4A7C59]/20' : ''}`}>
          <Icon size={18} />
        </div>
        <div className="pb-8 pt-2">
          <p className={`font-bold text-sm ${isCompleted ? 'text-[#2C3E2E]' : 'text-gray-400'}`}>{label}</p>
          {isCurrent && <p className="text-xs text-[#6B7C6E] mt-1">{dateStr}</p>}
        </div>
      </div>
    );
  };

  return createPortal(
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-9999 flex justify-end">
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl relative animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-[#F8FAF8]">
          <div>
            <p className="text-[#9BAD9B] text-xs font-mono uppercase tracking-widest mb-1">Order #{order.id.slice(0, 8)}</p>
            <h2 className="text-xl font-bold text-[#2C3E2E]">Order Details</h2>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Status Alert for Failed/Cancelled/Disputed */}
          {isFailed && (
            <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
              <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-red-800 font-bold text-sm">Order {order.status === 'CANCELLED' ? 'Cancelled' : 'Failed'}</p>
                <p className="text-red-600 text-xs mt-1">This order was cancelled and will not be fulfilled.</p>
              </div>
            </div>
          )}
          
          {isDisputed && (
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="text-orange-500 shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-orange-800 font-bold text-sm">Order Disputed</p>
                <p className="text-orange-700 text-xs mt-1">An issue has been reported for this order. Escrow is frozen until resolved via chat.</p>
              </div>
            </div>
          )}

          {/* Stepper Timeline */}
          {!isFailed && !isDisputed && (
            <div className="bg-white">
              <h3 className="text-sm font-bold text-[#2C3E2E] mb-6 uppercase tracking-wider">Tracking Timeline</h3>
              <div className="pl-2">
                <StepperItem label="Order Placed" idx={0} icon={Clock} />
                <StepperItem label="Payment Confirmed" idx={1} icon={CreditCard} />
                <StepperItem label="Shipped" idx={2} icon={Truck} />
                <StepperItem label="Order Completed" idx={3} icon={CheckCircle} />
              </div>
            </div>
          )}

          {/* Receipt / Items */}
          <div>
            <h3 className="text-sm font-bold text-[#2C3E2E] mb-4 uppercase tracking-wider">Item Summary</h3>
            <div className="bg-gray-50 border border-gray-100 rounded-2xl overflow-hidden">
              <div className="divide-y divide-gray-100">
                {order.order_items?.map(item => (
                  <div key={item.id} className="p-4 flex gap-4 bg-white">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                      <ImageWithFallback src={item.product?.image || ''} alt={item.product?.name || ''} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-[#2C3E2E] text-sm line-clamp-1">{item.product?.name}</h4>
                      <p className="text-xs text-[#6B7C6E] mt-1">{item.quantity} × ₱{item.unit_price.toFixed(2)}</p>
                    </div>
                    <div className="font-black text-[#4A7C59] text-sm">
                      ₱{(item.quantity * item.unit_price).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-4 bg-[#F8FAF8] border-t border-gray-100 flex justify-between items-center">
                <span className="text-gray-500 font-medium text-sm">Total Amount</span>
                <span className="text-xl font-black text-[#2C3E2E]">₱{order.total_amount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Logistics Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
              <div className="flex items-center gap-2 text-[#9BAD9B] mb-2">
                <CreditCard size={16} />
                <span className="text-xs font-bold uppercase">Payment</span>
              </div>
              <p className="font-semibold text-[#2C3E2E] text-sm">{order.payment_method === 'gcash' ? 'GCash' : 'Cash on Delivery (COD)'}</p>
            </div>
            
            <div className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
              <div className="flex items-center gap-2 text-[#9BAD9B] mb-2">
                <MapPin size={16} />
                <span className="text-xs font-bold uppercase">Delivery</span>
              </div>
              <p className="font-semibold text-[#2C3E2E] text-sm line-clamp-2">{displayAddress}</p>
            </div>
            
            {order.payment_method === 'GCash' && order.payment_receipt_url && (
              <div className="col-span-2 p-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 text-[#9BAD9B] mb-2">
                  <CreditCard size={16} />
                  <span className="text-xs font-bold uppercase">Payment Receipt</span>
                </div>
                <div className="mt-3 bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                  <a href={order.payment_receipt_url} target="_blank" rel="noopener noreferrer" className="block w-full">
                    <img src={order.payment_receipt_url} alt="Payment Receipt" className="w-full max-h-64 object-contain hover:opacity-90 transition-opacity" />
                  </a>
                </div>
                <p className="text-xs text-center mt-2 text-gray-500 font-medium">Click image to view full size</p>
              </div>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-100 bg-white">
          <div className="flex gap-3 mb-4">
            <button 
              onClick={() => onContactUser(otherPartyId)}
              className="w-full py-3 border border-[#D4E8D4] text-[#4A7C59] font-bold text-sm rounded-xl hover:bg-[#F0F7F0] transition-colors flex items-center justify-center gap-2"
            >
              <MessageCircle size={16} />
              Chat with {userType === 'buyer' ? 'Seller' : 'Buyer'}
            </button>
          </div>

          <div className="flex gap-3">
            {userType === 'buyer' && order.status === 'TO_SHIP' && onReceive && (
              <button onClick={onReceive} disabled={isLoading} className="flex-1 py-3 bg-linear-to-r from-[#4A7C59] to-[#7FB069] text-white font-bold text-sm rounded-xl hover:shadow-lg transition-all flex justify-center items-center gap-2">
                <CheckCircle size={16} /> Order Received
              </button>
            )}
            {userType === 'buyer' && order.status === 'COMPLETED' && (
              <div className="flex flex-1 gap-2">
                {onLeaveReview && (
                  <button onClick={onLeaveReview} className="flex-1 py-3 bg-[#E8C547] text-[#2C3E2E] font-bold text-sm rounded-xl hover:bg-[#F4D14E] transition-all flex justify-center items-center gap-2">
                    Leave Review
                  </button>
                )}
                {onDispute && (
                  <button onClick={onDispute} disabled={isLoading} className="flex-1 py-3 bg-red-50 text-red-600 font-bold text-sm rounded-xl hover:bg-red-100 transition-all flex justify-center items-center gap-2">
                    Report Issue
                  </button>
                )}
              </div>
            )}
            {userType === 'seller' && order.status === 'PENDING' && onConfirm && (
              <button onClick={onConfirm} disabled={isLoading} className="flex-1 py-3 bg-[#4A7C59] text-white font-bold text-sm rounded-xl hover:bg-[#3d664a] transition-all flex justify-center items-center gap-2">
                <CheckCircle size={16} /> Confirm Payment
              </button>
            )}
            {userType === 'seller' && order.status === 'PAID' && onShip && (
              <button onClick={onShip} disabled={isLoading} className="flex-1 py-3 bg-[#4A7C59] text-white font-bold text-sm rounded-xl hover:bg-[#3d664a] transition-all flex justify-center items-center gap-2">
                <Truck size={16} /> Mark as Shipped
              </button>
            )}
            
            {(order.status === 'PENDING' || order.status === 'PAID') && onCancel && (
              <button onClick={onCancel} disabled={isLoading} className="py-3 px-6 bg-red-50 text-red-600 font-bold text-sm rounded-xl hover:bg-red-100 transition-all flex justify-center items-center gap-2">
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
