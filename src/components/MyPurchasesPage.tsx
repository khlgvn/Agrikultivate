import { useState } from 'react';
import { X, Package, Search, CreditCard, CheckCircle, XCircle, MessageCircle, Star, Clock, MapPin, Hash, Loader2 } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner';
import { useProducts, PurchaseStatus } from '../context/ProductContext';

interface MyPurchasesPageProps {
  onClose: () => void;
}

export function MyPurchasesPage({ onClose }: MyPurchasesPageProps) {
  const { purchases, completeOrder, cancelOrder } = useProducts();
  const [activeTab, setActiveTab] = useState<'ALL' | PurchaseStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const STATUS_LABEL: Record<PurchaseStatus, string> = {
    PENDING:   'Pending Payment',
    PAID:      'Paid',
    TO_SHIP:   'To Ship',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    FAILED:    'Failed',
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

  const getStatusConfig = (status: PurchaseStatus) => {
    switch (status) {
      case 'PENDING':   return { bg: 'bg-[#FFF9E6]', text: 'text-[#E8C547]', border: 'border-[#F4E094]', dot: 'bg-[#E8C547]' };
      case 'PAID':      return { bg: 'bg-[#F0F7F0]', text: 'text-[#4A7C59]', border: 'border-[#D4E8D4]', dot: 'bg-[#4A7C59]' };
      case 'TO_SHIP':   return { bg: 'bg-[#F0F5F0]', text: 'text-[#2C3E2E]', border: 'border-[#D4E8D4]', dot: 'bg-[#2C3E2E]' };
      case 'COMPLETED': return { bg: 'bg-[#F5F1E8]', text: 'text-[#4A7C59]', border: 'border-[#7FB069]/40', dot: 'bg-[#7FB069]' };
      case 'CANCELLED': return { bg: 'bg-red-50',    text: 'text-red-600',   border: 'border-red-200',   dot: 'bg-red-500' };
      default:          return { bg: 'bg-[#F5F1E8]', text: 'text-[#6B7C6E]', border: 'border-[#E8EDE8]', dot: 'bg-[#9BAD9B]' };
    }
  };

  const handleAction = async (action: () => Promise<void>, orderId: string) => {
    setActionLoading(orderId);
    try { await action(); } catch { /* toasted inside */ }
    finally { setActionLoading(null); }
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#F8FAF8] rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-[#D4E8D4]/50 modal-enter">

        {/* ── Header ── */}
        <div className="bg-white border-b border-[#E8EDE8] px-8 py-5 flex-shrink-0">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-xl flex items-center justify-center shadow-sm">
                <Package size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-[#2C3E2E] text-lg font-bold">My Purchases</h2>
                <p className="text-[#6B7C6E] text-sm">Track and manage your orders</p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="w-9 h-9 bg-white border border-[#E8EDE8] hover:bg-[#F0F7F0] hover:border-[#4A7C59]/40 hover:text-[#4A7C59] rounded-xl flex items-center justify-center transition-colors group"
            >
              <X size={16} className="text-[#9BAD9B] group-hover:text-[#4A7C59]" />
            </button>
          </div>
          <div className="relative group">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
            <input 
              type="text" 
              placeholder="Search by product or seller name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-[#F8FBF8] border border-[#D4E8D4] rounded-xl text-sm text-[#2C3E2E] placeholder-[#9BAD9B] focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/20 focus:border-[#4A7C59] focus:bg-white transition-all shadow-sm" 
            />
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="bg-white border-b border-[#E8EDE8] px-8 flex-shrink-0">
          <div className="flex gap-0 overflow-x-auto scrollbar-hide">
            {tabs.map(({ id, label, icon: Icon }) => {
              const count = id === 'ALL' ? purchases.length : purchases.filter(p => p.status === id).length;
              const isActive = activeTab === id;
              return (
                <button 
                  key={id} 
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2 px-5 py-3.5 border-b-2 text-sm font-semibold transition-all whitespace-nowrap ${
                    isActive 
                      ? 'border-[#4A7C59] text-[#4A7C59]' 
                      : 'border-transparent text-[#6B7C6E] hover:text-[#2C3E2E] hover:border-[#D4E8D4]'
                  }`}
                >
                  <Icon size={15} />
                  {label}
                  {count > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-[#4A7C59] text-white shadow-sm' : 'bg-[#F0F5F0] text-[#6B7C6E]'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredPurchases.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-16 animate-in fade-in duration-300">
              <div className="w-20 h-20 bg-[#F5F1E8] rounded-2xl flex items-center justify-center mb-4 border border-[#E8EDE8]">
                <Package size={32} className="text-[#9BAD9B]" />
              </div>
              <h3 className="text-[#2C3E2E] font-bold mb-1">No orders found</h3>
              <p className="text-[#6B7C6E] text-sm">
                {searchQuery ? 'Try adjusting your search terms' : 'Start shopping to see your orders here'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPurchases.map(purchase => (
                <PurchaseCard
                  key={purchase.id}
                  purchase={purchase}
                  statusLabel={STATUS_LABEL[purchase.status]}
                  isLoading={actionLoading === purchase.id}
                  onMarkAsReceived={(id) => handleAction(() => completeOrder(id), id)}
                  onCancelOrder={(id) => handleAction(() => cancelOrder(id), id)}
                  onContactSeller={(seller) => toast.info(`Opening chat with ${seller}`, { description: 'Coming soon' })}
                  onLeaveReview={(name) => toast.info(`Leave a review for ${name}`, { description: 'Coming soon' })}
                  getStatusConfig={getStatusConfig}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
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
      <div className="flex items-center gap-3 px-5 py-3.5 bg-white">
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
