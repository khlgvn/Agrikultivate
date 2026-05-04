import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Mail, Lock, Eye, EyeOff, Sprout, ArrowRight, Leaf, Users, Store, Loader2, MapPin, Check, ChevronLeft } from 'lucide-react';
import { supabase } from '../utils/supabase';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './LanguageSwitcher';
import { fetchRegions, fetchProvinces, fetchCities, fetchBarangays, PSGCRegion, PSGCProvince, PSGCCity, PSGCBarangay } from '../utils/locationUtils';

interface LoginPageProps {
  onLogin: (userType: 'buyer' | 'seller', email: string) => void;
  onBrowseAsGuest: () => void;
  initialUserType?: 'buyer' | 'seller';
}

export function LoginPage({ onBrowseAsGuest, initialUserType = 'buyer' }: LoginPageProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [regStep, setRegStep] = useState(1);
  const [userType, setUserType] = useState<'buyer' | 'seller'>(initialUserType);
  
  // Step 1
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Step 2
  const [phoneNumber, setPhoneNumber] = useState('');
  
  // Step 3 (Address)
  const [regions, setRegions] = useState<PSGCRegion[]>([]);
  const [provinces, setProvinces] = useState<PSGCProvince[]>([]);
  const [cities, setCities] = useState<PSGCCity[]>([]);
  const [barangays, setBarangays] = useState<PSGCBarangay[]>([]);
  
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedBarangay, setSelectedBarangay] = useState('');
  const [street, setStreet] = useState('');
  const [zipCode, setZipCode] = useState('');

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLogin && regStep === 3) {
      fetchRegions().then(setRegions).catch(err => toast.error('Failed to load regions'));
    }
  }, [isLogin, regStep]);

  useEffect(() => {
    if (selectedRegion) {
      setProvinces([]);
      setCities([]);
      setBarangays([]);
      fetchProvinces(selectedRegion).then(setProvinces);
    }
  }, [selectedRegion]);

  useEffect(() => {
    if (selectedProvince) {
      setCities([]);
      setBarangays([]);
      fetchCities(selectedProvince).then(setCities);
    }
  }, [selectedProvince]);

  useEffect(() => {
    if (selectedCity) {
      setBarangays([]);
      fetchBarangays(selectedCity).then(setBarangays);
    }
  }, [selectedCity]);

  const handleNextStep = () => {
    if (regStep === 1) {
      if (!email || !password || !username) {
        toast.error('Please fill in all fields');
        return;
      }
      setRegStep(2);
    } else if (regStep === 2) {
      if (!firstName || !lastName || !phoneNumber) {
        toast.error('Please fill in all required fields');
        return;
      }
      setRegStep(3);
    }
  };

  const handlePrevStep = () => {
    setRegStep(prev => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      if (!email || !password) return;
      setLoading(true);
      try {
        let loginEmail = email;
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
        toast.success('Successfully logged in');
      } catch (err: any) {
        toast.error(err.message || 'An error occurred during authentication');
      } finally {
        setLoading(false);
      }
    } else {
      if (regStep < 3) {
        handleNextStep();
        return;
      }
      
      if (!selectedRegion || !selectedProvince || !selectedCity || !selectedBarangay) {
        toast.error('Please complete your address');
        return;
      }

      setLoading(true);
      try {
        const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ');
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role: userType.toUpperCase(),
              phone_number: phoneNumber,
              first_name: firstName,
              middle_name: middleName,
              last_name: lastName,
              full_name: fullName,
              username: username
            }
          }
        });
        
        if (signUpError) throw signUpError;
        
        if (authData.user) {
          const regionName = regions.find(r => r.code === selectedRegion)?.name || '';
          const provinceName = provinces.find(p => p.code === selectedProvince)?.name || '';
          const cityName = cities.find(c => c.code === selectedCity)?.name || '';
          const barangayName = barangays.find(b => b.code === selectedBarangay)?.name || '';
          const fullAddress = `${street ? street + ', ' : ''}${barangayName}, ${cityName}, ${provinceName}, ${regionName} ${zipCode}`;

          const { error: addrError } = await supabase.from('addresses').insert({
            user_id: authData.user.id,
            region: regionName,
            province: provinceName,
            city: cityName,
            barangay: barangayName,
            street: street,
            zip_code: zipCode,
            full_address: fullAddress,
            is_default: true
          });

          if (addrError) console.error('Error saving address:', addrError);
        }

        toast.success('Registration successful. You can now log in.');
        setIsLogin(true);
        setRegStep(1);
      } catch (err: any) {
        toast.error(err.message || 'An error occurred during registration');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleGuest = () => {
    onBrowseAsGuest();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f7f0] via-[#e8f4e8] to-[#f5f9f0] flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-[#4A7C59] opacity-[0.03] rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] bg-[#7FB069] opacity-[0.04] rounded-full blur-[80px] pointer-events-none" />

      <div className="w-full max-w-[920px] bg-white rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(44,62,46,0.08),_0_4px_16px_rgba(44,62,46,0.04)] border border-[#D4E8D4]/50 flex flex-col md:flex-row relative z-10 animate-in fade-in zoom-in-[0.98] duration-500">
        
        <div className="relative overflow-hidden bg-gradient-to-br from-[#2C3E2E] via-[#4A7C59] to-[#7FB069] p-12 flex flex-col justify-between w-full md:w-1/2">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/5 rounded-full" />
          <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-[#E8C547]/10 rounded-full" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/30 shrink-0 shadow-sm">
                <Sprout size={20} className="text-white" />
              </div>
              <span className="text-white text-lg font-bold tracking-tight">Agrikultivate</span>
            </div>

            <h2 className="text-white text-3xl font-extrabold leading-tight mb-4">
              {t('auth.farmToTable')}<br />
              <span className="text-[#E8C547]">{t('auth.marketplace')}</span>
            </h2>
            <p className="text-white/70 text-sm leading-relaxed mb-10">
              {t('auth.tagline')}
            </p>

            <div className="flex flex-col gap-5">
              {[
                { icon: Leaf,  title: t('auth.features.freshOrganic'),     desc: t('auth.features.freshOrganicDesc') },
                { icon: Users, title: t('auth.features.verifiedSellers'),  desc: t('auth.features.verifiedSellersDesc') },
                { icon: Store, title: t('auth.features.easyCommerce'),     desc: t('auth.features.easyCommerceDesc') },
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

        <div className="w-full md:w-1/2 p-12 bg-white flex flex-col justify-center">
          {!isLogin && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-[#4A7C59] uppercase tracking-widest">Step {regStep} of 3</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3].map(s => (
                    <div key={s} className={`h-1.5 w-8 rounded-full transition-all duration-300 ${regStep >= s ? 'bg-[#4A7C59]' : 'bg-[#E8EDE8]'}`} />
                  ))}
                </div>
              </div>
            </div>
          )}

          <h3 className="text-[#2C3E2E] text-2xl font-bold mb-1">
            {isLogin ? t('auth.welcomeBack') : regStep === 1 ? t('auth.createAccount') : regStep === 2 ? 'Personal Information' : 'Address Details'}
          </h3>
          <p className="text-[#6B7C6E] text-sm mb-7">
            {isLogin ? t('auth.signInContinue') : regStep === 1 ? t('auth.joinCommunity') : regStep === 2 ? 'Tell us more about yourself' : 'Where should we deliver your fresh goods?'}
          </p>

          {isLogin && (
            <button
              type="button"
              onClick={() => { setIsLogin(false); setRegStep(1); }}
              className="mb-6 w-full rounded-xl border-2 border-[#4A7C59] bg-[#F0F7F0] px-4 py-3 text-sm font-bold text-[#2C3E2E] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#E8F4E8]"
            >
              {t('auth.newHere')}
            </button>
          )}

          {!isLogin && regStep === 1 && (
            <>
              <p className="text-[#9BAD9B] text-xs font-semibold tracking-wider uppercase mb-3">{t('auth.accountType')}</p>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { type: 'buyer' as const,  Icon: User,        label: t('auth.buyer'),  sub: t('auth.shopProduce') },
                  { type: 'seller' as const, Icon: ShoppingBag, label: t('auth.seller'), sub: t('auth.sellHarvest') },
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

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isLogin ? (
              <>
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">
                    {t('auth.usernameOrEmail')}
                  </label>
                  <div className="relative group">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                    <input 
                      type={email.includes('@') ? 'email' : 'text'} 
                      value={email} 
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Enter username or email"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl pl-10 pr-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">{t('auth.password')}</label>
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
              </>
            ) : regStep === 1 ? (
              <>
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">{t('auth.email')}</label>
                  <div className="relative group">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                    <input 
                      type="email" 
                      value={email} 
                      onChange={e => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl pl-10 pr-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">{t('auth.username')}</label>
                  <div className="relative group">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                    <input 
                      type="text" 
                      value={username} 
                      onChange={e => setUsername(e.target.value)}
                      placeholder="username"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl pl-10 pr-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">{t('auth.password')}</label>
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
              </>
            ) : regStep === 2 ? (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">{t('auth.firstName')}</label>
                    <input 
                      type="text" 
                      value={firstName} 
                      onChange={e => setFirstName(e.target.value)}
                      placeholder="Juan"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">{t('auth.lastName')}</label>
                    <input 
                      type="text" 
                      value={lastName} 
                      onChange={e => setLastName(e.target.value)}
                      placeholder="Dela Cruz"
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">{t('auth.middleName')}</label>
                  <input 
                    type="text" 
                    value={middleName} 
                    onChange={e => setMiddleName(e.target.value)}
                    placeholder="Optional"
                    className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                  />
                </div>
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">{t('auth.phoneNumber')}</label>
                  <input 
                    type="tel" 
                    value={phoneNumber} 
                    onChange={e => setPhoneNumber(e.target.value)}
                    placeholder="09XX XXX XXXX"
                    className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Region</label>
                    <select
                      value={selectedRegion}
                      onChange={e => setSelectedRegion(e.target.value)}
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                    >
                      <option value="">Select Region</option>
                      {regions.map(r => <option key={r.code} value={r.code}>{r.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Province</label>
                    <select
                      value={selectedProvince}
                      onChange={e => setSelectedProvince(e.target.value)}
                      disabled={!selectedRegion}
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10 disabled:opacity-50"
                    >
                      <option value="">Select Province</option>
                      {provinces.map(p => <option key={p.code} value={p.code}>{p.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">City/Mun</label>
                    <select
                      value={selectedCity}
                      onChange={e => setSelectedCity(e.target.value)}
                      disabled={!selectedProvince}
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10 disabled:opacity-50"
                    >
                      <option value="">Select City</option>
                      {cities.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Barangay</label>
                    <select
                      value={selectedBarangay}
                      onChange={e => setSelectedBarangay(e.target.value)}
                      disabled={!selectedCity}
                      className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10 disabled:opacity-50"
                    >
                      <option value="">Select Barangay</option>
                      {barangays.map(b => <option key={b.code} value={b.code}>{b.name}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[#6B7C6E] text-xs font-semibold tracking-wide uppercase mb-2">Street (Optional)</label>
                  <input 
                    type="text" 
                    value={street} 
                    onChange={e => setStreet(e.target.value)}
                    placeholder="House No., Street Name"
                    className="w-full bg-[#F8FBF8] border-1.5 border-[#D4E8D4] text-[#2C3E2E] text-sm rounded-xl px-4 py-3 outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
                  />
                </div>
              </>
            )}

            <div className="flex gap-3 mt-4">
              {!isLogin && regStep > 1 && (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="w-1/3 border-2 border-[#D4E8D4] text-[#6B7C6E] py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#F0F7F0] hover:border-[#4A7C59] hover:text-[#4A7C59] transition-all duration-200"
                >
                  <ChevronLeft size={16} />
                  Back
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(74,124,89,0.25)] hover:shadow-[0_6px_20px_rgba(74,124,89,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed ${!isLogin && regStep > 1 ? 'flex-1' : ''}`}
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>
                    {isLogin ? t('auth.signIn') : regStep === 3 ? t('auth.register') : 'Continue'}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>

          {isLogin && (
            <div className="mt-6 pt-6 border-t border-[#E8F0E8]">
              <button 
                onClick={handleGuest} 
                className="w-full py-3 mb-4 bg-white border-1.5 border-[#D4E8D4] text-[#6B7C6E] text-sm font-semibold rounded-xl hover:bg-[#F0F7F0] hover:border-[#4A7C59] hover:text-[#4A7C59] transition-all duration-200"
              >
                {t('auth.continueAsGuest')}
              </button>
            </div>
          )}
          
          {!isLogin && (
            <button
              onClick={() => setIsLogin(true)}
              className="mt-4 text-[#4A7C59] text-sm font-semibold hover:underline"
            >
              Already have an account? Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}