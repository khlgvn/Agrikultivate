import { useState } from 'react';
import { X, Star, Send, Loader2, CheckCircle } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useTranslation } from 'react-i18next';
import { ImageWithFallback } from './figma/ImageWithFallback';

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

  const activeRating = hoveredRating || rating;

  return (
    <div className="fixed inset-0 bg-[#2C3E2E]/50 backdrop-blur-md flex items-center justify-center z-[200] p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[32px] w-full max-w-lg overflow-hidden shadow-2xl border-2 border-[#F0F7F0] scale-in">

        {/* Header */}
        <div className="bg-[#2C3E2E] px-8 py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#4A7C59] rounded-2xl flex items-center justify-center shadow-lg">
              <Star size={22} className="text-white fill-white" />
            </div>
            <div>
              <h2 className="text-white font-black text-xl leading-tight">{t('review.rateExperience')}</h2>
              <p className="text-white/60 text-xs font-bold uppercase tracking-widest mt-0.5">
                {t('review.howWas', { name: sellerName })}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white/10 border border-white/10 rounded-xl flex items-center justify-center text-white hover:bg-white hover:text-[#2C3E2E] transition-all group"
          >
            <X size={18} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
        </div>

        <div className="p-8 space-y-6 bg-[#F8FAF8]">

          {/* Order Details */}
          <div className="flex items-center gap-5 p-5 bg-white rounded-[24px] border-2 border-[#F0F7F0] shadow-sm group">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#F5F7F5] shrink-0 border-2 border-[#F0F7F0]">
              <ImageWithFallback
                src={orderDetails.productImage}
                alt={orderDetails.productName}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[#2C3E2E] font-black text-base truncate tracking-tight">{orderDetails.productName}</p>
              <p className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-[0.2em] mt-1">
                Order #{orderDetails.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
          </div>

          {/* Star Rating */}
          <div className="bg-white rounded-[24px] border-2 border-[#F0F7F0] p-6 shadow-sm">
            <p className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-widest mb-5 text-center">
              {t('review.rateOverall')}
            </p>
            <div className="flex items-center justify-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="transition-transform hover:scale-125 active:scale-95 focus:outline-none"
                >
                  <Star
                    size={40}
                    className={`transition-all duration-150 ${
                      star <= activeRating
                        ? 'fill-[#E8C547] text-[#E8C547] drop-shadow-sm'
                        : 'text-[#E8EDE8]'
                    }`}
                  />
                </button>
              ))}
            </div>
            {activeRating > 0 && (
              <p className="text-[#4A7C59] font-black text-sm text-center uppercase tracking-widest animate-in fade-in duration-200">
                {ratingLabels[activeRating]}
              </p>
            )}
          </div>

          {/* Comment */}
          <div className="bg-white rounded-[24px] border-2 border-[#F0F7F0] p-6 shadow-sm">
            <label className="block text-[#9BAD9B] text-[10px] font-black uppercase tracking-widest mb-3">
              {t('review.shareExperience')}
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t('review.placeholder')}
              className="w-full px-4 py-3 bg-[#F8FAF8] border-2 border-[#F0F7F0] rounded-2xl text-[#2C3E2E] text-sm font-medium focus:outline-none focus:border-[#4A7C59] resize-none transition-all placeholder-[#C4D5C4]"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 py-4 text-[#6B7C6E] bg-white border-2 border-[#E8EDE8] rounded-2xl hover:bg-[#F8FAF8] hover:border-[#4A7C59]/30 transition-all font-black text-sm uppercase tracking-widest disabled:opacity-50"
            >
              {t('review.skipForNow')}
            </button>
            <button
              onClick={handleSubmit}
              disabled={rating === 0 || isSubmitting}
              className="flex-[2] py-4 bg-[#4A7C59] text-white rounded-2xl hover:bg-[#7FB069] shadow-xl shadow-[#4A7C59]/20 transition-all font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
              {isSubmitting
                ? <Loader2 size={18} className="animate-spin" />
                : rating > 0
                  ? <CheckCircle size={18} className="group-hover:scale-110 transition-transform" />
                  : <Send size={18} />
              }
              {isSubmitting ? t('review.submitting') : t('review.submitRating')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
