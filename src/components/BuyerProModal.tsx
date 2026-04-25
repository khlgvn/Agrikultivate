import { X, Sparkles, Zap, DollarSign, MessageCircle, Search, Target, Bell } from 'lucide-react';

interface BuyerProModalProps {
  onClose: () => void;
  onUpgrade: () => void;
}

export function BuyerProModal({ onClose, onUpgrade }: BuyerProModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-8">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-[#902828] shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 bg-gradient-to-r from-[#902020] to-[#902828] text-white p-6 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-2xl text-white flex items-center gap-2">Upgrade to Pro Buyer <Sparkles size={24} /></h2>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-white hover:bg-opacity-90 rounded-full flex items-center justify-center transition-all"
            aria-label="Close"
          >
            <X className="text-black" size={24} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-8">
          {/* Price Tag */}
          <div className="text-center mb-8 p-6 bg-gradient-to-r from-[#F0D858] to-[#F0D058] rounded-2xl border-2 border-[#902828]">
            <p className="text-gray-900 text-sm mb-2">Monthly Subscription</p>
            <p className="text-gray-900 text-5xl mb-2">₱149</p>
            <p className="text-gray-900 text-opacity-80 text-sm">Unlock premium buyer features</p>
          </div>

          {/* Benefits List */}
          <div className="space-y-6">
            {/* Benefit 1 */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#F0D858] rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-[#902828]">
                <Zap className="text-gray-900" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-[#000000] mb-1">Early Access to Booths</h3>
                <p className="text-[#000000] opacity-70 text-sm">View new booths and products before everyone else.</p>
              </div>
            </div>

            {/* Benefit 2 */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#F0D858] rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-[#902828]">
                <DollarSign className="text-gray-900" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-[#000000] mb-1">Exclusive Buyer Discounts</h3>
                <p className="text-[#000000] opacity-70 text-sm">Unlock special vouchers from Pro sellers.</p>
              </div>
            </div>

            {/* Benefit 3 */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#F0D858] rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-[#902828]">
                <MessageCircle className="text-gray-900" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-[#000000] mb-1">Access to Seller Chat</h3>
                <p className="text-[#000000] opacity-70 text-sm">Message sellers directly to ask about stocks, sizes, flavors, pickup times, and bundle options.</p>
              </div>
            </div>

            {/* Benefit 4 */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#F0D858] rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-[#902828]">
                <Search className="text-gray-900" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-[#000000] mb-1">Fast Filters</h3>
                <p className="text-[#000000] opacity-70 text-sm">Use advanced sorting like price range, ratings, proximity, and top sellers.</p>
              </div>
            </div>

            {/* Benefit 5 */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#F0D858] rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-[#902828]">
                <Target className="text-gray-900" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-[#000000] mb-1">Personalized &quot;Pro Picks&quot; Feed</h3>
                <p className="text-[#000000] opacity-70 text-sm">Get recommendations based on your favorites and past browsing.</p>
              </div>
            </div>

            {/* Benefit 6 */}
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-[#F0D858] rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-[#902828]">
                <Bell className="text-gray-900" size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-[#000000] mb-1">Wishlist Auto-Notify</h3>
                <p className="text-[#000000] opacity-70 text-sm">Get alerts when wishlisted items go on promo or restock.</p>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <button 
            onClick={onUpgrade}
            className="w-full mt-8 px-6 py-4 bg-[#F0D858] text-[#000000] rounded-xl hover:bg-[#F0D058] transition-all border-2 border-[#902828] shadow-md hover:shadow-lg"
          >
            Upgrade Now - ₱149/month
          </button>
        </div>
      </div>
    </div>
  );
}