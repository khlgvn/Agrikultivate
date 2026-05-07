import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route, useParams } from 'react-router-dom';
import {
  Home, ShoppingBag, Search, LogIn, LogOut, X,
  ChevronRight, Sprout, Leaf, Users, Info, Box, MessageCircle,
  Package, ShoppingCart, MapPin, Filter, Settings
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getInitials } from './ui/utils';
import { supabase } from '../utils/supabase';
import { useChatState } from '../context/ChatContext';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './LanguageSwitcher';

import { BuyerProfilePage } from './BuyerProfilePage';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { ProductDetailsPage } from './ProductDetailsPage';
import { PurchaseConfirmationModal } from './PurchaseConfirmationModal';
import { MessagesView } from './MessagesView';
import { MyPurchasesPage } from './MyPurchasesPage';
import { CartDrawer } from './CartDrawer';
import { useProducts, Product } from '../context/ProductContext';
import { NotificationDropdown } from './NotificationDropdown';
import { useAuth } from '../context/AuthContext';
import { PublicSellerProfile } from './PublicSellerProfile';

interface BuyerViewProps {
  products: Product[];
  onLoginPrompt: () => void;
  isLoggedIn: boolean;
  userEmail?: string;
  onLogout?: () => void;
  profilePicture?: string;
  onProfilePictureChange?: (picture: string) => void;
  fullName?: string;
  onFullNameChange?: (name: string) => void;
}

const CATEGORIES = ['All', 'Vegetables', 'Fruits', 'Grains', 'Dairy & Eggs', 'Herbs', 'Pantry'];

