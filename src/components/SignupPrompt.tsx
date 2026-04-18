import { X, ShoppingBag, Heart, Search } from 'lucide-react';

interface SignupPromptProps {
  onClose: () => void;
  onSignup: () => void;
}

export function SignupPrompt({ onClose, onSignup }: SignupPromptProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-6 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
        >
          <X size={20} className="text-gray-600" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-[#2ECC71] to-[#27ae60] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <div className="text-3xl">🔐</div>
          </div>
          <h3 className="text-gray-900 text-xl mb-2">Sign In Required</h3>
          <p className="text-gray-600">
            Create an account to unlock these features and more!
          </p>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-[#2ECC71] bg-opacity-10 rounded-lg flex items-center justify-center flex-shrink-0">
              <Heart size={20} className="text-[#2ECC71]" />
            </div>
            <div>
              <p className="text-gray-900 text-sm">Save Favorites</p>
              <p className="text-gray-500 text-xs">Keep track of items you love</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-[#2ECC71] bg-opacity-10 rounded-lg flex items-center justify-center flex-shrink-0">
              <Search size={20} className="text-[#2ECC71]" />
            </div>
            <div>
              <p className="text-gray-900 text-sm">Advanced Search</p>
              <p className="text-gray-500 text-xs">Find exactly what you need</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-[#2ECC71] bg-opacity-10 rounded-lg flex items-center justify-center flex-shrink-0">
              <ShoppingBag size={20} className="text-[#2ECC71]" />
            </div>
            <div>
              <p className="text-gray-900 text-sm">Quick Checkout</p>
              <p className="text-gray-500 text-xs">Faster purchasing experience</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={onSignup}
            className="w-full py-3 bg-[#2ECC71] text-white rounded-xl hover:bg-[#27ae60] transition-colors text-center"
          >
            Create Account
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors text-center"
          >
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
}