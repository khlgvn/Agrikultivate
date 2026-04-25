import { useState } from 'react';
import { X, TrendingUp, Zap, Star, Crown, Check, CreditCard } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PromotionTier {
  id: string;
  name: string;
  icon: any;
  duration: number; // in hours
  price: number;
  features: string[];
  badge?: string;
  gradient: string;
}

interface PromoteListingFlowProps {
  listing: any;
  onClose: () => void;
  onComplete: (tier: string, duration: number) => void;
}

export function PromoteListingFlow({ listing, onClose, onComplete }: PromoteListingFlowProps) {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [step, setStep] = useState<'select' | 'payment' | 'confirmation'>('select');

  const tiers: PromotionTier[] = [
    {
      id: 'basic',
      name: 'Basic Boost',
      icon: Zap,
      duration: 24,
      price: 50,
      features: [
        '24-hour visibility boost',
        'Appear in "Featured" section',
        'Priority in search results',
        '2x more impressions'
      ],
      gradient: 'from-[#3498db] to-[#2980b9]'
    },
    {
      id: 'premium',
      name: 'Premium Boost',
      icon: Star,
      duration: 72,
      price: 120,
      features: [
        '3-day visibility boost',
        'Top placement in category',
        'Featured in homepage',
        'Priority support',
        '5x more impressions'
      ],
      badge: 'Popular',
      gradient: 'from-[#4A7C59] to-[#7FB069]'
    },
    {
      id: 'ultimate',
      name: 'Ultimate Boost',
      icon: Crown,
      duration: 168,
      price: 250,
      features: [
        '7-day visibility boost',
        'Premium badge on listing',
        'Homepage banner placement',
        'Social media promotion',
        'Dedicated account manager',
        '10x more impressions'
      ],
      badge: 'Best Value',
      gradient: 'from-[#9b59b6] to-[#8e44ad]'
    }
  ];

  const selectedTierData = tiers.find(t => t.id === selectedTier);

  const handlePayment = () => {
    // Simulate payment processing
    setTimeout(() => {
      setStep('confirmation');
    }, 1500);
  };

  const handleComplete = () => {
    if (selectedTierData) {
      onComplete(selectedTier!, selectedTierData.duration);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#4A7C59] to-[#7FB069] px-8 py-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                <TrendingUp size={24} />
              </div>
              <div>
                <h2 className="text-white">Promote Your Listing</h2>
                <p className="text-white text-opacity-90 text-sm">
                  {step === 'select' && 'Choose your promotion package'}
                  {step === 'payment' && 'Complete your payment'}
                  {step === 'confirmation' && 'Promotion activated!'}
                </p>
              </div>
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
        <div className="flex-1 overflow-y-auto p-8">
          {/* Step 1: Select Tier */}
          {step === 'select' && (
            <div>
              <div className="mb-8">
                <h3 className="text-gray-900 mb-2">Boost "{listing.name}"</h3>
                <p className="text-gray-600">Select a promotion package to increase your listing's visibility</p>
              </div>

              <div className="grid grid-cols-3 gap-6 mb-8">
                {tiers.map((tier) => (
                  <div
                    key={tier.id}
                    onClick={() => setSelectedTier(tier.id)}
                    className={`bg-white border-2 rounded-2xl p-6 cursor-pointer transition-all hover:shadow-lg relative ${
                      selectedTier === tier.id ? 'border-[#4A7C59] shadow-lg' : 'border-gray-200'
                    }`}
                  >
                    {tier.badge && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#4A7C59] text-white px-3 py-1 rounded-full text-xs">
                        {tier.badge}
                      </div>
                    )}

                    <div className={`w-16 h-16 bg-gradient-to-br ${tier.gradient} rounded-xl flex items-center justify-center mb-4`}>
                      <tier.icon size={32} className="text-white" />
                    </div>

                    <h4 className="text-gray-900 mb-2">{tier.name}</h4>
                    <p className="text-3xl text-gray-900 mb-4">₱{tier.price}</p>
                    
                    <ul className="space-y-2 mb-6">
                      {tier.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                          <Check size={16} className="text-[#2ECC71] flex-shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {selectedTier === tier.id && (
                      <div className="absolute top-4 right-4 w-6 h-6 bg-[#4A7C59] rounded-full flex items-center justify-center">
                        <Check size={16} className="text-white" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setStep('payment')}
                  disabled={!selectedTier}
                  className="px-8 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 'payment' && selectedTierData && (
            <div>
              <div className="max-w-2xl mx-auto">
                <div className="bg-gray-50 rounded-2xl p-6 mb-8">
                  <h3 className="text-gray-900 mb-4">Order Summary</h3>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] rounded-xl overflow-hidden">
                      <ImageWithFallback
                        src={listing.image}
                        alt={listing.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 mb-1">{listing.name}</p>
                      <p className="text-gray-600 text-sm">{selectedTierData.name}</p>
                    </div>
                    <p className="text-2xl text-gray-900">₱{selectedTierData.price}</p>
                  </div>
                  
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Duration</span>
                      <span className="text-gray-900">{selectedTierData.duration} hours</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-900">Total</span>
                      <span className="text-2xl text-[#4A7C59]">₱{selectedTierData.price}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white border-2 border-gray-200 rounded-2xl p-6 mb-8">
                  <h3 className="text-gray-900 mb-4">Payment Method</h3>
                  
                  <div className="space-y-3">
                    <div className="border-2 border-[#4A7C59] rounded-xl p-4 flex items-center gap-3">
                      <div className="w-12 h-12 bg-[#007DFF] rounded-xl flex items-center justify-center">
                        <CreditCard size={24} className="text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-900">GCash</p>
                        <p className="text-gray-600 text-sm">0917-XXX-1234</p>
                      </div>
                      <div className="w-6 h-6 bg-[#4A7C59] rounded-full flex items-center justify-center">
                        <Check size={16} className="text-white" />
                      </div>
                    </div>
                  </div>

                  <button className="w-full mt-4 py-2 text-[#4A7C59] hover:underline text-sm">
                    + Add Payment Method
                  </button>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setStep('select')}
                    className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handlePayment}
                    className="flex-1 px-6 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-colors"
                  >
                    Pay ₱{selectedTierData.price}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 'confirmation' && selectedTierData && (
            <div className="max-w-xl mx-auto text-center py-12">
              <div className="w-24 h-24 bg-[#2ECC71] bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check size={48} className="text-[#2ECC71]" />
              </div>
              
              <h2 className="text-gray-900 mb-3">Promotion Activated!</h2>
              <p className="text-gray-600 mb-8">
                Your listing is now being promoted with {selectedTierData.name}
              </p>

              <div className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-2xl p-6 text-white mb-8">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-xl overflow-hidden">
                    <ImageWithFallback
                      src={listing.image}
                      alt={listing.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-white mb-1">{listing.name}</p>
                    <p className="text-white text-opacity-90 text-sm">{selectedTierData.name}</p>
                  </div>
                </div>
                
                <div className="bg-white bg-opacity-20 rounded-xl p-4">
                  <p className="text-xs opacity-90 mb-1">Active for</p>
                  <p className="text-2xl">{selectedTierData.duration} hours</p>
                </div>
              </div>

              <button
                onClick={handleComplete}
                className="px-8 py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