export function BuyerView({
  products, onLoginPrompt, isLoggedIn, userEmail, onLogout,
  profilePicture, onProfilePictureChange, fullName, onFullNameChange,
}: BuyerViewProps) {
  const { userId } = useAuth();
  const { openChat } = useChatState();
  const { t } = useTranslation();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('All');
  const [sortBy, setSortBy] = useState<'nearest' | 'newest'>('nearest');

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [purchaseDetails, setPurchaseDetails] = useState<any>(null);
  const [showCart, setShowCart] = useState(false);
  const [showBuyerTip, setShowBuyerTip] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [buyerAddress, setBuyerAddress] = useState<{ city: string; province: string } | null>(null);
  const [currentAvatarUrl, setCurrentAvatarUrl] = useState<string | null>(profilePicture || null);

  const { cart } = useProducts();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn && userId) {
      supabase.from('addresses')
        .select('city, province')
        .eq('user_id', userId)
        .eq('is_default', true)
        .single()
        .then(({ data }) => {
          if (data) setBuyerAddress(data);
        });
    }
  }, [isLoggedIn, userId]);

  useEffect(() => {
    if (profilePicture) {
      setCurrentAvatarUrl(profilePicture);
      return;
    }

    if (!isLoggedIn || !userId) return;

    supabase
      .from('users')
      .select('profile_picture')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        setCurrentAvatarUrl(data?.profile_picture || null);
      });
  }, [profilePicture, isLoggedIn, userId]);

  useEffect(() => {
    const fetchFeatured = async () => {
      const { data, error } = await supabase.rpc('get_featured_products');
      if (!error && data) {
        // Hydrate featured with location info
        const { data: addrData } = await supabase
          .from('addresses')
          .select('user_id, city, province')
          .in('user_id', data.map((p: any) => p.seller_id))
          .eq('is_default', true);
        
        const hydrated = data.map((p: any) => {
          const addr = addrData?.find(a => a.user_id === p.seller_id);
          return { ...p, city: addr?.city, province: addr?.province, location: addr ? `${addr.city}, ${addr.province}` : 'Local' };
        });
        setFeaturedProducts(hydrated);
      }
    };
    fetchFeatured();
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesCat = activeTab === 'All' || p.category?.toLowerCase() === activeTab.toLowerCase();
    const matchesSearch = !searchQuery
      || p.name?.toLowerCase().includes(searchQuery.toLowerCase())
      || p.seller_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'nearest' && buyerAddress) {
      const aInCity = a.city === buyerAddress.city;
      const bInCity = b.city === buyerAddress.city;
      if (aInCity && !bInCity) return -1;
      if (!aInCity && bInCity) return 1;

      const aInProv = a.province === buyerAddress.province;
      const bInProv = b.province === buyerAddress.province;
      if (aInProv && !bInProv) return -1;
      if (!aInProv && bInProv) return 1;
    }
    return 0;
  });

  if (location.pathname === '/profile' && isLoggedIn && userEmail) {
    return (
      <BuyerProfilePage
        userEmail={userEmail}
        onClose={() => navigate('/')}
        profilePicture={profilePicture}
        onProfilePictureChange={onProfilePictureChange}
        fullName={fullName}
        onFullNameChange={onFullNameChange}
      />
    );
  }

  const navItems = [
    { id: 'home', label: t('nav.home'), icon: Home, path: '/' },
    { id: 'marketplace', label: t('nav.browseProducts'), icon: ShoppingBag, path: '/marketplace' },
    ...(isLoggedIn ? [
      { id: 'cart', label: t('nav.cart'), icon: ShoppingCart, onClick: () => setShowCart(true), badge: cart.length },
      { id: 'messages', label: t('nav.messages'), icon: MessageCircle, path: '/messages' },
      { id: 'orders', label: t('nav.myOrders'), icon: Package, path: '/orders' },
    ] : []),
  ];

  function SellerProfileRoute() {
    const { sellerId } = useParams();
    const routeState = location.state as { sellerName?: string } | null;

    return (
      <PublicSellerProfile
        sellerId={sellerId || ''}
        sellerName={routeState?.sellerName || ''}
        onClose={() => navigate(-1)}
        onChatSeller={profileSellerId => {
          if (profileSellerId) openChat(profileSellerId);
        }}
      />
    );
  }

  return (
    <div className="flex h-screen bg-[#F5F7F5] overflow-hidden font-sans text-[#2C3E2E]">
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => { setShowLogoutConfirm(false); onLogout?.(); }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
      {showCart && <CartDrawer onClose={() => setShowCart(false)} />}

      {/* ── Premium Sidebar ── */}
      <aside className="w-[260px] shrink-0 bg-[#2C3E2E] flex flex-col shadow-2xl z-20">
        {/* Logo */}
        <div 
          className="flex items-center gap-3 px-6 py-6 cursor-pointer border-b border-white/10" 
          onClick={() => navigate('/')}
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#4A7C59] to-[#7FB069] flex items-center justify-center shadow-lg shadow-black/20 border border-white/10">
            <Sprout size={20} className="text-white" />
          </div>
          <div>
            <span className="text-white font-black text-[15px] tracking-tight">Agrikultivate</span>
            <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Marketplace</p>
          </div>
        </div>

        {/* Nav */}
        <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
          <p className="text-white/30 text-[9px] font-black uppercase tracking-[0.2em] px-3 mb-4">Menu</p>
          {navItems.map(({ id, label, icon: Icon, path, onClick, badge }) => {
            const isActive = path ? (location.pathname === path || (path === '/' && location.pathname === '')) : false;
            return (
              <button
                key={id}
                onClick={onClick || (() => navigate(path!))}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-[13px] font-bold transition-all duration-200 group ${
                  isActive
                    ? 'bg-[#4A7C59] text-white shadow-lg shadow-[#4A7C59]/30'
                    : 'text-white/60 hover:bg-white/8 hover:text-white'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                  isActive ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'
                }`}>
                  <Icon size={16} className={isActive ? 'text-white' : 'text-white/60 group-hover:text-white'} />
                </div>
                <span className="flex-1 truncate">{label}</span>
                {badge ? (
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${
                    isActive ? 'bg-white text-[#4A7C59]' : 'bg-[#4A7C59] text-white'
                  }`}>
                    {badge}
                  </span>
                ) : (
                  isActive && <div className="w-1.5 h-1.5 rounded-full bg-white/60" />
                )}
              </button>
            );
          })}
        </div>

        {/* ── Profile / Settings CTA ── */}
        <div className="px-4 pb-4 border-t border-white/10 pt-4 space-y-2">
          {!isLoggedIn ? (
            <button
              onClick={() => navigate('/login')}
              className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white text-[13px] font-bold shadow-lg shadow-[#4A7C59]/20 hover:-translate-y-0.5 transition-all"
            >
              <LogIn size={18} />
              <span>{t('nav.signIn')}</span>
            </button>
          ) : (
            <>
              {/* Settings button — prominent */}
              <button
                onClick={() => navigate('/profile')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
                  location.pathname === '/profile'
                    ? 'bg-[#4A7C59] text-white'
                    : 'text-white/60 hover:bg-white/8 hover:text-white'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                  location.pathname === '/profile' ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'
                }`}>
                  <Settings size={16} className="text-inherit" />
                </div>
                <span className="text-[13px] font-bold flex-1 text-left">Settings</span>
                <ChevronRight size={14} className="opacity-40 group-hover:opacity-80 transition-opacity" />
              </button>

              {/* Profile card */}
              <button
                onClick={() => navigate('/profile')}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-200 group"
              >
                <Avatar className="w-10 h-10 shrink-0 border-2 border-[#7FB069] shadow-lg">
                  {currentAvatarUrl && (
                    <AvatarImage
                      src={currentAvatarUrl}
                      alt={fullName || userEmail?.split('@')[0] || 'User'}
                      className="object-cover"
                    />
                  )}
                  <AvatarFallback className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] text-white text-sm font-black">
                    {getInitials(fullName || userEmail?.split('@')[0] || '')}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left flex-1 min-w-0">
                  <p className="text-white font-bold text-xs truncate">{fullName || userEmail?.split('@')[0]}</p>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Buyer Account</p>
                </div>
                <ChevronRight size={14} className="text-white/30 group-hover:text-white/60 transition-colors" />
              </button>

              {/* Logout */}
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 group"
              >
                <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-red-500/5 group-hover:bg-red-500/10">
                  <LogOut size={15} />
                </div>
                <span className="text-[12px] font-bold">Sign Out</span>
              </button>
            </>
          )}
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="bg-white border-b border-[#E8EDE8] px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-50 shrink-0 shadow-sm">
          <div>
            <h1 className="text-[#2C3E2E] text-lg font-black leading-tight tracking-tight">
              {isLoggedIn ? t('header.hello', { name: fullName?.split(' ')[0] || userEmail?.split('@')[0] }) : t('header.welcome')}
            </h1>
            <p className="text-[#9BAD9B] text-xs font-bold mt-0.5">{t('header.subtitle')}</p>
          </div>
          <div className="flex items-center gap-3">
            {!isLoggedIn ? (
              <button
                onClick={() => navigate('/login')}
                className="px-5 py-2.5 rounded-xl bg-[#4A7C59] text-white text-[13px] font-black shadow-lg shadow-[#4A7C59]/20 hover:bg-[#7FB069] transition-all"
              >
                {t('header.signInToBuy')}
              </button>
            ) : (
              <NotificationDropdown />
            )}
            <LanguageSwitcher />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-[1200px] w-full mx-auto">
            <Routes>
              <Route path="/" element={
                <div className="animate-in fade-in slide-in-from-bottom-3 duration-500">
                  {/* Hero Section */}
                  <div className="bg-gradient-to-br from-[#2C3E2E] via-[#4A7C59] to-[#7FB069] rounded-[32px] p-12 mb-10 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-1/3 h-full bg-white/5 skew-x-[-20deg] translate-x-1/2" />
                    <div className="relative z-10">
                      <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md text-[#E8C547] rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-white/10">
                        <Leaf size={14} className="fill-[#E8C547]/20" /> {t('home.freshDaily')}
                      </span>
                      <h2 className="text-white text-5xl font-black mb-4 leading-[1.1] tracking-tighter">
                        {t('home.discoverFresh')}<br />
                        <span className="text-[#E8C547]">{t('home.localAgriculture')}</span>
                      </h2>
                      <p className="text-white/70 text-base mb-10 max-w-md font-medium leading-relaxed">
                        {t('home.heroDesc')}
                      </p>
                      <button 
                        onClick={() => navigate('/marketplace')} 
                        className="px-8 py-4 bg-[#E8C547] text-[#2C3E2E] rounded-2xl text-[15px] font-black inline-flex items-center gap-3 shadow-xl hover:bg-[#F4D14E] hover:-translate-y-1 transition-all active:scale-95"
                      >
                        {t('home.shopNow')} <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-12">
                    {[{ Icon: Sprout, count: `${products.length}+`, label: t('home.freshProducts'), color: '#4A7C59' }, { Icon: Users, count: '50+', label: t('home.localFarmers'), color: '#E8C547' }].map(({ Icon, count, label, color }) => (
                      <div key={label} className="bg-white border-2 border-[#F0F7F0] rounded-[24px] p-8 text-center shadow-sm hover:shadow-md transition-all group">
                        <div className="flex justify-center mb-4">
                          <div className="w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110" style={{ backgroundColor: `${color}10`, color: color }}>
                            <Icon size={32} />
                          </div>
                        </div>
                        <p className="text-[#2C3E2E] text-4xl font-black mb-1 tracking-tighter">{count}</p>
                        <p className="text-[#9BAD9B] text-xs font-black uppercase tracking-widest">{label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-[#2C3E2E] text-2xl font-black tracking-tight">{t('home.featuredProducts')}</h3>
                      <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-1">Handpicked fresh for you</p>
                    </div>
                    <button 
                      onClick={() => navigate('/marketplace')} 
                      className="group flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-[#F0F7F0] text-[#4A7C59] text-[13px] font-black rounded-xl hover:border-[#4A7C59] hover:bg-[#F0F7F0] transition-all"
                    >
                      {t('home.viewAll')} <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredProducts.map(p => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        onFavorite={!isLoggedIn ? onLoginPrompt : () => {}}
                        onClick={() => navigate(`/product/${p.id}`)}
                        onSellerClick={() => navigate(`/seller-profile/${p.seller_id}`, {
                          state: { sellerName: p.seller || p.seller_name || '' },
                        })}
                      />
                    ))}
                  </div>
                </div>
              } />

              <Route path="/marketplace" element={
                <div className="animate-in fade-in slide-in-from-bottom-3 duration-500">
                  {showBuyerTip && (
                    <div className="flex items-start gap-5 bg-white border-2 border-[#E8C547]/30 rounded-[24px] p-6 mb-8 relative shadow-sm overflow-hidden group">
                      <div className="absolute top-0 left-0 w-1 h-full bg-[#E8C547]" />
                      <div className="w-12 h-12 bg-[#FFF9E6] rounded-2xl flex items-center justify-center shrink-0 border border-[#F4E094]"><Info size={24} className="text-[#E8C547]" /></div>
                      <div className="flex-1 pr-8">
                        <p className="text-[#2C3E2E] font-black text-sm mb-1">{t('marketplace.howToPurchase')}</p>
                        <p className="text-[#6B7C6E] text-sm leading-relaxed font-medium">{t('marketplace.howToPurchaseDesc')}</p>
                      </div>
                      <button 
                        onClick={() => setShowBuyerTip(false)} 
                        className="absolute top-4 right-4 w-8 h-8 bg-[#F8FBF8] border border-[#E8EDE8] rounded-xl flex items-center justify-center hover:bg-white hover:border-[#9BAD9B] transition-all"
                      >
                        <X size={14} className="text-[#9BAD9B]" />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <div className="relative flex-1 group">
                      <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder={t('marketplace.searchPlaceholder')}
                        className="w-full bg-white border-2 border-[#E8EDE8] rounded-2xl pl-12 pr-5 py-4 text-[14px] text-[#2C3E2E] font-bold outline-none transition-all focus:border-[#4A7C59] focus:bg-white focus:shadow-lg focus:shadow-[#4A7C59]/5 placeholder-[#C4D5C4]"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setSortBy(sortBy === 'nearest' ? 'newest' : 'nearest')}
                        className={`flex items-center gap-2.5 px-6 py-4 rounded-2xl border-2 transition-all text-[13px] font-black ${
                          sortBy === 'nearest' 
                            ? 'bg-[#4A7C59] text-white border-[#4A7C59] shadow-lg shadow-[#4A7C59]/20' 
                            : 'bg-white text-[#6B7C6E] border-[#E8EDE8] hover:border-[#4A7C59]'
                        }`}
                      >
                        <Filter size={16} />
                        {sortBy === 'nearest' ? 'Near Me' : 'All Products'}
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 mb-8 overflow-x-auto pb-4 custom-scrollbar-horizontal">
                    {CATEGORIES.map(cat => (
                      <button 
                        key={cat} 
                        onClick={() => setActiveTab(cat)} 
                        className={`px-6 py-2.5 rounded-2xl text-[13px] font-black whitespace-nowrap shrink-0 transition-all border-2 ${
                          activeTab === cat 
                            ? 'bg-[#4A7C59] text-white border-[#4A7C59] shadow-lg shadow-[#4A7C59]/20' 
                            : 'bg-white text-[#6B7C6E] border-[#E8EDE8] hover:border-[#4A7C59]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mb-6">
                    <p className="text-[#9BAD9B] text-xs font-black uppercase tracking-widest">
                      {buyerAddress && sortBy === 'nearest' ? (
                        <span className="flex items-center gap-2 text-[#4A7C59]">
                          <MapPin size={12} className="fill-[#4A7C59]/20" /> Showing products near {buyerAddress.city}
                        </span>
                      ) : (
                        <span>Browsing all products</span>
                      )}
                    </p>
                    <p className="text-[#2C3E2E] text-xs font-black uppercase tracking-widest">
                      <span className="text-[#4A7C59]">{sortedProducts.length}</span> Results
                    </p>
                  </div>

                  {sortedProducts.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-[32px] border-2 border-dashed border-[#E8EDE8] shadow-sm">
                      <div className="w-20 h-20 bg-[#F8FBF8] rounded-full flex items-center justify-center mx-auto mb-6 text-[#9BAD9B]">
                        <Box size={40} />
                      </div>
                      <p className="text-[#2C3E2E] font-black text-xl mb-2">{t('marketplace.noProductsFound')}</p>
                      <p className="text-[#9BAD9B] text-sm font-bold">{t('marketplace.tryDifferentSearch')}</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {sortedProducts.map(p => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          onFavorite={!isLoggedIn ? onLoginPrompt : () => {}}
                          onClick={() => navigate(`/product/${p.id}`)}
                          onSellerClick={() => navigate(`/seller-profile/${p.seller_id}`, {
                            state: { sellerName: p.seller || p.seller_name || '' },
                          })}
                        />
                      ))}
                    </div>
                  )}
                </div>
              } />

              <Route path="/product/:productId" element={
                <ProductDetailsPage
                  isLoggedIn={isLoggedIn}
                  onLoginPrompt={onLoginPrompt}
                  onPurchase={setPurchaseDetails}
                  onChatSeller={sellerId => { if (sellerId) openChat(sellerId); }}
                />
              } />

              <Route
                path="/seller-profile/:sellerId"
                element={<SellerProfileRoute />}
              />

              {isLoggedIn && <Route path="/messages" element={<div className="animate-in fade-in duration-400"><MessagesView userType="buyer" /></div>} />}
              {isLoggedIn && <Route path="/orders" element={<div className="animate-in fade-in duration-400"><MyPurchasesPage onClose={() => navigate('/')} /></div>} />}
            </Routes>
          </div>
        </div>
      </main>

      {purchaseDetails && <PurchaseConfirmationModal purchaseDetails={purchaseDetails} onClose={() => setPurchaseDetails(null)} onViewOrders={() => { setPurchaseDetails(null); navigate('/orders'); }} />}
    </div>
  );
}

