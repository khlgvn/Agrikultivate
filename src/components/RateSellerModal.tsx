import { useState } from 'react';
import { X, Star, Send, Loader2 } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useTranslation } from 'react-i18next';

interface RateSellerModalProps {
  sellerName: string;
  orderDetails: {
    id: string;           // order ID
    productId: string;    // product ID
    productName: string;
    productImage: string;
  };
  onClose: () => void;
  onSuccess?: () => void;
}

export function RateSellerModal({ sellerName, orderDetails, onClose, onSuccess }: RateSellerModalProps) {
  const { submitReview } = useProducts();
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;
    setIsSubmitting(true);
    try {
      await submitReview(orderDetails.id, orderDetails.productId, rating, comment);
      onSuccess?.();
      onClose();
    } catch {
      // error already toasted inside submitReview
    } finally {
      setIsSubmitting(false);
    }
  };

  const ratingLabels: Record<number, string> = {
    1: t('review.labels.1'),
    2: t('review.labels.2'),
    3: t('review.labels.3'),
    4: t('review.labels.4'),
    5: t('review.labels.5'),
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#F39C12] to-[#e67e22] px-8 py-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-white mb-1">{t('review.rateExperience')}</h2>
              <p className="text-white text-opacity-90 text-sm">{t('review.howWas', { name: sellerName })}</p>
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
            <div className="w-16 h-16 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] rounded-xl overflow-hidden flex-shrink-0">
              <img src={orderDetails.productImage} alt={orderDetails.productName} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <p className="text-gray-900 font-semibold mb-1">{orderDetails.productName}</p>
              <p className="text-gray-500 text-sm">Order #{orderDetails.id.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>

          {/* Star Rating */}
          <div className="text-center mb-6">
            <p className="text-gray-700 mb-4 font-medium">{t('review.rateOverall')}</p>
            <div className="flex items-center justify-center gap-3 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-110 focus:outline-none"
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
              <p className="text-[#F39C12] font-semibold">{ratingLabels[hoveredRating || rating]}</p>
            )}
          </div>

          {/* Comment */}
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">{t('review.shareExperience')}</label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t('review.placeholder')}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12] resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              {t('review.skipForNow')}
            </button>
            <button
              onClick={handleSubmit}
              disabled={rating === 0 || isSubmitting}
              className="flex-1 px-6 py-3 bg-[#F39C12] text-white rounded-xl hover:bg-[#e67e22] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-semibold"
            >
              {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              {isSubmitting ? t('review.submitting') : t('review.submitRating')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
