import { CheckCircle, Package, MapPin, CreditCard, Calendar, X } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PurchaseDetails {
  product: {
    id: number;
    name: string;
    image: string;
    price: number;
  };
  quantity: number;
  paymentMethod: 'gcash' | 'meetup';
  deliveryAddress: string;
  totalAmount: number;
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
  const orderNumber = `ORD-${Date.now().toString().slice(-8)}`;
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
      className="fixed inset-0 bg-white bg-opacity-10 backdrop-blur-md flex items-center justify-center z-50 p-4 cursor-pointer"
      onClick={handleBackgroundClick}
    >
      <div 
        className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl cursor-pointer"
        onClick={handleBackgroundClick}
      >
        {/* Success Header */}
        <div className="bg-gradient-to-r from-[#2ECC71] to-[#27ae60] px-8 py-10 text-white text-center relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center hover:bg-opacity-30 transition-colors"
          >
            <X size={18} />
          </button>
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={48} className="text-[#2ECC71]" />
          </div>
          <h2 className="text-white mb-2">Order Placed Successfully!</h2>
          <p className="text-white text-opacity-90">Thank you for your purchase</p>
        </div>

        {/* Order Details */}
        <div className="p-8">
          {/* Order Number */}
          <div className="text-center mb-6 p-4 bg-gray-50 rounded-xl">
            <p className="text-gray-600 text-sm mb-1">Order Number</p>
            <p className="text-gray-900">{orderNumber}</p>
          </div>

          {/* Product Info */}
          <div className="mb-6 p-5 border border-gray-200 rounded-2xl">
            <div className="flex gap-4">
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                <ImageWithFallback
                  src={purchaseDetails.product.image}
                  alt={purchaseDetails.product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h3 className="text-gray-900 mb-2">{purchaseDetails.product.name}</h3>
                <p className="text-gray-600 text-sm mb-2">Quantity: {purchaseDetails.quantity}</p>
                <p className="text-[#2ECC71]">₱{purchaseDetails.product.price.toFixed(2)} × {purchaseDetails.quantity}</p>
              </div>
            </div>
          </div>

          {/* Order Information */}
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <CreditCard size={20} className="text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-gray-700 mb-1">Payment Method</p>
                <p className="text-gray-900">
                  {purchaseDetails.paymentMethod === 'gcash' ? 'GCash (Online Payment)' : 'Meet Up (Cash on Delivery)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin size={20} className="text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-gray-700 mb-1">Delivery Address</p>
                <p className="text-gray-900">{purchaseDetails.deliveryAddress}</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar size={20} className="text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-gray-700 mb-1">Estimated Delivery</p>
                <p className="text-gray-900">{estimatedDelivery}</p>
              </div>
            </div>
          </div>

          {/* Total Amount */}
          <div className="p-5 bg-gradient-to-r from-[#902020] to-[#902828] rounded-2xl mb-6">
            <div className="flex items-center justify-between text-white">
              <span className="text-white text-opacity-90">Total Amount Paid</span>
              <span className="text-white">₱{purchaseDetails.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* Next Steps */}
          {purchaseDetails.paymentMethod === 'gcash' && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-6">
              <p className="text-blue-900 text-sm mb-2">📱 Next Steps for GCash Payment:</p>
              <ol className="text-blue-700 text-sm space-y-1 ml-4 list-decimal">
                <li>Check your email for GCash payment instructions</li>
                <li>Complete payment within 24 hours</li>
                <li>Your order will be processed after payment confirmation</li>
              </ol>
            </div>
          )}

          {purchaseDetails.paymentMethod === 'meetup' && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl mb-6">
              <p className="text-yellow-900 text-sm mb-2">📍 Next Steps for Meet Up:</p>
              <ol className="text-yellow-700 text-sm space-y-1 ml-4 list-decimal">
                <li>Seller will contact you to arrange meet-up details</li>
                <li>Check your notifications for seller messages</li>
                <li>Bring exact cash amount when meeting</li>
              </ol>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => {
                if (onViewOrders) onViewOrders();
                onClose();
              }}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-[#902020] to-[#902828] text-white rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Package size={20} />
              View My Orders
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}