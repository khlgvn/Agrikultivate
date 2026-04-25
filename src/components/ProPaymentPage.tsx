import { useState } from 'react';
import { ArrowLeft, CreditCard, Smartphone, CheckCircle, Shield, Zap, PartyPopper, Sparkles } from 'lucide-react';

interface ProPaymentPageProps {
  onBack: () => void;
  onPaymentSuccess: () => void;
  userType: 'buyer' | 'seller';
}

export function ProPaymentPage({ onBack, onPaymentSuccess, userType }: ProPaymentPageProps) {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'gcash' | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [gcashNumber, setGcashNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const proPrice = 149;

  const handlePayment = () => {
    setIsProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      setShowSuccess(true);
      // After showing success, navigate back
      setTimeout(() => {
        onPaymentSuccess();
      }, 2000);
    }, 2000);
  };

  const isFormValid = () => {
    if (paymentMethod === 'card') {
      return cardNumber.length === 19 && cardName.length > 0 && expiryDate.length === 5 && cvv.length === 3;
    } else if (paymentMethod === 'gcash') {
      return gcashNumber.length === 13; // 09XX-XXX-XXXX format
    }
    return false;
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
    return formatted.substring(0, 19);
  };

  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\//g, '');
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
    }
    return cleaned;
  };

  const formatGcashNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length <= 4) return cleaned;
    if (cleaned.length <= 7) return cleaned.substring(0, 4) + '-' + cleaned.substring(4);
    return cleaned.substring(0, 4) + '-' + cleaned.substring(4, 7) + '-' + cleaned.substring(7, 11);
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#902020] to-[#902828] flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl p-12 max-w-md w-full text-center">
          <div className="w-24 h-24 bg-[#2ECC71] rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-white" />
          </div>
          <h2 className="text-gray-900 mb-3 flex items-center justify-center gap-2">Payment Successful! <PartyPopper size={24} /></h2>
          <p className="text-gray-600 mb-6">You're now a Pro {userType}! Enjoy all premium features.</p>
          <div className="flex items-center justify-center gap-2 text-[#2ECC71]">
            <Zap size={20} className="text-[#2ECC71]" />
            <span className="text-[#2ECC71]">Pro Status Activated</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-2">
            <Shield size={20} className="text-[#2ECC71]" />
            <span className="text-gray-900">Secure Payment</span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-8 py-12">
        <div className="grid grid-cols-3 gap-8">
          {/* Left Column - Payment Form */}
          <div className="col-span-2">
            <div className="bg-white rounded-2xl p-8 border border-gray-200">
              <h2 className="text-gray-900 mb-2">Upgrade to Pro</h2>
              <p className="text-gray-600 mb-8">Choose your payment method and complete your upgrade</p>

              {/* Payment Method Selection */}
              <div className="mb-8">
                <label className="block text-gray-900 mb-4">Payment Method</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setPaymentMethod('card')}
                    className={`p-6 border-2 rounded-xl transition-all ${
                      paymentMethod === 'card'
                        ? 'border-[#902020] bg-[#902020] bg-opacity-5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <CreditCard size={32} className={paymentMethod === 'card' ? 'text-[#902020]' : 'text-gray-400'} />
                    <p className="text-gray-900 mt-3 mb-1">Credit/Debit Card</p>
                    <p className="text-gray-600 text-sm">Visa, Mastercard, etc.</p>
                  </button>

                  <button
                    onClick={() => setPaymentMethod('gcash')}
                    className={`p-6 border-2 rounded-xl transition-all ${
                      paymentMethod === 'gcash'
                        ? 'border-[#007DFF] bg-[#007DFF] bg-opacity-5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Smartphone size={32} className={paymentMethod === 'gcash' ? 'text-[#007DFF]' : 'text-gray-400'} />
                    <p className="text-gray-900 mt-3 mb-1">GCash</p>
                    <p className="text-gray-600 text-sm">Pay with GCash app</p>
                  </button>
                </div>
              </div>

              {/* Card Payment Form */}
              {paymentMethod === 'card' && (
                <div className="space-y-5">
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] text-gray-900"
                      maxLength={19}
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm mb-2">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="JUAN DELA CRUZ"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] text-gray-900"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 text-sm mb-2">Expiry Date</label>
                      <input
                        type="text"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                        placeholder="MM/YY"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] text-gray-900"
                        maxLength={5}
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm mb-2">CVV</label>
                      <input
                        type="text"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').substring(0, 3))}
                        placeholder="123"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] text-gray-900"
                        maxLength={3}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* GCash Payment Form */}
              {paymentMethod === 'gcash' && (
                <div className="space-y-5">
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-4">
                    <p className="text-blue-900 text-sm mb-2 flex items-center gap-2"><Smartphone size={16} /> GCash Payment Instructions:</p>
                    <ol className="text-blue-700 text-sm space-y-1 ml-4 list-decimal">
                      <li>Enter your GCash registered mobile number</li>
                      <li>You'll receive a payment prompt in your GCash app</li>
                      <li>Confirm the payment in your GCash app to complete</li>
                    </ol>
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm mb-2">GCash Mobile Number</label>
                    <input
                      type="text"
                      value={gcashNumber}
                      onChange={(e) => setGcashNumber(formatGcashNumber(e.target.value))}
                      placeholder="0917-123-4567"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#007DFF] text-gray-900"
                      maxLength={13}
                    />
                  </div>
                </div>
              )}

              {/* Pay Button */}
              {paymentMethod && (
                <button
                  onClick={handlePayment}
                  disabled={!isFormValid() || isProcessing}
                  className={`w-full mt-8 px-6 py-4 rounded-xl text-white transition-all ${
                    isFormValid() && !isProcessing
                      ? 'bg-gradient-to-r from-[#902020] to-[#902828] hover:shadow-lg'
                      : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  {isProcessing ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </span>
                  ) : (
                    `Pay ₱${proPrice}.00`
                  )}
                </button>
              )}

              {/* Security Notice */}
              <div className="mt-6 flex items-center gap-2 text-gray-600 text-sm">
                <Shield size={16} className="text-[#2ECC71]" />
                <span>Your payment information is secure and encrypted</span>
              </div>
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="col-span-1">
            <div className="bg-gradient-to-br from-[#902020] to-[#902828] rounded-2xl p-6 text-white sticky top-8">
              <h3 className="text-white mb-4">Order Summary</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-white text-opacity-90">Pro {userType === 'buyer' ? 'Buyer' : 'Seller'} Subscription</span>
                  <span className="text-white">₱149.00</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white text-opacity-90">Billing Period</span>
                  <span className="text-white text-opacity-90">Monthly</span>
                </div>
              </div>

              <div className="border-t border-white border-opacity-20 pt-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-white">Total</span>
                  <span className="text-white text-2xl">₱{proPrice}.00</span>
                </div>
              </div>

              <div className="bg-white bg-opacity-10 rounded-xl p-4">
                <p className="text-white text-sm mb-3 font-semibold flex items-center gap-2"><Sparkles size={16} /> What you'll get:</p>
                <div className="space-y-2">
                  {userType === 'seller' ? (
                    <>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Priority Booth Placement</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Pro Seller Badge</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Access to Buyer Chat</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Advanced Analytics</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Customizable Banner</div>
                    </>
                  ) : (
                    <>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Early Access to Booths</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Exclusive Discounts</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Access to Seller Chat</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Fast Filters</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Pro Picks Feed</div>
                      <div className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm inline-block mr-2 mb-2">✓ Wishlist Auto-Notify</div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}