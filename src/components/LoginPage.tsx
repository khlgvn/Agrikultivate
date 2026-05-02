import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Mail, Lock, Eye, EyeOff, Sprout, ArrowRight, Leaf, Users, Store, Loader2 } from 'lucide-react';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';

interface LoginPageProps {
  onLogin: (userType: 'buyer' | 'seller', email: string) => void;
  onBrowseAsGuest: () => void;
  initialUserType?: 'buyer' | 'seller';
}

export function LoginPage({ onBrowseAsGuest, initialUserType = 'buyer' }: LoginPageProps) {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [userType, setUserType] = useState<'buyer' | 'seller'>(initialUserType);
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [homeAddress, setHomeAddress] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    
    setLoading(true);
    try {
      if (isLogin) {
        if (!email) return;
        let loginEmail = email;
        // If login input doesn't have @, treat it as username and resolve email
        if (!email.includes('@')) {
          const { data, error: resolveError } = await supabase
            .from('users')
            .select('email')
            .eq('username', email)
            .single();
          if (resolveError || !data) throw new Error('Username not found');
          loginEmail = data.email;
        }

        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password
        });
        if (signInError) throw signInError;
        // Navigation is handled by AuthContext listening to auth state changes
        toast.success('Successfully logged in');
      } else {
        const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ');
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role: userType.toUpperCase(),
              phone_number: phoneNumber,
              home_address: homeAddress,
              first_name: firstName,
              middle_name: middleName,
              last_name: lastName,
              full_name: fullName,
              username: username
            }
          }
        });
        if (signUpError) throw signUpError;
        toast.success('Registration successful. You can now log in.');
        // Switch to login mode
        setIsLogin(true);
      }
    } catch (err: any) {
      toast.error(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    onBrowseAsGuest();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f7f0] via-[#e8f4e8] to-[#f5f9f0] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-[#4A7C59] opacity-[0.03] rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] bg-[#7FB069] opacity-[0.04] rounded-full blur-[80px] pointer-events-none" />

      {/* Main Card */}
      <div className="w-full max-w-[920px] bg-white rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(44,62,46,0.08),_0_4px_16px_rgba(44,62,46,0.04)] border border-[#D4E8D4]/50 flex flex-col md:flex-row relative z-10 animate-in fade-in zoom-in-[0.98] duration-500">
        
        {/* ── Left Panel (Green Branded) ── */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#2C3E2E] via-[#4A7C59] to-[#7FB069] p-12 flex flex-col justify-between w-full md:w-1/2">
          {/* Decorative shapes */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full" />
          <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-[#E8C547]/10 rounded-full" />

          <div className="relative z-10">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30 shrink-0 shadow-sm">
                <Sprout size={20} className="text-white" />
              </div>
              <span className="text-white text-lg font-bold tracking-tight">Agrikultivate</span>
            </div>

            <h2 className="text-white text-3xl font-extrabold leading-tight mb-4">
              Your Farm-to-Table<br />
              <span className="text-[#E8C547]">Marketplace</span>
            </h2>
            <p className="text-white/70 text-sm leading-relaxed mb-10">
              Connecting local farmers with buyers for fresher produce and stronger communities.
            </p>

            {/* Features */}
            <div className="flex flex-col gap-5">
              {[
                { icon: Leaf,  title: 'Fresh & Organic',  desc: 'Source directly from local farms' },
                { icon: Users, title: 'Verified Sellers',  desc: 'Trusted community of 50+ farmers' },
                { icon: Store, title: 'Easy Commerce',     desc: 'Buy or sell in just a few clicks' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-center gap-4 group">
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0 border border-white/20 transition-all duration-300 group-hover:bg-white/20">
                    <Icon size={18} className="text-[#E8C547]" />
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm mb-0.5">{title}</p>
                    <p className="text-white/60 text-xs">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-white/40 text-xs mt-12 font-medium">
            MSU-IIT Local Agriculture Platform · 2026
          </p>
        </div>

        {/* ── Right Panel (Auth Form) ── */}
        <div className="w-full md:w-1/2 p-12 bg-white flex flex-col justify-center">
          
          {/* Tab Toggle (Registration Only) */}
          {!isLogin && (
            <div className="flex gap-1 bg-[#F0F5F0] p-1 rounded-xl mb-8 border border-[#D4E8D4]/50">
              {['Sign In', 'Register'].map((label, i) => {
                const active = i === 0 ? isLogin : !isLogin;
                return (
                  <button
                    key={label}
                    onClick={() => setIsLogin(i === 0)}
                    className={`flex-1 py-2.5 rounded-lg text-sm transition-all duration-200 ${
                      active 
                        ? 'bg-[#4A7C59] text-white font-semibold shadow-sm' 
                        : 'bg-transparent text-[#6B7C6E] font-medium hover:text-[#2C3E2E] hover:bg-black/5'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Heading */}
          <h3 className="text-[#2C3E2E] text-2xl font-bold mb-1">
            {isLogin ? 'Welcome back' : 'Create account'}
          </h3>
          <p className="text-[#6B7C6E] text-sm mb-7">
            {isLogin ? 'Sign in to continue to your dashboard' : 'Join the Agrikultivate community'}
          </p>
          {isLogin && (
            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className="mb-6 w-full rounded-xl border-2 border-[#4A7C59] bg-[#F0F7F0] px-4 py-3 text-sm font-bold text-[#2C3E2E] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#E8F4E8]"
            >
              New here? Create an account
            </button>
          )}

          {!isLogin && (
            <>
              {/* Account Type */}
              <p className="text-[#9BAD9B] text-xs font-semibold tracking-wider uppercase mb-3">Account Type</p>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { type: 'buyer' as const,  Icon: User,        label: 'Buyer',  sub: 'Shop produce' },
                  { type: 'seller' as const, Icon: ShoppingBag, label: 'Seller', sub: 'Sell harvest' },
                ].map(({ type, Icon, label, sub }) => {
                  const active = userType === type;
                  return (
                    <button
                      key={type}
                      onClick={() => setUserType(type)}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all duration-200 ${
                        active 
                          ? 'border-[#4A7C59] bg-[#F0F7F0] ring-2 ring-[#4A7C59]/10' 
                          : 'border-[#D4E8D4] bg-[#FAFFFE] hover:border-[#4A7C59]/40 hover:bg-[#F8FBF8]'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${active ? 'bg-[#4A7C59]' : 'bg-[#E8F0E8]'}`}>
                        <Icon size={16} className={active ? 'text-white' : 'text-[#6B7C6E]'} />
                      </div>
                      <div>
                        <p className={`text-sm font-semibold mb-0.5 ${active ? 'text-[#2C3E2E]' : 'text-[#6B7C6E]'}`}>{label}</p>
                        <p className="text-[#9BAD9B] text-xs">{sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Username/Email Input */}
            <div>
              <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">
                {isLogin ? 'Username or Email' : 'Email'}
              </label>
              <div className="relative group">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                <input 
                  type={isLogin && !email.includes('@') ? 'text' : 'email'} 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  placeholder={isLogin ? 'Enter username or email' : `${userType}@msuiit.edu.ph`}
                  className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl pl-10 pr-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                />
              </div>
            </div>

            {!isLogin && (
              <>
                {/* Username Input */}
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Username</label>
                  <div className="relative group">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                    <input 
                      type="text" 
                      value={username} 
                      onChange={e => setUsername(e.target.value)}
                      placeholder="e.g. agri_farmer"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl pl-10 pr-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* First Name Input */}
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">First Name</label>
                    <input 
                      type="text" 
                      value={firstName} 
                      onChange={e => setFirstName(e.target.value)}
                      placeholder="Juan"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                  {/* Last Name Input */}
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Last Name</label>
                    <input 
                      type="text" 
                      value={lastName} 
                      onChange={e => setLastName(e.target.value)}
                      placeholder="Dela Cruz"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                </div>

                {/* Middle Name Input */}
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Middle Name (Optional)</label>
                  <input 
                    type="text" 
                    value={middleName} 
                    onChange={e => setMiddleName(e.target.value)}
                    placeholder="Middle"
                    className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                  />
                </div>
                {/* Phone Number Input */}
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Phone Number</label>
                  <div className="relative group">
                    <input 
                      type="tel" 
                      value={phoneNumber} 
                      onChange={e => setPhoneNumber(e.target.value)}
                      placeholder="09XX-XXX-XXXX"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                </div>

                {/* Home Address Input */}
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Home Address</label>
                  <div className="relative group">
                    <textarea
                      value={homeAddress}
                      onChange={e => setHomeAddress(e.target.value)}
                      placeholder="Street, barangay, city, province"
                      rows={3}
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10 resize-none"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Password Input */}
            <div>
              <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Password</label>
              <div className="relative group">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  value={password} 
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl pl-10 pr-11 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9BAD9B] hover:text-[#6B7C6E] transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(74,124,89,0.25)] hover:shadow-[0_6px_20px_rgba(74,124,89,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Guest & Demo */}
          <div className="mt-6 pt-6 border-t border-[#E8F0E8]">
            <button 
              onClick={handleGuest} 
              className="w-full py-3 mb-4 bg-white border-1.5 border-[#D4E8D4] text-[#6B7C6E] text-sm font-semibold rounded-xl hover:bg-[#F0F7F0] hover:border-[#4A7C59] hover:text-[#4A7C59] transition-all duration-200"
            >
              Continue as Guest
            </button>
            <div className="bg-[#F8FBF8] border border-[#D4E8D4] rounded-xl p-4">
              <p className="text-[#9BAD9B] text-xs font-semibold tracking-wider uppercase mb-2">Demo Credentials</p>
              <p className="text-[#6B7C6E] text-xs mb-1"><span className="text-[#2C3E2E] font-semibold">Buyer:</span> buyer@msuiit.edu.ph / buyer123</p>
              <p className="text-[#6B7C6E] text-xs"><span className="text-[#2C3E2E] font-semibold">Seller:</span> seller@msuiit.edu.ph / seller123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}