function ProductCard({ product, onFavorite, onClick, onSellerClick }: any) {
  return (
    <div 
      onClick={onClick} 
      className="group bg-white border-2 border-[#F0F7F0] rounded-[24px] overflow-hidden cursor-pointer transition-all duration-500 hover:shadow-2xl hover:shadow-[#4A7C59]/10 hover:-translate-y-2 hover:border-[#4A7C59] flex flex-col h-full relative"
    >
      <div className="relative h-52 bg-[#F8FBF8] overflow-hidden shrink-0">
        <ImageWithFallback src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute bottom-4 left-4">
          <span className="px-3 py-1.5 bg-[#4A7C59] text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-[#4A7C59]/20">
            {product.category}
          </span>
        </div>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <h3 className="text-[#2C3E2E] text-base font-black mb-1 line-clamp-1 tracking-tight group-hover:text-[#4A7C59] transition-colors">
          {product.name}
        </h3>
        <button
          onClick={e => { e.stopPropagation(); onSellerClick?.(); }}
          className="mb-1 flex items-center gap-1.5 text-[#6B7C6E] text-[11px] font-black uppercase tracking-widest hover:text-[#4A7C59] transition-colors"
        >
          <Users size={12} className="text-[#4A7C59]" />
          <span className="truncate">{product.seller || product.seller_name || 'Seller'}</span>
        </button>
        <p className="text-[#9BAD9B] text-[10px] mb-5 flex items-center gap-1.5 font-black uppercase tracking-wider">
          <MapPin size={12} className="text-[#4A7C59]" /> {product.location || 'Local'}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-[#F0F7F0] pt-4">
          <span className="text-[#4A7C59] text-xl font-black tracking-tighter">₱{product.price.toLocaleString()}</span>
          <div className="w-9 h-9 rounded-xl bg-[#F0F7F0] text-[#4A7C59] flex items-center justify-center group-hover:bg-[#4A7C59] group-hover:text-white transition-all">
            <ChevronRight size={18} />
          </div>
        </div>
      </div>
    </div>
  );
}