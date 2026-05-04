import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import {
  LayoutDashboard, Package, MessageCircle, CreditCard, Settings,
  LogOut, Search as SearchIcon, Sprout, ChevronRight, Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { supabase } from '../utils/supabase';
import { Avatar, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { useTranslation } from 'react-i18next';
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

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  '/seller': { title: 'Dashboard Overview', subtitle: 'Track your sales, inventory, and performance' },
  '/seller/products': { title: 'My Product Listings', subtitle: 'Manage your active products on the marketplace' },
  '/seller/messages': { title: 'Messages', subtitle: 'Chat with your buyers and customers' },
  '/seller/transactions': { title: 'Order Management', subtitle: 'Review and process incoming orders' },
  '/seller/settings': { title: 'Settings', subtitle: 'Manage your account, address, and preferences' },
};

export function SellerDashboard() {
  const navigate = useNavigate();
  const { userId, userEmail, logout, buyerFirstName, buyerFullName } = useAuth();
  const { products, purchases, addProduct, editProduct, deleteProduct } = useProducts();
  const { t } = useTranslation();
  const [reviews, setReviews] = useState<any[]>([]);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showMyListings, setShowMyListings] = useState(false);
  const [showProPayment, setShowProPayment] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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
    { id: 'dashboard',    label: 'Dashboard',      icon: LayoutDashboard, path: '/seller' },
    { id: 'my-products',  label: 'My Products',    icon: Package,         path: '/seller/products' },
    { id: 'messages',     label: 'Messages',       icon: MessageCircle,   path: '/seller/messages' },
    { id: 'transactions', label: 'Orders',         icon: CreditCard,      path: '/seller/transactions' },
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

      {/* ── Premium Sidebar ── */}
      <aside className="w-[260px] shrink-0 bg-[#2C3E2E] flex flex-col shadow-2xl z-20">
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
          <p className="text-white/30 text-[9px] font-black uppercase tracking-[0.2em] px-3 mb-4">Navigation</p>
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
          {/* Settings button — prominent */}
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
            <span className="text-[13px] font-bold flex-1 text-left">Settings</span>
            <ChevronRight size={14} className="opacity-40 group-hover:opacity-80 transition-opacity" />
          </button>

          {/* Profile card */}
          <button
            onClick={() => navigate('/seller/settings')}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-200 group"
          >
            <Avatar className="w-10 h-10 shrink-0 border-2 border-[#4A7C59] shadow-lg">
              <AvatarFallback className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] text-white text-sm font-black">
                {getInitials(buyerFullName || userEmail?.split('@')[0] || '')}
              </AvatarFallback>
            </Avatar>
            <div className="text-left flex-1 min-w-0">
              <p className="text-white font-bold text-xs truncate">{displayName}</p>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Tap to edit profile</p>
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
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-[#E8EDE8] px-8 py-4 flex items-center justify-between gap-4 shrink-0 shadow-sm">
          <div>
            <h1 className="text-[#2C3E2E] text-lg font-black leading-tight tracking-tight">
              {currentPage?.title}
            </h1>
            <p className="text-[#9BAD9B] text-xs font-bold mt-0.5">{currentPage?.subtitle}</p>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />

            <div className="relative group">
              <SearchIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search products…"
                className="w-56 bg-[#F8FBF8] border-2 border-[#E8EDE8] rounded-xl pl-9 pr-4 py-2 text-[13px] text-[#2C3E2E] outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:shadow-sm"
              />
            </div>

            <NotificationDropdown />

            {/* Quick settings shortcut */}
            <button
              onClick={() => navigate('/seller/settings')}
              title="Account Settings"
              className="w-9 h-9 rounded-xl bg-[#F8FBF8] border-2 border-[#E8EDE8] flex items-center justify-center hover:bg-[#F0F7F0] hover:border-[#4A7C59] transition-all group"
            >
              <Settings size={16} className="text-[#9BAD9B] group-hover:text-[#4A7C59] transition-colors" />
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <Routes>
            <Route path="" element={
              <div className="animate-in fade-in slide-in-from-bottom-3 duration-400">
                <DashboardView products={sellerProducts} purchases={purchases} userEmail={userEmail} reviews={reviews} />
              </div>
            } />
            <Route path="products" element={
              <div className="animate-in fade-in slide-in-from-bottom-3 duration-400">
                <MyProductListingsView
                  products={sellerProducts}
                  userEmail={userEmail}
                  userId={userId}
                  onAddProduct={addProduct}
                  onEditProduct={editProduct}
                  onDeleteProduct={deleteProduct}
                />
              </div>
            } />
            <Route path="messages" element={<div className="animate-in fade-in duration-400"><MessagesView userType="seller" /></div>} />
            <Route path="transactions" element={<div className="animate-in fade-in duration-400"><TransactionsView /></div>} />
            <Route path="purchases" element={<div className="animate-in fade-in duration-400 page-enter"><MyPurchasesPage onClose={() => navigate('/seller')} /></div>} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
