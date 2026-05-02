import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import { Home, ShoppingBag, Heart, Search, LogIn, LogOut, X, ChevronRight, Sprout, Leaf, Users, Info, Box, MessageCircle, Package, ShoppingCart } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { supabase } from '../utils/supabase';
import { useChatState } from '../context/ChatContext';

import { BuyerProfilePage } from './BuyerProfilePage';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { ProductDetailsModal } from './ProductDetailsModal';
import { PurchaseConfirmationModal } from './PurchaseConfirmationModal';
import { MessagesView } from './MessagesView';
import { MyPurchasesPage } from './MyPurchasesPage';
import { CartDrawer } from './CartDrawer';
import { useProducts } from '../context/ProductContext';
import { NotificationDropdown } from './NotificationDropdown';

interface BuyerViewProps {
  products: any[];
  onLoginPrompt: () => void;
  isLoggedIn: boolean;
  userEmail?: string;
  onSellerSignup?: () => void;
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
  const { openChat } = useChatState();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('All');

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [purchaseDetails, setPurchaseDetails] = useState<any>(null);
  const [showCart, setShowCart] = useState(false);
  const [showBuyerTip, setShowBuyerTip] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);

  const { cart } = useProducts();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('openOrders') === 'true') {
      // Navigate to /orders page directly
      navigate('/orders', { replace: true });
    }
  }, [location.search, navigate]);

  useEffect(() => {
    const fetchFeatured = async () => {
      const { data, error } = await supabase.rpc('get_featured_products');
      if (!error && data) {
        setFeaturedProducts(data);
      }
    };
    fetchFeatured();
  }, []);

  const savedAddresses = [
    { id: '1', fullAddress: 'MSU-IIT Campus, Tibanga, Iligan City', isDefault: true },
    { id: '2', fullAddress: 'Engineering Building, Room 204, MSU-IIT', isDefault: false },
  ];

  const filteredProducts = products.filter(p => {
    const matchesCat = activeTab === 'All' || p.category?.toLowerCase() === activeTab.toLowerCase();
    const matchesSearch = !searchQuery
      || p.name?.toLowerCase().includes(searchQuery.toLowerCase())
      || p.seller?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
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
      {showCart && <CartDrawer onClose={() => setShowCart(false)} savedAddresses={savedAddresses} />}

      {/* ── Sidebar ── */}
      <aside className="w-[240px] shrink-0 bg-white border-r border-[#E8EDE8] flex flex-col p-5 shadow-sm z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-xl shrink-0 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] flex items-center justify-center shadow-md shadow-[#4A7C59]/20">
            <Sprout size={18} className="text-white" />
          </div>
          <span className="text-[#2C3E2E] font-extrabold text-[15px] tracking-tight whitespace-nowrap">
            Agrikultivate
          </span>
        </div>

        {/* Nav label */}
        <p className="text-[#9BAD9B] text-[10px] font-bold tracking-widest uppercase px-2 mb-2">
          Menu
        </p>

        {/* Nav items */}
        <nav className="flex-1 flex flex-col gap-1">
          {[
            { id: 'home', label: 'Home', icon: Home, path: '/' },
            { id: 'marketplace', label: 'Browse Products', icon: ShoppingBag, path: '/marketplace' },
            ...(isLoggedIn ? [{ id: 'cart', label: 'Cart', icon: ShoppingCart, onClick: () => setShowCart(true), badge: cart.length }] : []),
            ...(isLoggedIn ? [{ id: 'messages', label: 'Messages', icon: MessageCircle, path: '/messages' }] : []),
            ...(isLoggedIn ? [{ id: 'orders', label: 'My Orders', icon: Package, path: '/orders' }] : []),
          ].map(({ id, label, icon: Icon, path, onClick, badge }) => {
            const active = path ? (location.pathname === path || (path === '/' && location.pathname === '')) : false;
            return (
              <button
                key={id}
                onClick={onClick || (() => navigate(path!))}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer w-full text-left text-[13px] transition-all duration-200 group ${
                  active 
                    ? 'bg-[#4A7C59] text-white font-semibold shadow-md shadow-[#4A7C59]/20' 
                    : 'bg-transparent text-[#4A6250] font-medium hover:bg-[#F0F7F0] hover:text-[#4A7C59]'
                }`}
              >
                <Icon size={18} className={`shrink-0 transition-colors ${active ? 'text-white' : 'text-[#9BAD9B] group-hover:text-[#4A7C59]'}`} />
                <span className="whitespace-nowrap overflow-hidden text-ellipsis flex-1">{label}</span>
                {badge ? (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-white text-[#4A7C59]' : 'bg-[#4A7C59] text-white'} transition-colors`}>
                    {badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Bottom auth button */}
        <div className="pt-4 mt-2 border-t border-[#E8EDE8]">
          {!isLoggedIn ? (
            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer w-full bg-transparent text-[#4A7C59] text-[13px] font-semibold hover:bg-[#F0F7F0] transition-colors"
            >
              <LogIn size={18} className="shrink-0" />
              <span>Sign In</span>
            </button>
          ) : (
            <div className="flex flex-col gap-1">
              {/* Profile pill */}
              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-3 px-2 py-2 rounded-xl border-none cursor-pointer w-full bg-[#F0F7F0] hover:bg-[#E8F4E8] transition-colors"
              >
                <Avatar className="w-8 h-8 shrink-0 border-2 border-[#7FB069] shadow-sm">
                  <AvatarImage src={profilePicture} alt={fullName || 'Profile'} className="object-cover" />
                  <AvatarFallback className="bg-[#4A7C59] text-white text-[10px] font-bold">
                    {getInitials(fullName || userEmail?.split('@')[0] || '')}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left flex-1 min-w-0">
                  <p className="text-[#2C3E2E] text-xs font-bold whitespace-nowrap overflow-hidden text-ellipsis mb-0.5">
                    {fullName || userEmail?.split('@')[0]}
                  </p>
                  <p className="text-[#4A7C59] text-[10px] font-medium">Buyer</p>
                </div>
              </button>
              
              {/* Logout */}
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer w-full bg-transparent text-[#9BAD9B] text-[13px] font-medium hover:bg-red-50 hover:text-red-600 transition-colors group"
              >
                <LogOut size={16} className="shrink-0 group-hover:text-red-500 transition-colors" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden relative">
        {/* Page Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-[#E8EDE8] px-8 py-5 flex items-center justify-between gap-4 sticky top-0 z-10">
          <div>
            <h1 className="text-[#2C3E2E] text-xl font-bold m-0 leading-tight">
              {isLoggedIn ? `Hello, ${fullName || userEmail?.split('@')[0]}` : 'Welcome to Agrikultivate'}
            </h1>
            <p className="text-[#6B7C6E] text-[13px] mt-1 font-normal">
              Discover fresh produce from local farms and growers
            </p>
          </div>
          <div className="flex items-center gap-3">
            {!isLoggedIn ? (
              <button
                onClick={() => navigate('/login')}
                className="px-5 py-2.5 rounded-xl border-none cursor-pointer bg-gradient-to-r from-[#4A7C59] to-[#7FB069] text-white text-[13px] font-bold whitespace-nowrap shadow-md shadow-[#4A7C59]/20 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              >
                Sign In to Buy
              </button>
            ) : (
              <NotificationDropdown />
            )}
          </div>
        </header>

        <div className="p-8 flex-1 max-w-[1200px] w-full mx-auto">
          <Routes>
            {/* ── Home Page ── */}
            <Route path="/" element={
              <div className="page-enter">
                {/* Hero */}
                <div className="bg-gradient-to-br from-[#2C3E2E] via-[#4A7C59] to-[#7FB069] rounded-3xl p-10 mb-8 relative overflow-hidden shadow-xl shadow-[#4A7C59]/10">
                  <div className="absolute -top-16 -right-16 w-60 h-60 bg-[#E8C547]/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute -bottom-20 -left-10 w-72 h-72 bg-white/5 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="relative z-10">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#E8C547]/20 text-[#E8C547] rounded-full text-xs font-bold mb-4 border border-[#E8C547]/30 backdrop-blur-sm">
                      <Leaf size={14} /> Fresh Daily
                    </span>
                    <h2 className="text-white text-4xl font-extrabold mb-3 leading-tight">
                      Discover Fresh<br />Local Agriculture
                    </h2>
                    <p className="text-white/80 text-sm mb-8 max-w-md leading-relaxed">
                      Organic products directly from trusted local farmers in the community. Support local, eat fresh.
                    </p>
                    <button
                      onClick={() => navigate('/marketplace')}
                      className="px-6 py-3 bg-[#E8C547] text-[#2C3E2E] rounded-xl border-none cursor-pointer text-sm font-extrabold inline-flex items-center gap-2 shadow-lg shadow-[#E8C547]/30 hover:bg-[#F4D14E] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                    >
                      Shop Now <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-10">
                  {[
                    { Icon: Sprout, count: `${products.length}+`, label: 'Fresh Products' },
                    { Icon: Users, count: '50+', label: 'Local Farmers' },
                  ].map(({ Icon, count, label }) => (
                    <div key={label} className="bg-white border border-[#D4E8D4] rounded-2xl p-6 text-center shadow-sm hover:shadow-md transition-shadow duration-300">
                      <div className="flex justify-center mb-3 text-[#4A7C59]">
                        <Icon size={36} />
                      </div>
                      <p className="text-[#2C3E2E] text-3xl font-extrabold mb-1">{count}</p>
                      <p className="text-[#6B7C6E] text-[13px] font-medium">{label}</p>
                    </div>
                  ))}
                </div>

                {/* Featured */}
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-[#2C3E2E] text-lg font-bold">Featured Products</h3>
                  <button
                    onClick={() => navigate('/marketplace')}
                    className="flex items-center gap-1 text-[#4A7C59] text-[13px] font-bold bg-transparent border-none cursor-pointer hover:text-[#2C3E2E] transition-colors"
                  >
                    View all <ChevronRight size={16} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {featuredProducts.length > 0 ? (
                    featuredProducts.slice(0, 4).map(p => (
                      <ProductCard key={p.id} product={p} onFavorite={!isLoggedIn ? onLoginPrompt : () => {}} onClick={() => setSelectedProduct(p)} />
                    ))
                  ) : (
                    /* Skeleton placeholder while fetching */
                    Array.from({ length: 4 }).map((_, i) => (
                      <ProductCardSkeleton key={i} />
                    ))
                  )}
                </div>
              </div>
            } />

            {/* ── Marketplace ── */}
            <Route path="/marketplace" element={
              <div className="page-enter">
                {/* Tip banner */}
                {showBuyerTip && (
                  <div className="flex items-start gap-4 bg-[#FFF9E6] border border-[#F4E094] rounded-2xl p-4 mb-6 relative shadow-sm">
                    <div className="w-10 h-10 bg-[#E8C547] rounded-xl flex items-center justify-center shrink-0 shadow-inner">
                      <Info size={20} className="text-white" />
                    </div>
                    <div className="flex-1 pr-6 pt-0.5">
                      <p className="text-[#2C3E2E] font-bold text-[13px] mb-1">How to purchase</p>
                      <p className="text-[#6B7C6E] text-[13px] leading-relaxed">
                        Click any product card to view details, choose quantity, select payment (GCash or Meet Up), and confirm your order.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowBuyerTip(false)}
                      className="absolute top-4 right-4 w-7 h-7 bg-white border border-[#F4E094] rounded-lg flex items-center justify-center cursor-pointer shrink-0 hover:bg-gray-50 transition-colors"
                    >
                      <X size={14} className="text-[#6B7C6E]" />
                    </button>
                  </div>
                )}

                {/* Search bar */}
                <div className="relative mb-6 group">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onClick={!isLoggedIn ? onLoginPrompt : undefined}
                    readOnly={!isLoggedIn}
                    placeholder={isLoggedIn ? 'Search products or sellers...' : 'Sign in to search...'}
                    className="w-full bg-white border-2 border-[#D4E8D4] rounded-2xl pl-11 pr-4 py-3.5 text-[14px] text-[#2C3E2E] outline-none transition-all focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10 shadow-sm"
                  />
                </div>

                {/* Category filters */}
                <div className="flex gap-2.5 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                  {CATEGORIES.map(cat => {
                    const active = activeTab === cat;
                    return (
                      <button
                        key={cat}
                        onClick={() => setActiveTab(cat)}
                        className={`px-5 py-2 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 transition-all duration-200 ${
                          active 
                            ? 'bg-[#4A7C59] text-white border-2 border-[#4A7C59] shadow-md shadow-[#4A7C59]/20' 
                            : 'bg-white text-[#6B7C6E] border-2 border-[#D4E8D4] hover:border-[#4A7C59]/50 hover:text-[#4A7C59]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                {/* Count */}
                <p className="text-[#6B7C6E] text-[13px] mb-5 font-medium">
                  <strong className="text-[#2C3E2E] font-bold text-[14px]">{filteredProducts.length}</strong> products available
                </p>

                {/* Grid */}
                {filteredProducts.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#D4E8D4] shadow-sm">
                    <div className="flex justify-center mb-4 text-[#9BAD9B]">
                      <Box size={48} />
                    </div>
                    <p className="text-[#2C3E2E] font-bold text-lg mb-1">No products found</p>
                    <p className="text-[#6B7C6E] text-[14px]">Try a different category or clear your search</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {filteredProducts.map((p, i) => (
                      <ProductCard key={`${p.id}-${i}`} product={p} onFavorite={!isLoggedIn ? onLoginPrompt : () => {}} onClick={() => setSelectedProduct(p)} />
                    ))}
                  </div>
                )}
              </div>
            } />

            {/* ── Messages ── */}
            {isLoggedIn && (
              <Route path="/messages" element={
                <div className="page-enter">
                  <MessagesView userType="buyer" />
                </div>
              } />
            )}

            {/* ── My Orders ── */}
            {isLoggedIn && (
              <Route path="/orders" element={
                <div className="page-enter">
                  <MyPurchasesPage onClose={() => navigate('/')} />
                </div>
              } />
            )}
          </Routes>
        </div>
      </main>

      {/* Modals */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onPurchase={d => { setPurchaseDetails(d); setSelectedProduct(null); }}
          isLoggedIn={isLoggedIn}
          onLoginPrompt={onLoginPrompt}
          savedAddresses={savedAddresses}
          isPro={false}
          onChatSeller={(sellerId?: string) => {
            setSelectedProduct(null);
            if (sellerId) openChat(sellerId);
          }}
        />
      )}
      {purchaseDetails && (
        <PurchaseConfirmationModal 
          purchaseDetails={purchaseDetails} 
          onClose={() => setPurchaseDetails(null)} 
          onViewOrders={() => { setPurchaseDetails(null); navigate('/orders'); }}
        />
      )}
    </div>
  );
}

function ProductCard({ product, onFavorite, onClick }: any) {
  return (
    <div 
      onClick={onClick} 
      className="group bg-white border border-[#E8EDE8] rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:shadow-[#4A7C59]/10 hover:-translate-y-1 hover:border-[#7FB069] flex flex-col h-full"
    >
      {/* Image Container */}
      <div className="relative h-44 bg-[#F0F5F0] overflow-hidden shrink-0">
        <ImageWithFallback 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
        />
        
        {/* Favorite Button */}
        <button 
          onClick={e => { e.stopPropagation(); onFavorite(); }} 
          className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center border border-[#E8EDE8] shadow-sm cursor-pointer hover:bg-white hover:text-red-500 transition-colors z-10"
        >
          <Heart size={14} className="text-[#9BAD9B] hover:text-red-500 transition-colors" />
        </button>

        {/* Category Badge */}
        <div className="absolute bottom-3 left-3">
          <span className="px-3 py-1 bg-white/95 backdrop-blur-sm rounded-full text-[10px] font-bold text-[#4A7C59] shadow-sm uppercase tracking-wider">
            {product.category}
          </span>
        </div>
      </div>

      {/* Info Container */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-[#2C3E2E] text-[14px] font-bold mb-1 line-clamp-1 group-hover:text-[#4A7C59] transition-colors">
          {product.name}
        </h3>
        <p className="text-[#9BAD9B] text-[12px] mb-4 line-clamp-1 font-medium">
          {product.seller} <span className="mx-1 opacity-50">•</span> {product.location}
        </p>
        
        <div className="mt-auto flex items-center justify-between">
          <span className="text-[#4A7C59] text-lg font-black tracking-tight">
            ₱{product.price}
          </span>
          <span className="px-3.5 py-1.5 bg-[#F0F7F0] text-[#4A7C59] rounded-lg text-[12px] font-bold group-hover:bg-[#4A7C59] group-hover:text-white transition-colors">
            View
          </span>
        </div>
      </div>
    </div>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="bg-white border border-[#E8EDE8] rounded-2xl overflow-hidden flex flex-col h-full">
      <div className="skeleton h-44 w-full" />
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div className="flex items-center justify-between mt-auto">
          <div className="skeleton h-6 w-16" />
          <div className="skeleton h-7 w-14 rounded-lg" />
        </div>
      </div>
    </div>
  );
}