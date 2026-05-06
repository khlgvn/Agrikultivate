import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, Package, ShoppingCart, DollarSign, Star,
  ArrowUpRight, Clock, CheckCircle, XCircle, ChevronRight,
  AlertCircle, Zap
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Product {
  id: string;
  name: string;
  seller?: string;
  location?: string;
  price: number;
  category: string;
  image: string;
  stock?: number;
  available_stock?: number;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  buyer?: { name: string };
  products?: { name: string };
}

interface DashboardViewProps {
  products: Product[];
  purchases?: any[];
  userEmail?: string;
  reviews?: Review[];
}

export function DashboardView({ products, purchases = [], userEmail, reviews = [] }: DashboardViewProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const totalSales = purchases
    .filter(p => p.status === 'COMPLETED' || p.status === 'TO_SHIP' || p.status === 'PAID')
    .reduce((sum, p) => sum + (p.total_amount || 0), 0);

  const activeProducts = products.length;
  const pendingOrders = purchases.filter(p => ['PENDING', 'PAID', 'TO_SHIP'].includes(p.status)).length;
  const completedOrders = purchases.filter(p => p.status === 'COMPLETED').length;

  const ratingCount = reviews.length;
  const ratingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = ratingCount > 0 ? (ratingSum / ratingCount).toFixed(1) : null;
  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));
  const recentReviews = [...reviews]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 3);

  const recentOrders = [...purchases]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8 max-w-[1400px]">

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-4 gap-5">
        <KpiCard
          label={t('dashboard.totalSales')}
          value={`₱${totalSales.toLocaleString()}`}
          sub="From completed orders"
          icon={DollarSign}
          accent="#4A7C59"
          trend="+12%"
          trendUp
        />
        <KpiCard
          label={t('dashboard.activeProducts')}
          value={activeProducts}
          sub="Products on market"
          icon={Package}
          accent="#7FB069"
          trend="+2 this week"
          trendUp
        />
        <KpiCard
          label={t('dashboard.pendingOrders')}
          value={pendingOrders}
          sub="Awaiting action"
          icon={ShoppingCart}
          accent="#E8C547"
          trend={pendingOrders > 0 ? 'Needs attention' : 'All clear'}
          trendUp={pendingOrders === 0}
          warn={pendingOrders > 0}
        />
        <KpiCard
          label={t('dashboard.averageRating')}
          value={averageRating ? `${averageRating} ★` : '—'}
          sub={`${ratingCount} review${ratingCount !== 1 ? 's' : ''}`}
          icon={Star}
          accent="#E8C547"
          trend={ratingCount > 0 ? 'Customer sentiment' : 'No reviews yet'}
          trendUp
        />
      </div>

      {/* ── Main Grid ── */}
      <div className="grid grid-cols-3 gap-6">

        {/* ── Recent Orders ── */}
        <div className="col-span-2 bg-white rounded-3xl border-2 border-[#F0F7F0] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-7 py-5 border-b border-[#F0F7F0]">
            <div>
              <h3 className="text-[#2C3E2E] font-black text-base tracking-tight">{t('dashboard.recentOrders')}</h3>
              <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-0.5">{purchases.length} total</p>
            </div>
            <button
              onClick={() => navigate('/seller/transactions')}
              className="flex items-center gap-2 px-4 py-2 bg-[#4A7C59] text-white text-xs font-black rounded-xl hover:bg-[#7FB069] transition-all"
            >
              {t('dashboard.viewAllOrders')} <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="divide-y divide-[#F5F7F5]">
            {recentOrders.length === 0 ? (
              <div className="text-center py-16">
                <ShoppingCart size={40} className="text-[#D4E8D4] mx-auto mb-4" />
                <p className="text-[#9BAD9B] font-bold">{t('actions.noOrdersYet')}</p>
                <p className="text-[#9BAD9B] text-sm mt-1">{t('actions.ordersWillAppear')}</p>
              </div>
            ) : (
              recentOrders.map(order => {
                const item = order.order_items?.[0];
                const productName = item?.products?.name || 'Unknown Product';
                const buyerName = order.buyer?.name || 'Customer';
                return (
                  <div
                    key={order.id}
                    onClick={() => navigate(`/seller/transactions?orderId=${order.id}`)}
                    className="flex items-center gap-5 px-7 py-4 hover:bg-[#F8FAF8] transition-colors cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-[#F0F7F0] border border-[#E8EDE8] overflow-hidden shrink-0">
                      {item?.products?.image
                        ? <ImageWithFallback src={item.products.image} alt={productName} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                        : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-[#9BAD9B]" /></div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[#2C3E2E] font-black text-sm truncate">{productName}</p>
                      <p className="text-[#9BAD9B] text-xs font-bold">{buyerName} · #{order.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[#4A7C59] font-black text-sm">₱{(order.total_amount || 0).toLocaleString()}</p>
                      <OrderStatusPill status={order.status} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── Right Column ── */}
        <div className="flex flex-col gap-6">

          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-[#2C3E2E] to-[#4A7C59] rounded-3xl p-6 text-white relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/5 rounded-full" />
            <div className="absolute -bottom-10 -left-4 w-24 h-24 bg-white/5 rounded-full" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <Zap size={16} className="text-[#E8C547]" />
                <p className="text-white/70 text-xs font-black uppercase tracking-widest">{t('actions.quickActions')}</p>
              </div>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/seller/products')}
                  className="w-full flex items-center justify-between p-3.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl transition-all text-sm font-bold group"
                >
                  <div className="flex items-center gap-3">
                    <Package size={16} className="text-[#7FB069]" />
                    {t('actions.addNewProduct')}
                  </div>
                  <ChevronRight size={14} className="text-white/40 group-hover:text-white/80 transition-colors" />
                </button>
                <button
                  onClick={() => navigate('/seller/transactions')}
                  className="w-full flex items-center justify-between p-3.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl transition-all text-sm font-bold group"
                >
                  <div className="flex items-center gap-3">
                    <ShoppingCart size={16} className="text-[#E8C547]" />
                    <span>{t('actions.processOrders')} <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${pendingOrders > 0 ? 'bg-[#E8C547]/20 text-[#E8C547]' : 'bg-white/10 text-white/50'}`}>{pendingOrders}</span></span>
                  </div>
                  <ChevronRight size={14} className="text-white/40 group-hover:text-white/80 transition-colors" />
                </button>
                <button
                  onClick={() => navigate('/seller/settings')}
                  className="w-full flex items-center justify-between p-3.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl transition-all text-sm font-bold group"
                >
                  <div className="flex items-center gap-3">
                    <TrendingUp size={16} className="text-[#9BAD9B]" />
                    {t('actions.accountSettings')}
                  </div>
                  <ChevronRight size={14} className="text-white/40 group-hover:text-white/80 transition-colors" />
                </button>
              </div>
            </div>
          </div>

          {/* Order Breakdown */}
          <div className="bg-white rounded-3xl border-2 border-[#F0F7F0] p-6 shadow-sm">
            <h3 className="text-[#2C3E2E] font-black text-sm uppercase tracking-widest mb-5">{t('actions.orderStatus')}</h3>
            <div className="space-y-3">
              {[
                { label: t('orders.pending'), count: purchases.filter(p => p.status === 'PENDING').length, color: 'bg-[#FFF9E6]', text: 'text-[#B8962E]', dot: 'bg-[#E8C547]' },
                { label: t('actions.processing'), count: purchases.filter(p => ['PAID', 'TO_SHIP'].includes(p.status)).length, color: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-400' },
                { label: t('orders.completed'), count: completedOrders, color: 'bg-[#F0F7F0]', text: 'text-[#4A7C59]', dot: 'bg-[#4A7C59]' },
                { label: t('orders.cancelled'), count: purchases.filter(p => p.status === 'CANCELLED').length, color: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-400' },
              ].map(({ label, count, color, text, dot }) => (
                <div key={label} className={`flex items-center justify-between px-4 py-3 ${color} rounded-2xl`}>
                  <div className="flex items-center gap-2.5">
                    <div className={`w-2 h-2 rounded-full ${dot}`} />
                    <span className={`text-xs font-black ${text} uppercase tracking-wider`}>{label}</span>
                  </div>
                  <span className={`text-lg font-black ${text}`}>{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Inventory ── */}
      <div className="bg-white rounded-3xl border-2 border-[#F0F7F0] shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-7 py-5 border-b border-[#F0F7F0]">
          <div>
            <h3 className="text-[#2C3E2E] font-black text-base tracking-tight">{t('dashboard.productInventory')}</h3>
            <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-0.5">{activeProducts} active listings</p>
          </div>
          <button
            onClick={() => navigate('/seller/products')}
            className="flex items-center gap-2 px-4 py-2 border-2 border-[#4A7C59] text-[#4A7C59] text-xs font-black rounded-xl hover:bg-[#4A7C59] hover:text-white transition-all"
          >
            {t('actions.manageProducts')} <ArrowUpRight size={14} />
          </button>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16">
            <Package size={40} className="text-[#D4E8D4] mx-auto mb-4" />
            <p className="text-[#9BAD9B] font-bold">No products listed</p>
            <button onClick={() => navigate('/seller/products')} className="mt-4 px-6 py-2.5 bg-[#4A7C59] text-white text-sm font-black rounded-xl hover:bg-[#7FB069] transition-all">
              {t('actions.addProduct')}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#F5F7F5]">
            {products.slice(0, 6).map(p => {
              const stock = p.available_stock ?? p.stock ?? 0;
              const stockStatus = stock === 0 ? 'out' : stock < 5 ? 'low' : 'ok';
              return (
                <div key={p.id} className="flex items-center gap-5 px-7 py-4 hover:bg-[#F8FAF8] transition-colors group">
                  <div className="w-12 h-12 rounded-2xl bg-[#F0F7F0] overflow-hidden shrink-0 border border-[#E8EDE8]">
                    <ImageWithFallback src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#2C3E2E] font-black text-sm truncate">{p.name}</p>
                    <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-wider">{p.category}</p>
                  </div>
                  <div className="text-right shrink-0 mr-6">
                    <p className="text-[#4A7C59] font-black text-sm">₱{p.price.toLocaleString()}</p>
                    <p className="text-[#9BAD9B] text-xs font-bold">{stock} in stock</p>
                  </div>
                  <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider shrink-0 ${
                    stockStatus === 'ok' ? 'bg-[#F0F7F0] text-[#4A7C59]' :
                    stockStatus === 'low' ? 'bg-[#FFF9E6] text-[#B8962E]' :
                    'bg-red-50 text-red-600'
                  }`}>
                    {stockStatus === 'ok' ? t('dashboard.stockStatus.inStock') : stockStatus === 'low' ? t('dashboard.stockStatus.lowStock') : t('dashboard.stockStatus.outOfStock')}
                  </div>
                  {stockStatus !== 'ok' && (
                    <AlertCircle size={16} className={stockStatus === 'out' ? 'text-red-400' : 'text-[#E8C547]'} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Reviews ── */}
      <div className="bg-white rounded-3xl border-2 border-[#F0F7F0] shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-7 py-5 border-b border-[#F0F7F0]">
          <div>
            <h3 className="text-[#2C3E2E] font-black text-base tracking-tight">{t('dashboard.customerRatings')}</h3>
            <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-0.5">{ratingCount} review{ratingCount !== 1 ? 's' : ''}</p>
          </div>
          {averageRating && (
            <div className="flex items-center gap-2 px-4 py-2 bg-[#FFF9E6] border border-[#F4E094] rounded-2xl">
              <Star size={16} className="text-[#E8C547] fill-[#E8C547]" />
              <span className="text-[#2C3E2E] font-black text-base">{averageRating}</span>
              <span className="text-[#9BAD9B] text-xs font-bold">avg</span>
            </div>
          )}
        </div>

        {ratingCount === 0 ? (
          <div className="text-center py-16">
            <Star size={40} className="text-[#D4E8D4] mx-auto mb-4" />
            <p className="text-[#9BAD9B] font-bold">No reviews yet</p>
            <p className="text-[#9BAD9B] text-sm mt-1">Ratings will appear after buyers complete orders</p>
          </div>
        ) : (
          <div className="p-7 grid grid-cols-5 gap-8">
            {/* Rating distribution */}
            <div className="col-span-2 space-y-2.5">
              {ratingDistribution.map(({ star, count }) => (
                <div key={star} className="flex items-center gap-3">
                  <div className="flex items-center gap-1 w-12 shrink-0">
                    <span className="text-[#2C3E2E] font-black text-xs">{star}</span>
                    <Star size={11} className="text-[#E8C547] fill-[#E8C547]" />
                  </div>
                  <div className="flex-1 bg-[#F0F7F0] rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-[#E8C547] to-[#F4D14E] h-full rounded-full transition-all duration-700"
                      style={{ width: ratingCount > 0 ? `${(count / ratingCount) * 100}%` : '0%' }}
                    />
                  </div>
                  <span className="text-[#9BAD9B] text-xs font-bold w-4 text-right">{count}</span>
                </div>
              ))}
            </div>

            {/* Recent review cards */}
            <div className="col-span-3 grid grid-cols-1 gap-4">
              {recentReviews.map(review => (
                <div key={review.id} className="p-4 bg-[#F8FAF8] rounded-2xl border border-[#F0F7F0]">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-[#2C3E2E] font-black text-sm">{review.buyer?.name || 'Anonymous'}</p>
                      <p className="text-[#9BAD9B] text-[10px] font-bold uppercase tracking-wider">{review.products?.name || '—'}</p>
                    </div>
                    <div className="flex">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} size={13} className={i <= review.rating ? 'text-[#E8C547] fill-[#E8C547]' : 'text-[#E8EDE8]'} />
                      ))}
                    </div>
                  </div>
                  {review.comment && <p className="text-[#6B7C6E] text-xs leading-relaxed line-clamp-2">{review.comment}</p>}
                  <p className="text-[#9BAD9B] text-[10px] font-bold mt-2">
                    {new Date(review.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon, accent, trend, trendUp, warn }: {
  label: string; value: string | number; sub: string;
  icon: any; accent: string; trend: string; trendUp?: boolean; warn?: boolean;
}) {
  return (
    <div className="bg-white rounded-3xl p-6 border-2 border-[#F0F7F0] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group">
      <div className="flex items-start justify-between mb-5">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center border-2"
          style={{ background: `${accent}15`, borderColor: `${accent}25` }}
        >
          <Icon size={22} style={{ color: accent }} />
        </div>
        <span className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-1.5 rounded-xl ${
          warn ? 'bg-[#FFF9E6] text-[#B8962E]' : trendUp ? 'bg-[#F0F7F0] text-[#4A7C59]' : 'bg-[#F0F7F0] text-[#6B7C6E]'
        }`}>
          {warn ? <AlertCircle size={10} /> : trendUp ? <ArrowUpRight size={10} /> : null}
          {trend}
        </span>
      </div>
      <p className="text-[#9BAD9B] text-xs font-black uppercase tracking-widest mb-1">{label}</p>
      <p className="text-[#2C3E2E] text-3xl font-black tracking-tighter">{value}</p>
      <p className="text-[#9BAD9B] text-xs font-bold mt-1">{sub}</p>
    </div>
  );
}

function OrderStatusPill({ status }: { status: string }) {
  const { t } = useTranslation();
  const cfg: Record<string, { bg: string; text: string; label: string }> = {
    PENDING:   { bg: 'bg-[#FFF9E6]', text: 'text-[#B8962E]', label: t('orders.status.PENDING') },
    PAID:      { bg: 'bg-blue-50',   text: 'text-blue-700',   label: t('orders.status.PAID') },
    TO_SHIP:   { bg: 'bg-purple-50', text: 'text-purple-700', label: t('orders.status.TO_SHIP') },
    COMPLETED: { bg: 'bg-[#F0F7F0]', text: 'text-[#4A7C59]', label: t('orders.status.COMPLETED') },
    CANCELLED: { bg: 'bg-red-50',    text: 'text-red-600',    label: t('orders.status.CANCELLED') },
    FAILED:    { bg: 'bg-red-50',    text: 'text-red-600',    label: t('orders.status.FAILED') },
    DISPUTED:  { bg: 'bg-orange-50', text: 'text-orange-600', label: t('orders.status.DISPUTED') },
  };
  const c = cfg[status] || cfg.PENDING;
  return (
    <span className={`inline-flex mt-1 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  );
}