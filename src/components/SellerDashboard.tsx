import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import {
  LayoutDashboard, Package, MessageCircle, CreditCard, Settings,
  LogOut, Search as SearchIcon, Sprout, ChevronRight, Menu, X, Star
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { supabase } from '../utils/supabase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getInitials } from './ui/utils';
import { LanguageSwitcher } from './LanguageSwitcher';
import { DashboardView } from './DashboardView';
import { MyProductListingsView } from './MyProductListingsView';
import { MessagesView } from './MessagesView';
import { TransactionsView } from './TransactionsView';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { MyListingsPage } from './MyListingsPage';
import { MyPurchasesPage } from './MyPurchasesPage';
import { ProPaymentPage } from './ProPaymentPage';
import { SellerProfileDetailPage } from './SellerProfileDetailPage';
import { NotificationDropdown } from './NotificationDropdown';
import { SellerReviewsView } from './SellerReviewsView';
import { useTranslation } from 'react-i18next';

export function SellerDashboard() {
  const navigate = useNavigate();
  const { userId, userEmail, logout, buyerFirstName, buyerFullName } = useAuth();
  const { products, purchases, addProduct, editProduct, deleteProduct } = useProducts();
  const { t } = useTranslation();

  const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
    '/seller': { title: t('nav.dashboard'), subtitle: t('dashboard.salesPerformance') },
    '/seller/products': { title: t('nav.myProductListings'), subtitle: '' },
    '/seller/messages': { title: t('nav.messages'), subtitle: '' },
    '/seller/transactions': { title: t('nav.transactions'), subtitle: '' },
    '/seller/reviews': { title: t('nav.reviews', 'My Reviews'), subtitle: 'What buyers are saying' },
    '/seller/settings': { title: t('nav.settings'), subtitle: '' },
  };

  const [reviews, setReviews] = useState<any[]>([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showMyListings, setShowMyListings] = useState(false);
  const [showProPayment, setShowProPayment] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sellerAvatarUrl, setSellerAvatarUrl] = useState<string | null>(null);

  const sellerProducts = products.filter(p => p.seller_id === userId);
  const location = useLocation();
  const currentPage = PAGE_TITLES[location.pathname] || PAGE_TITLES['/seller'];

  const displayName = buyerFirstName || buyerFullName?.split(' ')[0] || userEmail?.split('@')[0] || 'Seller';

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('reviews')
      .select('id, rating, comment, created_at, buyer:users!reviews_buyer_id_fkey(name), products(name)')
      .eq('seller_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data }) => { if (data) setReviews(data); });
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    supabase
      .from('users')
      .select('profile_picture')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        setSellerAvatarUrl(data?.profile_picture || null);
      });
  }, [userId]);

  const handleLogout = () => { logout(); navigate('/login'); };

  if (showProPayment) {
    return <ProPaymentPage onBack={() => setShowProPayment(false)} onPaymentSuccess={() => { setShowProPayment(false); }} userType="seller" />;
  }

  if (location.pathname === '/seller/profile' || location.pathname === '/seller/settings') {
    return (
      <SellerProfileDetailPage
        userEmail={userEmail}
        onClose={() => navigate('/seller')}
        onOpenListings={() => navigate('/seller/products')}
        onOpenPurchases={() => navigate('/seller/purchases')}
        onNavigateToDashboard={() => navigate('/seller')}
        onNavigateToMarketplace={() => navigate('/')}
        onLogout={handleLogout}
        onOpenProModal={() => setShowProPayment(true)}
      />
    );
  }

  const navItems = [
    { id: 'dashboard',    label: t('nav.dashboard'),         icon: LayoutDashboard, path: '/seller' },
    { id: 'my-products',  label: t('nav.myProductListings'), icon: Package,         path: '/seller/products' },
    { id: 'messages',     label: t('nav.messages'),          icon: MessageCircle,   path: '/seller/messages' },
    { id: 'transactions', label: t('nav.transactions'),      icon: CreditCard,      path: '/seller/transactions' },
    { id: 'reviews',      label: t('nav.reviews', 'Reviews'),icon: Star,            path: '/seller/reviews' },
  ];


  return (
    <div className="flex h-screen bg-[#F5F7F5] overflow-hidden font-sans text-[#2C3E2E]">
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => { setShowLogoutConfirm(false); handleLogout(); }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
      {showMyListings && <MyListingsPage onClose={() => setShowMyListings(false)} onAddProductToMarketplace={addProduct} />}

      {/* ── Mobile Drawer Overlay ── */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] bg-[#2C3E2E] flex flex-col shadow-2xl sheet-up">
            {/* Drawer Logo */}
            <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#4A7C59] flex items-center justify-center shadow-lg">
                  <Sprout size={18} className="text-white" />
                </div>
                <div>
                  <span className="text-white font-black text-[14px] tracking-tight">Agrikultivate</span>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Seller Hub</p>
                </div>
              </div>
              <button onClick={() => setMobileDrawerOpen(false)} className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all">
                <X size={18} />
              </button>
            </div>

            {/* Drawer Nav */}
            <div className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
              {navItems.map(({ id, label, icon: Icon, path }) => {
                const isActive = location.pathname === path || (path === '/seller' && location.pathname === '/seller/');
                return (
                  <button key={id} onClick={() => { navigate(path); setMobileDrawerOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-[13px] font-bold transition-all ${
                      isActive ? 'bg-[#4A7C59] text-white' : 'text-white/60 hover:bg-white/8 hover:text-white'
                    }`}>
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-white/20' : 'bg-white/5'
                    }`}><Icon size={16} /></div>
                    <span className="flex-1">{label}</span>
                  </button>
                );
              })}

              <button onClick={() => { navigate('/seller/settings'); setMobileDrawerOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-left text-[13px] font-bold transition-all ${
                  location.pathname === '/seller/settings' ? 'bg-[#4A7C59] text-white' : 'text-white/60 hover:bg-white/8 hover:text-white'
                }`}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-white/5">
                  <Settings size={16} />
                </div>
                <span className="flex-1">{t('nav.settings')}</span>
              </button>
            </div>

            {/* Drawer Footer */}
            <div className="px-4 pb-6 border-t border-white/10 pt-4">
              <button onClick={() => { navigate('/seller/settings'); setMobileDrawerOpen(false); }} className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl bg-white/5 border border-white/10 mb-2">
                <Avatar className="w-9 h-9 shrink-0 border-2 border-[#4A7C59]">
                  {sellerAvatarUrl && (
                    <AvatarImage src={sellerAvatarUrl} alt={displayName} className="object-cover" />
                  )}
                  <AvatarFallback className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] text-white text-xs font-black">
                    {getInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left flex-1 min-w-0">
                  <p className="text-white font-bold text-xs truncate">{displayName}</p>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">{t('auth.seller')}</p>
                </div>
              </button>
              <button onClick={() => setShowLogoutConfirm(true)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-red-500/5">
                  <LogOut size={15} />
                </div>
                <span className="text-[12px] font-bold">{t('nav.signOut')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex w-[260px] shrink-0 bg-[#2C3E2E] flex-col shadow-2xl z-20">
        {/* Logo */}
        <div
          className="flex items-center gap-3 px-6 py-6 cursor-pointer border-b border-white/10"
          onClick={() => navigate('/seller')}
        >
          <div className="w-10 h-10 rounded-2xl bg-[#4A7C59] flex items-center justify-center shadow-lg shadow-black/20 border border-white/10">
            <Sprout size={20} className="text-white" />
          </div>
          <div>
            <span className="text-white font-black text-[15px] tracking-tight">Agrikultivate</span>
            <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Seller Hub</p>
          </div>
        </div>

        {/* Nav */}
        <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <p className="text-white/30 text-[9px] font-black uppercase tracking-[0.2em] px-3 mb-4">{t('nav.menu')}</p>
          {navItems.map(({ id, label, icon: Icon, path }) => {
            const isActive = location.pathname === path || (path === '/seller' && location.pathname === '/seller/');
            return (
              <button
                key={id}
                onClick={() => navigate(path)}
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
                <span className="flex-1">{label}</span>
                {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white/60" />}
              </button>
            );
          })}
        </div>

        {/* ── Profile / Settings CTA ── */}
        <div className="px-4 pb-4 border-t border-white/10 pt-4 space-y-2">
          <button
            onClick={() => navigate('/seller/settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
              location.pathname === '/seller/settings'
                ? 'bg-[#4A7C59] text-white'
                : 'text-white/60 hover:bg-white/8 hover:text-white'
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${
              location.pathname === '/seller/settings' ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'
            }`}>
              <Settings size={16} className="text-inherit" />
            </div>
            <span className="text-[13px] font-bold flex-1 text-left">{t('nav.settings')}</span>
            <ChevronRight size={14} className="opacity-40 group-hover:opacity-80 transition-opacity" />
          </button>

          <button
            onClick={() => navigate('/seller/settings')}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-200 group"
          >
            <Avatar className="w-10 h-10 shrink-0 border-2 border-[#4A7C59] shadow-lg">
              {sellerAvatarUrl && (
                <AvatarImage src={sellerAvatarUrl} alt={displayName} className="object-cover" />
              )}
              <AvatarFallback className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] text-white text-sm font-black">
                {getInitials(displayName)}
              </AvatarFallback>
            </Avatar>
            <div className="text-left flex-1 min-w-0">
              <p className="text-white font-bold text-xs truncate">{displayName}</p>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">{t('auth.seller')}</p>
            </div>
            <ChevronRight size={14} className="text-white/30 group-hover:text-white/60 transition-colors" />
          </button>

          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 group"
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-red-500/5 group-hover:bg-red-500/10">
              <LogOut size={15} />
            </div>
            <span className="text-[12px] font-bold">{t('nav.signOut')}</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-[#E8EDE8] px-4 lg:px-8 py-4 flex items-center justify-between gap-4 shrink-0 shadow-sm relative z-40">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden w-9 h-9 bg-[#F0F7F0] rounded-xl flex items-center justify-center text-[#4A7C59] hover:bg-[#E8F4E8] transition-colors"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-[#2C3E2E] text-base lg:text-lg font-black leading-tight tracking-tight">
                {currentPage?.title}
              </h1>
              <p className="hidden sm:block text-[#9BAD9B] text-xs font-bold mt-0.5">{currentPage?.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-3">
            <div className="relative group hidden md:block">
              <SearchIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t('common.search')}
                className="w-44 lg:w-56 bg-[#F8FBF8] border-2 border-[#E8EDE8] rounded-xl pl-9 pr-4 py-2 text-[13px] text-[#2C3E2E] outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:shadow-sm"
              />
            </div>

            <NotificationDropdown />
            <LanguageSwitcher />
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 pb-24 lg:pb-8 custom-scrollbar">
          <Routes>
            <Route path="" element={
              <div className="animate-in fade-in slide-in-from-bottom-3 duration-400">
                <DashboardView products={sellerProducts as any} purchases={purchases} reviews={reviews} />
              </div>
            } />
            <Route path="products" element={
              <div className="animate-in fade-in slide-in-from-bottom-3 duration-400">
                <MyProductListingsView
                  products={sellerProducts as any}
                  userEmail={userEmail}
                  userId={userId || undefined}
                  onAddProduct={addProduct}
                  onEditProduct={editProduct}
                  onDeleteProduct={deleteProduct}
                />
              </div>
            } />
            <Route path="messages" element={<div className="animate-in fade-in duration-400"><MessagesView userType="seller" /></div>} />
            <Route path="transactions" element={<div className="animate-in fade-in duration-400"><TransactionsView /></div>} />
            <Route path="reviews" element={<div className="animate-in fade-in duration-400"><SellerReviewsView reviews={reviews} /></div>} />
            <Route path="purchases" element={<div className="animate-in fade-in duration-400 page-enter"><MyPurchasesPage onClose={() => navigate('/seller')} /></div>} />
          </Routes>
        </div>
      </main>

      {/* ── Mobile Bottom Nav ── */}
      <nav className="fixed bottom-0 left-0 right-0 lg:hidden bg-[#2C3E2E] border-t border-white/10 flex items-center justify-around px-2 safe-area-bottom z-30">
        {navItems.map(({ id, label, icon: Icon, path }) => {
          const isActive = location.pathname === path || (path === '/seller' && location.pathname === '/seller/');
          return (
            <button key={id} onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-1 px-3 py-3 rounded-xl transition-all ${
                isActive ? 'text-white' : 'text-white/40'
              }`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                isActive ? 'bg-[#4A7C59] shadow-lg shadow-[#4A7C59]/40' : ''
              }`}>
                <Icon size={18} />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-widest truncate max-w-[52px]">{label}</span>
            </button>
          );
        })}
        <button onClick={() => navigate('/seller/settings')}
          className={`flex flex-col items-center gap-1 px-3 py-3 rounded-xl transition-all ${
            location.pathname === '/seller/settings' ? 'text-white' : 'text-white/40'
          }`}>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            location.pathname === '/seller/settings' ? 'bg-[#4A7C59] shadow-lg shadow-[#4A7C59]/40' : ''
          }`}>
            <Settings size={18} />
          </div>
          <span className="text-[9px] font-bold uppercase tracking-widest">{t('nav.settings')}</span>
        </button>
      </nav>
    </div>
  );
}
