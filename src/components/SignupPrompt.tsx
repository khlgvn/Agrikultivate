import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Heart, Search, Lock } from 'lucide-react';

interface SignupPromptProps {
  onClose: () => void;
  onSignup: () => void;
}

export function SignupPrompt({ onClose, onSignup }: SignupPromptProps) {
  const navigate = useNavigate();

  const handleSignup = () => {
    onSignup();
    navigate('/login');
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-[24px] max-w-[420px] w-full p-8 relative shadow-2xl animate-in zoom-in-95 duration-200">

        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={18} />
        </button>

        <div className="text-center mb-8 mt-2">
          <div className="w-16 h-16 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[#4A7C59]/20">
            <Lock size={28} className="text-white" />
          </div>
          <h3 className="text-[#2C3E2E] text-2xl font-bold mb-2">Sign In Required</h3>
          <p className="text-[#6B7C6E] text-sm px-4">Create an account to unlock all features and personalize your experience!</p>
        </div>

        <div className="flex flex-col gap-3 mb-8">
          {[
            { icon: Heart, label: 'Save Favorites', desc: 'Keep track of items you love' },
            { icon: Search, label: 'Advanced Search', desc: 'Find exactly what you need' },
            { icon: ShoppingBag, label: 'Quick Checkout', desc: 'Faster purchasing experience' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-center gap-4 p-3.5 bg-[#F8FBF8] rounded-2xl border border-[#E8F0E8] transition-colors hover:border-[#D4E8D4]">
              <div className="w-10 h-10 bg-[#4A7C59]/10 rounded-xl flex items-center justify-center shrink-0">
                <Icon size={18} className="text-[#4A7C59]" />
              </div>
              <div>
                <p className="text-[#2C3E2E] text-sm font-semibold mb-0.5">{label}</p>
                <p className="text-[#6B7C6E] text-xs">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleSignup}
            className="w-full py-3.5 bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white rounded-xl font-bold text-sm shadow-md shadow-[#4A7C59]/20 hover:shadow-lg hover:shadow-[#4A7C59]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
          >
            Sign In / Create Account
          </button>
          <button
            onClick={onClose}
            className="w-full py-3.5 bg-gray-50 text-[#6B7C6E] rounded-xl font-semibold text-sm hover:bg-gray-100 hover:text-[#2C3E2E] transition-colors duration-200"
          >
            Continue Browsing
          </button>
        </div>

      </div>
    </div>
  );
}