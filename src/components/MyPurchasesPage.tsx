import { useState, useEffect } from 'react';
import { X, Package, Search, CreditCard, CheckCircle, XCircle, MessageCircle, Star, Clock, MapPin, Hash, Loader2 } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner';
import { useProducts, PurchaseStatus, Purchase } from '../context/ProductContext';
import { OrderDetailsDrawer } from './OrderDetailsDrawer';
import { useSearchParams } from 'react-router-dom';

interface MyPurchasesPageProps {
  onClose: () => void;
}

export function MyPurchasesPage({ onClose }: MyPurchasesPageProps) {
  const { purchases, completeOrder, cancelOrder, updatePurchaseStatus } = useProducts();
  const [activeTab, setActiveTab] = useState<'ALL' | PurchaseStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Purchase | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const orderIdParam = searchParams.get('orderId');

  useEffect(() => {
    if (orderIdParam && purchases.length > 0) {
      const order = purchases.find(p => p.id === orderIdParam);
      if (order) setSelectedOrder(order);
    } else if (!orderIdParam && selectedOrder) {
      setSelectedOrder(null);
    }
  }, [orderIdParam, purchases]);

  const handleCloseDrawer = () => {
    searchParams.delete('orderId');
    setSearchParams(searchParams, { replace: true });
    setSelectedOrder(null);
  };

  const STATUS_LABEL: Record<PurchaseStatus, string> = {
    PENDING:   'Pending Payment',
    PAID:      'Paid',
    TO_SHIP:   'To Ship',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    FAILED:    'Failed',
    DISPUTED:  'Disputed',
  };

  const tabs: Array<{ id: 'ALL' | PurchaseStatus; label: string; icon: React.ElementType }> = [
    { id: 'ALL',       label: 'All Orders',       icon: Package },
    { id: 'PENDING',   label: 'Pending',          icon: CreditCard },
    { id: 'PAID',      label: 'Paid',             icon: CreditCard },
    { id: 'TO_SHIP',   label: 'To Ship',          icon: Package },
    { id: 'COMPLETED', label: 'Completed',        icon: CheckCircle },
    { id: 'CANCELLED', label: 'Cancelled',        icon: XCircle },
  ];

  const adaptedPurchases = purchases.map(p => {
    const firstItem = p.order_items?.[0];
    return {
      id:              p.id,
      status:          p.status,
      total_amount:    p.total_amount,
      payment_method:  p.payment_method,
      delivery_address:p.delivery_address,
      created_at:      p.created_at,
      tracking_number: p.tracking_number,
      productName:     firstItem?.products?.name  ?? 'Unknown Product',
      productImage:    firstItem?.products?.image ?? '',
      sellerName:      (p as any).users?.name ?? 'Unknown Seller',
      quantity:        firstItem?.quantity ?? 1,
      unit_price:      firstItem?.unit_price ?? 0,
    };
  });

  const filteredPurchases = adaptedPurchases.filter(p => {
    const matchesTab = activeTab === 'ALL' || p.status === activeTab;
    const matchesSearch =
      p.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sellerName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const rawPurchasesMap = new Map(purchases.map(p => [p.id, p]));

  const getStatusConfig = (status: PurchaseStatus) => {
    switch (status) {
      case 'PENDING':   return { bg: 'bg-[#FFF9E6]', text: 'text-[#E8C547]', border: 'border-[#F4E094]', dot: 'bg-[#E8C547]' };
      case 'PAID':      return { bg: 'bg-[#F0F7F0]', text: 'text-[#4A7C59]', border: 'border-[#D4E8D4]', dot: 'bg-[#4A7C59]' };
      case 'TO_SHIP':   return { bg: 'bg-[#F0F5F0]', text: 'text-[#2C3E2E]', border: 'border-[#D4E8D4]', dot: 'bg-[#2C3E2E]' };
      case 'COMPLETED': return { bg: 'bg-[#F0F7F0]', text: 'text-[#4A7C59]', border: 'border-[#D4E8D4]', dot: 'bg-[#4A7C59]' };
      case 'CANCELLED': 
      case 'FAILED':    return { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100', dot: 'bg-red-500' };
      case 'DISPUTED':  return { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-100', dot: 'bg-orange-500' };
      default:          return { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', dot: 'bg-gray-400' };
    }
  };

  const handleAction = async (action: () => Promise<void>, orderId: string) => {
    setActionLoading(orderId);
    try { await action(); } catch { /* toasted inside */ }
    finally { setActionLoading(null); }
  };

  const stats = {
    totalSpent: purchases.reduce((sum, p) => sum + (p.status !== 'CANCELLED' && p.status !== 'FAILED' ? p.total_amount : 0), 0),
    completed: purchases.filter(p => p.status === 'COMPLETED').length,
    active:    purchases.filter(p => ['PENDING', 'PAID', 'TO_SHIP'].includes(p.status)).length,
    cancelled: purchases.filter(p => p.status === 'CANCELLED').length,
  };

  return (
    <>
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6 page-enter">
        <div>
          <h2 className="text-[#2C3E2E] text-xl font-extrabold mb-1 flex items-center gap-2 tracking-tight">
            My Orders <Package className="text-[#4A7C59]" size={22} />
          </h2>
          <p className="text-[#6B7C6E] text-sm">Track and manage your purchases</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group w-64">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
            <input 
              type="text" 
              placeholder="Search orders..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-[#D4E8D4] rounded-xl text-sm text-[#2C3E2E] placeholder-[#9BAD9B] focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/20 focus:border-[#4A7C59] transition-all shadow-sm" 
            />
          </div>
          {onClose && (
            <button 
              onClick={onClose} 
              className="px-4 py-2.5 bg-white border border-[#D4E8D4] text-[#6B7C6E] hover:bg-[#F0F7F0] hover:border-[#4A7C59]/40 hover:text-[#4A7C59] rounded-xl flex items-center gap-2 transition-colors font-medium text-sm focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/20"
            >
              <X size={16} /> Close
            </button>
          )}
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-4 gap-4 mb-6 page-enter" style={{ animationDelay: '0.1s' }}>
        {[
          { label: 'Total Spent', value: `₱${stats.totalSpent.toFixed(2)}`, icon: CreditCard, color: 'text-[#4A7C59]' },
          { label: 'Active Orders', value: stats.active, icon: Clock, color: 'text-[#E8C547]' },
          { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'text-[#4A7C59]' },
          { label: 'Cancelled', value: stats.cancelled, icon: XCircle, color: 'text-red-500' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 border border-[#E8EDE8] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[#6B7C6E] text-sm font-semibold tracking-wide uppercase">{label}</p>
              <Icon size={18} className={color} />
            </div>
            <p className={`text-2xl font-black tracking-tight ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* ── Status Filter Tabs ── */}
      <div className="flex gap-2 mb-5 flex-wrap page-enter" style={{ animationDelay: '0.2s' }}>
        {tabs.map(({ id, label, icon: Icon }) => {
          const count = id === 'ALL' ? purchases.length : purchases.filter(p => p.status === id).length;
          const isActive = activeTab === id;
          return (
            <button 
              key={id} 
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30 ${
                isActive 
                  ? 'bg-[#4A7C59] text-white border-[#4A7C59] shadow-sm scale-105' 
                  : 'bg-white text-[#6B7C6E] border-[#D4E8D4] hover:border-[#4A7C59]/50 hover:text-[#4A7C59] hover:bg-[#F0F7F0]'
              }`}
            >
              <Icon size={14} className={isActive ? 'text-white' : 'text-[#9BAD9B]'} />
              {label}
              {count > 0 && (
                <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  isActive ? 'bg-white text-[#4A7C59]' : 'bg-[#F0F5F0] text-[#6B7C6E]'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Content ── */}
      <div className="space-y-4 page-enter" style={{ animationDelay: '0.3s' }}>
        {filteredPurchases.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#D4E8D4]">
            <Package size={40} className="text-[#9BAD9B] mx-auto mb-3" />
            <h3 className="text-[#2C3E2E] font-bold mb-1">No orders found</h3>
            <p className="text-[#6B7C6E] text-sm">
              {searchQuery ? 'Try adjusting your search terms' : 'Start shopping to see your orders here'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
              {filteredPurchases.map(purchase => {
                const rawPurchase = rawPurchasesMap.get(purchase.id);
                return (
                  <div key={purchase.id} onClick={() => {
                    if (rawPurchase) {
                      searchParams.set('orderId', rawPurchase.id);
                      setSearchParams(searchParams);
                    }
                  }} className="cursor-pointer">
                    <PurchaseCard
                      purchase={purchase}
                      statusLabel={STATUS_LABEL[purchase.status]}
                      isLoading={actionLoading === purchase.id}
                      onMarkAsReceived={(id: string) => handleAction(() => completeOrder(id), id)}
                      onCancelOrder={(id: string) => handleAction(() => cancelOrder(id), id)}
                      onContactSeller={(seller: string) => toast.info(`Opening chat with ${seller}`, { description: 'Coming soon' })}
                      onLeaveReview={(name: string) => toast.info(`Leave a review for ${name}`, { description: 'Coming soon' })}
                      getStatusConfig={getStatusConfig}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      
      {selectedOrder && (
        <OrderDetailsDrawer 
          order={selectedOrder}
          userType="buyer"
          onClose={handleCloseDrawer}
          onContactUser={(userId) => toast.info(`Opening chat`, { description: 'Coming soon' })}
          onReceive={() => {
            handleAction(() => completeOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'COMPLETED' });
          }}
          onCancel={() => {
            handleAction(() => cancelOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'CANCELLED' });
          }}
          onLeaveReview={() => toast.info(`Leave a review`, { description: 'Coming soon' })}
          onDispute={() => {
            handleAction(() => updatePurchaseStatus(selectedOrder.id, 'DISPUTED'), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'DISPUTED' });
          }}
          isLoading={actionLoading === selectedOrder.id}
        />
      )}
    </>
  );
}

function PurchaseCard({ purchase, statusLabel, isLoading, onMarkAsReceived, onCancelOrder, onContactSeller, onLeaveReview, getStatusConfig }: any) {
  const cfg = getStatusConfig(purchase.status);
  const dateStr = new Date(purchase.created_at).toLocaleDateString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <div className="bg-white rounded-2xl border border-[#E8EDE8] shadow-sm hover:shadow-md hover:border-[#D4E8D4] transition-all duration-300 overflow-hidden group">
      {/* ─ Card Header ─ */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8EDE8] bg-[#F8FAF8]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-xl flex items-center justify-center shadow-sm">
            <span className="text-white text-xs font-bold">{purchase.sellerName.charAt(0)}</span>
          </div>
          <div>
            <p className="text-[#2C3E2E] text-sm font-bold">{purchase.sellerName}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Clock size={11} className="text-[#9BAD9B]" />
              <p className="text-[#6B7C6E] text-[11px] font-medium">{dateStr}</p>
            </div>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border uppercase tracking-wide ${cfg.bg} ${cfg.text} ${cfg.border}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          {statusLabel}
        </div>
      </div>

      {/* ─ Product Detail ─ */}
      <div className="flex gap-4 px-5 py-4">
        <div className="w-20 h-20 bg-[#F0F5F0] rounded-xl overflow-hidden flex-shrink-0 border border-[#E8EDE8] group-hover:shadow-sm transition-shadow">
          <ImageWithFallback src={purchase.productImage} alt={purchase.productName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        </div>
        <div className="flex-1 min-w-0 flex flex-col justify-center">
          <h3 className="text-[#2C3E2E] font-bold text-sm mb-1 truncate group-hover:text-[#4A7C59] transition-colors">{purchase.productName}</h3>
          <p className="text-[#6B7C6E] text-xs font-medium mb-2">Qty: {purchase.quantity} unit{purchase.quantity > 1 ? 's' : ''} × ₱{purchase.unit_price.toFixed(2)}</p>
          <p className="text-[#4A7C59] font-black text-lg tracking-tight">₱{purchase.total_amount.toFixed(2)}</p>
        </div>
      </div>

      {/* ─ Details Banner ─ */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 border-t border-b border-[#E8EDE8] bg-[#F8FBF8]">
        <div className="flex items-center gap-1.5 text-xs text-[#6B7C6E] font-medium">
          <CreditCard size={14} className="text-[#9BAD9B]" />
          {purchase.payment_method === 'gcash' ? 'GCash' : 'Meet Up (COD)'}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#6B7C6E] font-medium max-w-xs">
          <MapPin size={14} className="text-[#9BAD9B] flex-shrink-0" />
          <span className="truncate">{purchase.delivery_address}</span>
        </div>
        {purchase.tracking_number && (
          <div className="flex items-center gap-1.5 text-xs text-[#6B7C6E] font-medium">
            <Hash size={14} className="text-[#9BAD9B]" />
            {purchase.tracking_number}
          </div>
        )}
      </div>

      {/* ─ Actions ─ */}
      <div className="flex items-center gap-3 px-5 py-3.5 bg-white" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => onContactSeller(purchase.sellerName)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[#6B7C6E] bg-white border-2 border-[#D4E8D4] rounded-xl hover:bg-[#F0F7F0] hover:border-[#4A7C59]/40 hover:text-[#4A7C59] transition-all focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/20"
        >
          <MessageCircle size={14} /> Contact Seller
        </button>
        
        {(purchase.status === 'PENDING' || purchase.status === 'PAID') && (
          <button
            onClick={() => onCancelOrder(purchase.id)}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-red-600 bg-red-50 border-2 border-red-100 rounded-xl hover:bg-red-100 transition-all disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          >
            <XCircle size={14} /> Cancel Order
          </button>
        )}
        
        {purchase.status === 'TO_SHIP' && (
          <button
            onClick={() => onMarkAsReceived(purchase.id)}
            disabled={isLoading}
            className="ml-auto flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#4A7C59] to-[#7FB069] rounded-xl hover:shadow-lg hover:shadow-[#4A7C59]/20 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0 focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/40"
          >
            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
            Order Received
          </button>
        )}
        
        {purchase.status === 'COMPLETED' && (
          <button
            onClick={() => onLeaveReview(purchase.productName)}
            className="ml-auto flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-[#2C3E2E] bg-[#E8C547] rounded-xl hover:bg-[#F4D14E] hover:shadow-lg hover:shadow-[#E8C547]/30 hover:-translate-y-0.5 transition-all focus:outline-none focus:ring-2 focus:ring-[#E8C547]/50"
          >
            <Star size={14} className="fill-[#2C3E2E]" /> Leave Review
          </button>
        )}
      </div>
    </div>
  );
}
