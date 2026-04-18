import { useState } from 'react';
import { X, Star, Send } from 'lucide-react';

interface RateSellerModalProps {
  sellerName: string;
  orderDetails: {
    id: string;
    productName: string;
    productImage: string;
  };
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
}

export function RateSellerModal({ sellerName, orderDetails, onClose, onSubmit }: RateSellerModalProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');

  const handleSubmit = () => {
    if (rating > 0) {
      onSubmit(rating, comment);
    }
  };

  const ratingLabels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#F39C12] to-[#e67e22] px-8 py-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-white mb-1">Rate Your Experience</h2>
              <p className="text-white text-opacity-90 text-sm">How was your transaction with {sellerName}?</p>
            </div>
            <button 
              onClick={onClose}
              className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center hover:bg-opacity-30 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Order Details */}
          <div className="bg-gray-50 rounded-2xl p-4 mb-6 flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] rounded-xl overflow-hidden">
              <img src={orderDetails.productImage} alt={orderDetails.productName} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <p className="text-gray-900 mb-1">{orderDetails.productName}</p>
              <p className="text-gray-600 text-sm">Order #{orderDetails.id}</p>
            </div>
          </div>

          {/* Star Rating */}
          <div className="text-center mb-6">
            <p className="text-gray-700 mb-4">Rate seller's communication & service</p>
            <div className="flex items-center justify-center gap-3 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    size={48}
                    className={`${
                      star <= (hoveredRating || rating)
                        ? 'fill-[#F39C12] text-[#F39C12]'
                        : 'text-gray-300'
                    } transition-colors`}
                  />
                </button>
              ))}
            </div>
            {(hoveredRating || rating) > 0 && (
              <p className="text-[#F39C12]">{ratingLabels[hoveredRating || rating]}</p>
            )}
          </div>

          {/* Comment */}
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">Share your experience (optional)</label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell others about your transaction with this seller..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Skip for Now
            </button>
            <button
              onClick={handleSubmit}
              disabled={rating === 0}
              className="flex-1 px-6 py-3 bg-[#F39C12] text-white rounded-xl hover:bg-[#e67e22] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send size={18} />
              Submit Rating
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
