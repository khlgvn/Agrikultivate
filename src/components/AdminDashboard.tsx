import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import {
  LayoutDashboard, Users, ShoppingBag, Package, Activity,
  LogOut, Shield, ChevronRight, Menu, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../utils/supabase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getInitials } from './ui/utils';
import { LogoutConfirmModal } from './LogoutConfirmModal';

import { AdminOverview } from './AdminOverview';
import { AdminUsersView } from './AdminUsersView';
import { AdminOrdersView } from './AdminOrdersView';
import { AdminProductsView } from './AdminProductsView';
import { AdminHealthView } from './AdminHealthView';

export function AdminDashboard() {
  const navigate = useNavigate();
  const { userEmail, logout, buyerFirstName, buyerFullName } = useAuth();

  const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
    '/admin': { title: 'Admin Overview', subtitle: 'Platform statistics at a glance' },
    '/admin/users': { title: 'User Management', subtitle: 'Manage buyers, sellers, and admins' },
    '/admin/orders': { title: 'Order Analytics', subtitle: 'Track platform revenue and GMV' },
    '/admin/products': { title: 'Product Oversight', subtitle: 'Moderate listings across the platform' },
    '/admin/health': { title: 'Platform Health', subtitle: 'System metrics and signups' },
  };

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  
  const location = useLocation();
  const currentPage = PAGE_TITLES[location.pathname] || PAGE_TITLES['/admin'];
  const displayName = buyerFirstName || buyerFullName?.split(' ')[0] || userEmail?.split('@')[0] || 'Admin';

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/admin' },
    { id: 'users',    label: 'Users',    icon: Users,           path: '/admin/users' },
    { id: 'orders',   label: 'Orders',   icon: ShoppingBag,     path: '/admin/orders' },
    { id: 'products', label: 'Products', icon: Package,         path: '/admin/products' },
    { id: 'health',   label: 'Health',   icon: Activity,        path: '/admin/health' },
  ];

  return (
    <div className="flex h-screen bg-[#F8FAF8] overflow-hidden font-sans text-[#2C3E2E]">
      {showLogoutConfirm && (
        <LogoutConfirmModal
          onConfirm={() => { setShowLogoutConfirm(false); handleLogout(); }}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}

      {/* ── Mobile Drawer Overlay ── */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] bg-[#1A2B1A] flex flex-col shadow-2xl sheet-up">
            <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-[#4A7C59] flex items-center justify-center shadow-lg">
                  <Shield size={18} className="text-white" />
                </div>
                <div>
                  <span className="text-white font-black text-[14px] tracking-tight">Admin Portal</span>
                </div>
              </div>
              <button onClick={() => setMobileDrawerOpen(false)} className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center text-white/70 hover:text-white hover:bg-white/20 transition-all">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
              {navItems.map(({ id, label, icon: Icon, path }) => {
                const isActive = location.pathname === path || (path === '/admin' && location.pathname === '/admin/');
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
            </div>

            <div className="px-4 pb-6 border-t border-white/10 pt-4">
              <div className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl bg-white/5 border border-white/10 mb-2">
                <Avatar className="w-9 h-9 shrink-0 border-2 border-[#4A7C59]">
                  <AvatarFallback className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] text-white text-xs font-black">
                    {getInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left flex-1 min-w-0">
                  <p className="text-white font-bold text-xs truncate">{displayName}</p>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Administrator</p>
                </div>
              </div>
              <button onClick={() => setShowLogoutConfirm(true)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-red-500/5">
                  <LogOut size={15} />
                </div>
                <span className="text-[12px] font-bold">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex w-[260px] shrink-0 bg-[#1A2B1A] flex-col shadow-2xl z-20">
        <div
          className="flex items-center gap-3 px-6 py-6 cursor-pointer border-b border-white/10"
          onClick={() => navigate('/admin')}
        >
          <div className="w-10 h-10 rounded-2xl bg-[#4A7C59] flex items-center justify-center shadow-lg shadow-black/20 border border-white/10">
            <Shield size={20} className="text-white" />
          </div>
          <div>
            <span className="text-white font-black text-[15px] tracking-tight">Admin Portal</span>
            <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Agrikultivate</p>
          </div>
        </div>

        <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
          <p className="text-white/30 text-[9px] font-black uppercase tracking-[0.2em] px-3 mb-4">Management</p>
          {navItems.map(({ id, label, icon: Icon, path }) => {
            const isActive = location.pathname === path || (path === '/admin' && location.pathname === '/admin/');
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

        <div className="px-4 pb-4 border-t border-white/10 pt-4 space-y-2">
          <div className="w-full flex items-center gap-3 px-3 py-3 rounded-2xl bg-white/5 border border-white/10 group">
            <Avatar className="w-10 h-10 shrink-0 border-2 border-[#4A7C59] shadow-lg">
              <AvatarFallback className="bg-gradient-to-br from-[#4A7C59] to-[#7FB069] text-white text-sm font-black">
                {getInitials(displayName)}
              </AvatarFallback>
            </Avatar>
            <div className="text-left flex-1 min-w-0">
              <p className="text-white font-bold text-xs truncate">{displayName}</p>
              <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Administrator</p>
            </div>
          </div>

          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 group"
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-red-500/5 group-hover:bg-red-500/10">
              <LogOut size={15} />
            </div>
            <span className="text-[12px] font-bold">Sign out</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-[#E8EDE8] px-4 lg:px-8 py-4 flex items-center justify-between gap-4 shrink-0 shadow-sm relative z-40">
          <div className="flex items-center gap-3">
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
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
          <Routes>
            <Route path="" element={<div className="animate-in fade-in duration-400"><AdminOverview /></div>} />
            <Route path="users" element={<div className="animate-in fade-in duration-400"><AdminUsersView /></div>} />
            <Route path="orders" element={<div className="animate-in fade-in duration-400"><AdminOrdersView /></div>} />
            <Route path="products" element={<div className="animate-in fade-in duration-400"><AdminProductsView /></div>} />
            <Route path="health" element={<div className="animate-in fade-in duration-400"><AdminHealthView /></div>} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
