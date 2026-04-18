import { ShoppingCart } from 'lucide-react';

interface BuyNowConfirmModalProps {
  product: {
    name: string;
    price: number;
    image: string;
  };
  quantity: number;
  totalAmount: number;
  paymentMethod: 'gcash' | 'meetup';
  deliveryAddress: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function BuyNowConfirmModal({ 
  product,
  quantity, 
  totalAmount,
  paymentMethod,
  deliveryAddress,
  onConfirm, 
  onClose
}: BuyNowConfirmModalProps) {
  const subtotal = product.price * quantity;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-2xl">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-[#902020] bg-opacity-10 rounded-full flex items-center justify-center mb-4">
            <ShoppingCart size={32} className="text-[#902020]" />
          </div>
          <h2 className="text-[#000000] text-xl mb-1">Purchase Receipt</h2>
          <p className="text-gray-500 text-sm">Please review your order details</p>
        </div>

        {/* Receipt Details */}
        <div className="bg-gray-50 rounded-xl p-6 mb-6 border border-gray-200">
          {/* Product Info */}
          <div className="mb-4 pb-4 border-b border-gray-300">
            <h3 className="text-sm text-gray-500 mb-2">Product</h3>
            <p className="text-[#000000]">{product.name}</p>
          </div>

          {/* Pricing Breakdown */}
          <div className="space-y-2 mb-4 pb-4 border-b border-gray-300">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Unit Price</span>
              <span className="text-[#000000]">₱{product.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Quantity</span>
              <span className="text-[#000000]">{quantity}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-[#000000]">₱{subtotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Total */}
          <div className="flex justify-between mb-4 pb-4 border-b border-gray-300">
            <span className="text-[#000000]">Total Amount</span>
            <span className="text-[#2ECC71] text-lg">₱{totalAmount.toFixed(2)}</span>
          </div>

          {/* Payment & Delivery */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm text-gray-500 mb-1">Payment Method</h3>
              <p className="text-[#000000]">{paymentMethod === 'gcash' ? 'GCash' : 'Meet Up (Cash on Delivery)'}</p>
            </div>
            <div>
              <h3 className="text-sm text-gray-500 mb-1">
                {paymentMethod === 'gcash' ? 'Delivery Address' : 'Pickup Location'}
              </h3>
              <p className="text-[#000000]">{deliveryAddress}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 w-full">
          <button 
            onClick={onClose}
            className="flex-1 px-6 py-3 bg-gray-100 text-[#000000] rounded-xl hover:bg-gray-200 transition-colors"
          >
            Back
          </button>
          <button 
            onClick={onConfirm}
            className="flex-1 px-6 py-3 bg-[#902020] text-white rounded-xl hover:bg-[#902028] transition-colors"
          >
            Confirm Purchase
          </button>
        </div>
      </div>
    </div>
  );
}