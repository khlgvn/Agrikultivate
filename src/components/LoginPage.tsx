import { useState } from 'react';
import { ShoppingBag, User, Lock, Mail } from 'lucide-react';

interface LoginPageProps {
  onLogin: (userType: 'buyer' | 'seller', email: string) => void;
  onBrowseAsGuest: () => void;
  initialUserType?: 'buyer' | 'seller';
}

export function LoginPage({ onLogin, onBrowseAsGuest, initialUserType = 'buyer' }: LoginPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [userType, setUserType] = useState<'buyer' | 'seller'>(initialUserType);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      onLogin(userType, email);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decoration - Agriculture themed */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#4A7C59] opacity-5 rounded-full -mr-48 -mt-48"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#E8C547] opacity-10 rounded-full -ml-32 -mb-32"></div>

      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-4xl w-full relative z-10 border-2 border-[#4A7C59]">
        <div className="grid md:grid-cols-2">
          {/* Left Side - Branding with Green Background */}
          <div className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] p-12 text-white flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
                <div className="grid grid-cols-2 gap-1">
                  <div className="w-2 h-2 bg-[#4A7C59] rounded-sm"></div>
                  <div className="w-2 h-2 bg-[#4A7C59] rounded-sm"></div>
                  <div className="w-2 h-2 bg-[#4A7C59] rounded-sm"></div>
                  <div className="w-2 h-2 bg-[#4A7C59] rounded-sm"></div>
                </div>
              </div>
              <h1 className="text-2xl text-white">Agrikultivate</h1>
            </div>
            
            <h2 className="text-3xl mb-4 text-white">Welcome Back!</h2>
            <p className="text-white text-opacity-90 mb-8">
              Your Fresh Marketplace for Local Agriculture
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center flex-shrink-0">
                  🌾
                </div>
                <div>
                  <p className="mb-1 text-white">Fresh Produce</p>
                  <p className="text-sm text-white text-opacity-80">Browse organic products from local farms</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center flex-shrink-0">
                  🥬
                </div>
                <div>
                  <p className="mb-1 text-white">Farm Direct</p>
                  <p className="text-sm text-white text-opacity-80">Connect with local farmers and growers</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center flex-shrink-0">
                  🛒
                </div>
                <div>
                  <p className="mb-1 text-white">Sell Your Harvest</p>
                  <p className="text-sm text-white text-opacity-80">Start your agriculture business</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login/Signup Form with White Background */}
          <div className="p-12 flex flex-col justify-center bg-white">
            <div className="mb-6">
              <h3 className="text-[#2C3E2E] text-2xl mb-2">
                {isLogin ? 'Sign In' : 'Create Account'}
              </h3>
              <p className="text-[#6B7C6E]">
                {isLogin ? 'Welcome back to Agrikultivate!' : 'Join the marketplace'}
              </p>
            </div>

            {/* User Type Selection with Guest Option */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-[#6B7C6E]">Select account type:</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setUserType('buyer')}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 group relative ${
                    userType === 'buyer' 
                      ? 'border-[#4A7C59] bg-[#F5F1E8]' 
                      : 'border-gray-200 hover:border-[#7FB069]'
                  }`}
                >
                  <User className={`mx-auto mb-2 ${userType === 'buyer' ? 'text-[#4A7C59]' : 'text-gray-400'}`} size={24} />
                  <p className={`text-sm ${userType === 'buyer' ? 'text-[#2C3E2E]' : 'text-gray-600'}`}>Buyer</p>
                </button>
                <button
                  onClick={() => setUserType('seller')}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 group relative ${
                    userType === 'seller' 
                      ? 'border-[#4A7C59] bg-[#F5F1E8]' 
                      : 'border-gray-200 hover:border-[#7FB069]'
                  }`}
                >
                  <ShoppingBag className={`mx-auto mb-2 ${userType === 'seller' ? 'text-[#4A7C59]' : 'text-gray-400'}`} size={24} />
                  <p className={`text-sm ${userType === 'seller' ? 'text-[#2C3E2E]' : 'text-gray-600'}`}>Seller</p>
                </button>
                <button
                  onClick={onBrowseAsGuest}
                  className="p-4 rounded-xl border-2 border-gray-200 hover:border-[#7FB069] transition-all duration-200"
                >
                  <div className="mx-auto mb-2 text-gray-400">👤</div>
                  <p className="text-sm text-gray-600">Guest</p>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input */}
              <div>
                <label className="block text-sm text-[#2C3E2E] mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7C6E]" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={`${userType}@msuiit.edu.ph`}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4A7C59] transition-colors bg-white text-[#2C3E2E]"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-sm text-[#2C3E2E] mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7C6E]" size={20} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={`${userType}123`}
                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[#4A7C59] transition-colors bg-white text-[#2C3E2E]"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 bg-[#4A7C59] text-white rounded-xl hover:bg-[#7FB069] transition-all shadow-md hover:shadow-lg"
              >
                {isLogin ? 'Sign In' : 'Create Account'}
              </button>

              {/* Toggle Login/Signup */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-sm text-[#4A7C59] hover:underline"
                >
                  {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                </button>
              </div>
            </form>

            {/* Demo Credentials Info */}
            <div className="mt-6 p-4 bg-[#F5F1E8] rounded-xl">
              <p className="text-xs text-[#6B7C6E] mb-2">Demo Credentials:</p>
              <p className="text-xs text-[#2C3E2E]">
                <strong>Buyer:</strong> buyer@msuiit.edu.ph / buyer123<br />
                <strong>Seller:</strong> seller@msuiit.edu.ph / seller123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}