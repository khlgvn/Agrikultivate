import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import { Home, ShoppingBag, Heart, Search, LogIn, LogOut, X, ChevronRight, Sprout, Leaf, Users, Info, Box, MessageCircle, Package, ShoppingCart, MapPin, Filter } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { supabase } from '../utils/supabase';
import { useChatState } from '../context/ChatContext';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './LanguageSwitcher';

import { BuyerProfilePage } from './BuyerProfilePage';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { ProductDetailsModal } from './ProductDetailsModal';
import { PurchaseConfirmationModal } from './PurchaseConfirmationModal';
import { MessagesView } from './MessagesView';
import { MyPurchasesPage } from './MyPurchasesPage';
import { CartDrawer } from './CartDrawer';
import { useProducts, Product } from '../context/ProductContext';
import { NotificationDropdown } from './NotificationDropdown';
import { useAuth } from '../context/AuthContext';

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
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [purchaseDetails, setPurchaseDetails] = useState<any>(null);
  const [showCart, setShowCart] = useState(false);
  const [showBuyerTip, setShowBuyerTip] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [buyerAddress, setBuyerAddress] = useState<{ city: string; province: string } | null>(null);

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

  // Sorting logic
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
    return 0; // Maintain default order otherwise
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

  return (
    <div className="flex h-screen bg-[#F8FAF8] overflow-hidden font-sans text-[#2C3E2E]">
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => { setShowLogoutConfirm(false); onLogout?.(); }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
      {showCart && <CartDrawer onClose={() => setShowCart(false)} />}

      <aside className="w-[240px] shrink-0 bg-white border-r border-[#E8EDE8] flex flex-col p-5 shadow-sm z-10">
        <div className="flex items-center gap-3 px-2 mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-xl shrink-0 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] flex items-center justify-center shadow-md shadow-[#4A7C59]/20">
            <Sprout size={18} className="text-white" />
          </div>
          <span className="text-[#2C3E2E] font-extrabold text-[15px] tracking-tight whitespace-nowrap">Agrikultivate</span>
        </div>

        <p className="text-[#9BAD9B] text-[10px] font-bold tracking-widest uppercase px-2 mb-2">Menu</p>
        <nav className="flex-1 flex flex-col gap-1">
          {[
            { id: 'home', label: t('nav.home'), icon: Home, path: '/' },
            { id: 'marketplace', label: t('nav.browseProducts'), icon: ShoppingBag, path: '/marketplace' },
            ...(isLoggedIn ? [{ id: 'cart', label: t('nav.cart'), icon: ShoppingCart, onClick: () => setShowCart(true), badge: cart.length }] : []),
            ...(isLoggedIn ? [{ id: 'messages', label: t('nav.messages'), icon: MessageCircle, path: '/messages' }] : []),
            ...(isLoggedIn ? [{ id: 'orders', label: t('nav.myOrders'), icon: Package, path: '/orders' }] : []),
          ].map(({ id, label, icon: Icon, path, onClick, badge }) => {
            const active = path ? (location.pathname === path || (path === '/' && location.pathname === '')) : false;
            return (
              <button
                key={id}
                onClick={onClick || (() => navigate(path!))}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer w-full text-left text-[13px] transition-all duration-200 group ${
                  active ? 'bg-[#4A7C59] text-white font-semibold shadow-md shadow-[#4A7C59]/20' : 'bg-transparent text-[#4A6250] font-medium hover:bg-[#F0F7F0] hover:text-[#4A7C59]'
                }`}
              >
                <Icon size={18} className={`shrink-0 transition-colors ${active ? 'text-white' : 'text-[#9BAD9B] group-hover:text-[#4A7C59]'}`} />
                <span className="whitespace-nowrap overflow-hidden text-ellipsis flex-1">{label}</span>
                {badge ? <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-white text-[#4A7C59]' : 'bg-[#4A7C59] text-white'}`}>{badge}</span> : null}
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-2 border-t border-[#E8EDE8]">
          {!isLoggedIn ? (
            <button onClick={() => navigate('/login')} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-transparent text-[#4A7C59] text-[13px] font-semibold hover:bg-[#F0F7F0] transition-colors w-full">
              <LogIn size={18} className="shrink-0" />
              <span>{t('nav.signIn')}</span>
            </button>
          ) : (
            <div className="flex flex-col gap-1">
              <button onClick={() => navigate('/profile')} className="flex items-center gap-3 px-2 py-2 rounded-xl bg-[#F0F7F0] hover:bg-[#E8F4E8] transition-colors w-full">
                <Avatar className="w-8 h-8 shrink-0 border-2 border-[#7FB069] shadow-sm">
                  <AvatarFallback className="bg-[#4A7C59] text-white text-[10px] font-bold">
                    {getInitials(fullName || userEmail?.split('@')[0] || '')}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left flex-1 min-w-0">
                  <p className="text-[#2C3E2E] text-xs font-bold whitespace-nowrap overflow-hidden text-ellipsis mb-0.5">{fullName || userEmail?.split('@')[0]}</p>
                  <p className="text-[#4A7C59] text-[10px] font-medium">{t('nav.buyer')}</p>
                </div>
              </button>
              <button onClick={() => setShowLogoutConfirm(true)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-transparent text-[#9BAD9B] text-[13px] font-medium hover:bg-red-50 hover:text-red-600 transition-colors group w-full">
                <LogOut size={16} className="shrink-0 group-hover:text-red-500 transition-colors" />
                <span>{t('nav.signOut')}</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden relative">
        <header className="bg-white/80 backdrop-blur-md border-b border-[#E8EDE8] px-8 py-5 flex items-center justify-between gap-4 sticky top-0 z-10">
          <div>
            <h1 className="text-[#2C3E2E] text-xl font-bold m-0 leading-tight">
              {isLoggedIn ? t('header.hello', { name: fullName || userEmail?.split('@')[0] }) : t('header.welcome')}
            </h1>
            <p className="text-[#6B7C6E] text-[13px] mt-1 font-normal">{t('header.subtitle')}</p>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            {!isLoggedIn ? (
              <button onClick={() => navigate('/login')} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white text-[13px] font-bold shadow-md shadow-[#4A7C59]/20 hover:-translate-y-0.5 transition-all">{t('header.signInToBuy')}</button>
            ) : <NotificationDropdown />}
          </div>
        </header>

        <div className="p-8 flex-1 max-w-[1200px] w-full mx-auto">
          <Routes>
            <Route path="/" element={
              <div className="page-enter">
                <div className="bg-gradient-to-br from-[#2C3E2E] via-[#4A7C59] to-[#7FB069] rounded-3xl p-10 mb-8 relative overflow-hidden shadow-xl shadow-[#4A7C59]/10">
                  <div className="relative z-10">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#E8C547]/20 text-[#E8C547] rounded-full text-xs font-bold mb-4 border border-[#E8C547]/30 backdrop-blur-sm">
                      <Leaf size={14} /> {t('home.freshDaily')}
                    </span>
                    <h2 className="text-white text-4xl font-extrabold mb-3 leading-tight">{t('home.discoverFresh')}<br />{t('home.localAgriculture')}</h2>
                    <p className="text-white/80 text-sm mb-8 max-w-md leading-relaxed">{t('home.heroDesc')}</p>
                    <button onClick={() => navigate('/marketplace')} className="px-6 py-3 bg-[#E8C547] text-[#2C3E2E] rounded-xl text-sm font-extrabold inline-flex items-center gap-2 shadow-lg hover:bg-[#F4D14E] hover:-translate-y-0.5 transition-all">
                      {t('home.shopNow')} <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-10">
                  {[{ Icon: Sprout, count: `${products.length}+`, label: t('home.freshProducts') }, { Icon: Users, count: '50+', label: t('home.localFarmers') }].map(({ Icon, count, label }) => (
                    <div key={label} className="bg-white border border-[#D4E8D4] rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-center mb-3 text-[#4A7C59]"><Icon size={36} /></div>
                      <p className="text-[#2C3E2E] text-3xl font-extrabold mb-1">{count}</p>
                      <p className="text-[#6B7C6E] text-[13px] font-medium">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[#2C3E2E] text-lg font-bold">{t('home.featuredProducts')}</h3>
                  <button onClick={() => navigate('/marketplace')} className="flex items-center gap-1 text-[#4A7C59] text-[13px] font-bold bg-transparent border-none cursor-pointer hover:text-[#2C3E2E] transition-colors">
                    {t('home.viewAll')} <ChevronRight size={16} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {featuredProducts.map(p => <ProductCard key={p.id} product={p} onFavorite={!isLoggedIn ? onLoginPrompt : () => {}} onClick={() => setSelectedProduct(p)} />)}
                </div>
              </div>
            } />

            <Route path="/marketplace" element={
              <div className="page-enter">
                {showBuyerTip && (
                  <div className="flex items-start gap-4 bg-[#FFF9E6] border border-[#F4E094] rounded-2xl p-4 mb-6 relative shadow-sm">
                    <div className="w-10 h-10 bg-[#E8C547] rounded-xl flex items-center justify-center shrink-0 shadow-inner"><Info size={20} className="text-white" /></div>
                    <div className="flex-1 pr-6 pt-0.5">
                      <p className="text-[#2C3E2E] font-bold text-[13px] mb-1">{t('marketplace.howToPurchase')}</p>
                      <p className="text-[#6B7C6E] text-[13px] leading-relaxed">{t('marketplace.howToPurchaseDesc')}</p>
                    </div>
                    <button onClick={() => setShowBuyerTip(false)} className="absolute top-4 right-4 w-7 h-7 bg-white border border-[#F4E094] rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"><X size={14} className="text-[#6B7C6E]" /></button>
                  </div>
                )}

                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="relative flex-1 group">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder={t('marketplace.searchPlaceholder')}
                      className="w-full bg-white border-2 border-[#D4E8D4] rounded-2xl pl-11 pr-4 py-3.5 text-[14px] text-[#2C3E2E] outline-none transition-all focus:border-[#4A7C59] shadow-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setSortBy(sortBy === 'nearest' ? 'newest' : 'nearest')}
                      className={`flex items-center gap-2 px-4 py-3.5 rounded-2xl border-2 transition-all text-sm font-bold ${sortBy === 'nearest' ? 'bg-[#4A7C59] text-white border-[#4A7C59]' : 'bg-white text-[#6B7C6E] border-[#D4E8D4]'}`}
                    >
                      <Filter size={16} />
                      {sortBy === 'nearest' ? 'Near Me' : 'All Products'}
                    </button>
                  </div>
                </div>

                <div className="flex gap-2.5 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                  {CATEGORIES.map(cat => (
                    <button key={cat} onClick={() => setActiveTab(cat)} className={`px-5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 transition-all ${activeTab === cat ? 'bg-[#4A7C59] text-white shadow-md' : 'bg-white text-[#6B7C6E] border-2 border-[#D4E8D4] hover:border-[#4A7C59]/50'}`}>{cat}</button>
                  ))}
                </div>

                <p className="text-[#6B7C6E] text-[13px] mb-5 font-medium">
                  {buyerAddress && sortBy === 'nearest' && (
                    <span className="flex items-center gap-1 text-[#4A7C59] mb-2 font-bold uppercase tracking-wider text-[10px]">
                      <MapPin size={10} /> Local products from {buyerAddress.city} shown first
                    </span>
                  )}
                  <strong className="text-[#2C3E2E] font-bold text-[14px]">{sortedProducts.length}</strong> {t('marketplace.productsAvailable', { count: sortedProducts.length })}
                </p>

                {sortedProducts.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#D4E8D4] shadow-sm">
                    <div className="flex justify-center mb-4 text-[#9BAD9B]"><Box size={48} /></div>
                    <p className="text-[#2C3E2E] font-bold text-lg mb-1">{t('marketplace.noProductsFound')}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {sortedProducts.map(p => <ProductCard key={p.id} product={p} onFavorite={!isLoggedIn ? onLoginPrompt : () => {}} onClick={() => setSelectedProduct(p)} />)}
                  </div>
                )}
              </div>
            } />

            {isLoggedIn && <Route path="/messages" element={<div className="page-enter"><MessagesView userType="buyer" /></div>} />}
            {isLoggedIn && <Route path="/orders" element={<div className="page-enter"><MyPurchasesPage onClose={() => navigate('/')} /></div>} />}
          </Routes>
        </div>
      </main>

      {selectedProduct && <ProductDetailsModal product={selectedProduct} onClose={() => setSelectedProduct(null)} onPurchase={d => { setPurchaseDetails(d); setSelectedProduct(null); }} isLoggedIn={isLoggedIn} onLoginPrompt={onLoginPrompt} onChatSeller={s => { setSelectedProduct(null); if (s) openChat(s); }} />}
      {purchaseDetails && <PurchaseConfirmationModal purchaseDetails={purchaseDetails} onClose={() => setPurchaseDetails(null)} onViewOrders={() => { setPurchaseDetails(null); navigate('/orders'); }} />}
    </div>
  );
}

function ProductCard({ product, onFavorite, onClick }: any) {
  return (
    <div onClick={onClick} className="group bg-white border-2 border-[#F0F7F0] rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-2xl hover:shadow-[#4A7C59]/10 hover:-translate-y-2 hover:border-[#4A7C59] flex flex-col h-full">
      <div className="relative h-48 bg-[#F8FBF8] overflow-hidden shrink-0">
        <ImageWithFallback src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <button onClick={e => { e.stopPropagation(); onFavorite(); }} className="absolute top-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center border-2 border-[#F0F7F0] shadow-sm hover:text-red-500 transition-all z-10"><Heart size={16} /></button>
        <div className="absolute bottom-4 left-4"><span className="px-3 py-1 bg-[#4A7C59] text-white rounded-lg text-[10px] font-black uppercase tracking-wider shadow-md">{product.category}</span></div>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-[#2C3E2E] text-base font-black mb-1 line-clamp-1 tracking-tight group-hover:text-[#4A7C59] transition-colors">{product.name}</h3>
        <p className="text-[#6B7C6E] text-xs mb-4 flex items-center gap-1 font-bold"><MapPin size={10} className="text-[#4A7C59]" /> {product.location || 'Local'}</p>
        <div className="mt-auto flex items-center justify-between">
          <span className="text-[#4A7C59] text-xl font-black tracking-tighter">₱{product.price.toLocaleString()}</span>
          <span className="px-4 py-2 bg-[#F0F7F0] text-[#4A7C59] rounded-xl text-xs font-black group-hover:bg-[#4A7C59] group-hover:text-white transition-all">Details</span>
        </div>
      </div>
    </div>
  );
}