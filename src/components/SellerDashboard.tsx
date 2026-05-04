import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import { Home, Package, MessageCircle, CreditCard, Settings, LogOut, Search as SearchIcon } from 'lucide-react';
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

export function SellerDashboard() {
  const navigate = useNavigate();
  const { userId, userEmail, logout, buyerFirstName, buyerFullName } = useAuth();
  const { products, purchases, addProduct, editProduct, deleteProduct, updatePurchaseStatus } = useProducts();
  const { t } = useTranslation();
  const [reviews, setReviews] = useState<any[]>([]);

  // Only show this seller's own products
  const sellerProducts = products.filter(p => p.seller_id === userId);

  const location = useLocation();

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('reviews')
      .select(`
        id, rating, comment, created_at,
        buyer:users!reviews_buyer_id_fkey ( name ),
        products ( name )
      `)
      .eq('seller_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setReviews(data);
      });
  }, [userId]);

  const [showMyListings, setShowMyListings] = useState(false);
  const [showProPayment, setShowProPayment] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isSellerPro, setIsSellerPro] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (showProPayment) {
    return (
      <ProPaymentPage
        onBack={() => setShowProPayment(false)}
        onPaymentSuccess={() => { setShowProPayment(false); setIsSellerPro(true); }}
        userType="seller"
      />
    );
  }

  if (location.pathname === '/seller/profile') {
    return (
      <SellerProfileDetailPage
        userEmail={userEmail}
        onClose={() => navigate('/seller')}
        onOpenListings={() => { navigate('/seller/products'); }}
        onOpenPurchases={() => { navigate('/seller/purchases'); }}
        onNavigateToDashboard={() => { navigate('/seller'); }}
        onNavigateToMarketplace={() => { navigate('/'); }}
        onLogout={handleLogout}
        onOpenProModal={() => { setShowProPayment(true); }}
      />
    );
  }

  const navItems = [
    { id: 'dashboard',   label: t('nav.dashboard'),          icon: Home, path: '/seller' },
    { id: 'my-products', label: t('nav.myProductListings'),  icon: Package, path: '/seller/products' },
    { id: 'messages',    label: t('nav.messages'),           icon: MessageCircle, path: '/seller/messages' },
    { id: 'transactions',label: t('nav.transactions'),       icon: CreditCard, path: '/seller/transactions' },
    { id: 'settings',    label: t('nav.settings'),           icon: Settings, path: '/seller/settings' },
  ];

  return (
    <div className="flex h-screen bg-[#F8FAF8] overflow-hidden font-sans text-[#2C3E2E]">
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => { setShowLogoutConfirm(false); handleLogout(); }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
      {showMyListings && <MyListingsPage onClose={() => setShowMyListings(false)} onAddProductToMarketplace={addProduct} />}

      {/* Sidebar */}
      <aside className="w-[240px] shrink-0 bg-white border-r border-[#E8EDE8] flex flex-col p-5 shadow-sm z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 px-2 mb-8 cursor-pointer" onClick={() => navigate('/seller')}>
          <div className="w-9 h-9 rounded-xl shrink-0 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] flex items-center justify-center shadow-md shadow-[#4A7C59]/20">
            <Package size={18} className="text-white" />
          </div>
          <span className="text-[#2C3E2E] font-extrabold text-[15px] tracking-tight whitespace-nowrap">
            Agrikultivate
          </span>
        </div>

        <p className="text-[#9BAD9B] text-[10px] font-bold tracking-widest uppercase px-2 mb-2">
          Menu
        </p>

        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map(({ id, label, icon: Icon, path }) => {
            const active = location.pathname === path || (path === '/seller' && location.pathname === '/seller/');
            return (
              <button
                key={id}
                onClick={() => navigate(path)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer w-full text-left text-[13px] transition-all duration-200 group ${
                  active 
                    ? 'bg-[#4A7C59] text-white font-semibold shadow-md shadow-[#4A7C59]/20' 
                    : 'bg-transparent text-[#4A6250] font-medium hover:bg-[#F0F7F0] hover:text-[#4A7C59]'
                }`}
              >
                <Icon size={18} className={`shrink-0 transition-colors ${active ? 'text-white' : 'text-[#9BAD9B] group-hover:text-[#4A7C59]'}`} />
                <span className="whitespace-nowrap overflow-hidden text-ellipsis">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Profile & logout */}
        <div className="pt-4 mt-2 border-t border-[#E8EDE8] flex flex-col gap-1">
          <button
            onClick={() => navigate('/seller/profile')}
            className="flex items-center gap-3 px-2 py-2 rounded-xl border-none cursor-pointer w-full bg-[#F0F7F0] hover:bg-[#E8F4E8] transition-colors"
          >
            <Avatar className="w-8 h-8 shrink-0 border-2 border-[#7FB069] shadow-sm">
              <AvatarFallback className="bg-[#4A7C59] text-white text-[10px] font-bold">
                {getInitials(userEmail.split('@')[0].replace(/[\._-]/g, ' '))}
              </AvatarFallback>
            </Avatar>
            <div className="text-left flex-1 min-w-0">
              <p className="text-[#2C3E2E] text-xs font-bold whitespace-nowrap overflow-hidden text-ellipsis mb-0.5">
                {buyerFirstName || buyerFullName || userEmail.split('@')[0]}
              </p>
              <p className="text-[#4A7C59] text-[10px] font-medium">{t('nav.seller')}</p>
            </div>
          </button>
          
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl border-none cursor-pointer w-full bg-transparent text-[#9BAD9B] text-[13px] font-medium hover:bg-red-50 hover:text-red-600 transition-colors group"
          >
            <LogOut size={16} className="shrink-0 group-hover:text-red-500 transition-colors" />
            <span>{t('nav.signOut')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden relative">
        {/* Page Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-[#E8EDE8] px-8 py-5 flex items-center justify-between gap-4 sticky top-0 z-10">
          <div>
            <h1 className="text-[#2C3E2E] text-xl font-bold m-0 leading-tight">
              {t('header.hello', { name: buyerFirstName || buyerFullName || userEmail.split('@')[0] })}
            </h1>
            <p className="text-[#6B7C6E] text-[13px] mt-1 font-normal">
              {t('header.sellerSubtitle')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <div className="relative group">
              <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors pointer-events-none" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-[240px] bg-[#F8FBF8] border border-[#D4E8D4] rounded-xl pl-9 pr-4 py-2.5 text-[13px] text-[#2C3E2E] outline-none transition-all focus:bg-white focus:border-[#4A7C59] focus:ring-4 focus:ring-[#4A7C59]/10"
              />
            </div>
            <NotificationDropdown />
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 flex-1 w-full mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Routes>
            <Route path="" element={<DashboardView products={sellerProducts} purchases={purchases} userEmail={userEmail} reviews={reviews} />} />
            <Route path="products" element={
              <MyProductListingsView
                products={sellerProducts}
                userEmail={userEmail}
                userId={userId}
                onAddProduct={addProduct}
                onEditProduct={editProduct}
                onDeleteProduct={deleteProduct}
              />
            } />
            <Route path="messages" element={<MessagesView userType="seller" />} />
            <Route path="transactions" element={<TransactionsView />} />
            <Route path="purchases" element={
              <div className="page-enter">
                <MyPurchasesPage onClose={() => navigate('/seller/profile')} />
              </div>
            } />
            <Route path="settings" element={
              <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#D4E8D4] shadow-sm max-w-2xl mx-auto">
                <div className="flex justify-center mb-6">
                  <Settings size={48} className="text-[#9BAD9B]" />
                </div>
                <h2 className="text-[#2C3E2E] font-bold text-lg mb-2">Settings</h2>
                <p className="text-[#6B7C6E] text-[14px]">Manage your account preferences</p>
              </div>
            } />
          </Routes>
        </div>
      </main>
    </div>
  );
}
