import { useState, useEffect } from 'react';
import { 
  X, Package, Search, CreditCard, CheckCircle, XCircle, 
  MessageCircle, Star, Clock, Loader2, Truck,
  ChevronRight, TrendingUp
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useProducts, PurchaseStatus, Purchase } from '../context/ProductContext';
import { OrderDetailsDrawer } from './OrderDetailsDrawer';
import { RateSellerModal } from './RateSellerModal';
import { CancellationReasonModal } from './CancellationReasonModal';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useChatState } from '../context/ChatContext';

interface MyPurchasesPageProps {
  onClose?: () => void;
  hideHeader?: boolean;
}

export function MyPurchasesPage({ onClose, hideHeader }: MyPurchasesPageProps) {
  const { purchases, completeOrder, cancelOrder, updatePurchaseStatus, reviewedKeys, fetchPurchases } = useProducts();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'ALL' | PurchaseStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Purchase | null>(null);
  const [isFetchingOrders, setIsFetchingOrders] = useState(true);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<{
    orderId: string;
    productId: string;
    productName: string;
    productImage: string;
    sellerName: string;
  } | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const orderIdParam = searchParams.get('orderId');

  useEffect(() => {
    setIsFetchingOrders(true);
    fetchPurchases().finally(() => setIsFetchingOrders(false));
  }, []);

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
    PENDING:   'Pending',
    PAID:      'Payment Confirmed',
    TO_SHIP:   'On its way',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    FAILED:    'Failed',
    DISPUTED:  'Disputed',
  };

  // For COD: override some labels to be more descriptive
  const getCodAwareLabel = (status: PurchaseStatus, paymentMethod: string): string => {
    const isCod = !(paymentMethod || '').toLowerCase().includes('gcash');
    if (isCod) {
      if (status === 'PENDING') return 'Ship Pending';
      if (status === 'TO_SHIP') return 'On the way — pay on receipt';
    }
    return STATUS_LABEL[status];
  };

  const tabs: Array<{ id: 'ALL' | PurchaseStatus; label: string; icon: React.ElementType }> = [
    { id: 'ALL',       label: 'All',           icon: Package },
    { id: 'PENDING',   label: 'Pending',       icon: Clock },
    { id: 'PAID',      label: 'Paid',          icon: CreditCard },
    { id: 'TO_SHIP',   label: 'On its way',    icon: Truck },
    { id: 'COMPLETED', label: 'Completed',     icon: CheckCircle },
    { id: 'CANCELLED', label: 'Cancelled',     icon: XCircle },
  ];

  const adaptedPurchases = purchases.map(p => {
    const firstItem = p.order_items?.[0];
    const displayAddress = p.address?.full_address || p.delivery_address || '—';
    return {
      id:              p.id,
      status:          p.status,
      total_amount:    p.total_amount,
      payment_method:  p.payment_method,
      delivery_address: displayAddress,
      created_at:      p.created_at,
      tracking_number: p.tracking_number,
      productName:     firstItem?.product?.name  ?? 'Unknown Product',
      productImage:    firstItem?.product?.image ?? '',
      sellerName:      p.seller?.name ?? 'Unknown Seller',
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

  const { openChat } = useChatState();

  const handleAction = async (action: () => Promise<void>, orderId: string) => {
    setActionLoading(orderId);
    try { await action(); } catch { /* toasted inside */ }
    finally { setActionLoading(null); }
  };

  const openCancelModal = (orderId: string) => {
    setCancelTargetId(orderId);
    setIsCancelOpen(true);
  };

  const handleCancelConfirm = async (reason: string) => {
    if (!cancelTargetId) return;
    const targetId = cancelTargetId;
    setIsCancelOpen(false);
    setCancelTargetId(null);
    await handleAction(() => cancelOrder(targetId, reason), targetId);
    if (selectedOrder?.id === targetId) {
      setSelectedOrder({ ...selectedOrder, status: 'CANCELLED' });
    }
  };

  const stats = {
    totalSpent: purchases.reduce((sum, p) => sum + (p.status !== 'CANCELLED' && p.status !== 'FAILED' ? p.total_amount : 0), 0),
    completed: purchases.filter(p => p.status === 'COMPLETED').length,
    active:    purchases.filter(p => ['PENDING', 'PAID', 'TO_SHIP'].includes(p.status)).length,
    cancelled: purchases.filter(p => p.status === 'CANCELLED').length,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* ── Header ── */}
      {!hideHeader && (
        <div className="flex items-center justify-between border-b border-[#F0F7F0] pb-6">
          <div>
            <h2 className="text-[#2C3E2E] text-2xl font-black tracking-tight flex items-center gap-3">
              {t('orders.myOrders')}
              <div className="w-8 h-8 rounded-xl bg-[#F0F7F0] flex items-center justify-center">
                 <Package className="text-[#4A7C59]" size={18} />
              </div>
            </h2>
            <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-1">{t('orders.trackPurchases')}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative group w-72">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B] group-focus-within:text-[#4A7C59] transition-colors" />
              <input 
                type="text" 
                placeholder={t('orders.searchOrders')} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-white border-2 border-[#F0F7F0] rounded-2xl text-sm font-bold text-[#2C3E2E] placeholder-[#C4D5C4] focus:outline-none focus:border-[#4A7C59] transition-all shadow-sm" 
              />
            </div>
            {onClose && (
              <button 
                onClick={onClose} 
                className="w-10 h-10 bg-white border-2 border-[#F0F7F0] rounded-2xl flex items-center justify-center text-[#9BAD9B] hover:text-[#2C3E2E] hover:border-[#4A7C59] transition-all"
              >
                <X size={20} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-4 gap-6">
        {[
          { label: 'Total Spent', value: `₱${stats.totalSpent.toLocaleString()}`, icon: TrendingUp, color: 'text-[#4A7C59]', bg: 'bg-[#F0F7F0]' },
          { label: 'Active',      value: stats.active, icon: Clock, color: 'text-[#E8C547]', bg: 'bg-[#FFF9E6]' },
          { label: 'Completed',   value: stats.completed, icon: CheckCircle, color: 'text-[#4A7C59]', bg: 'bg-[#F0F7F0]' },
          { label: 'Cancelled',   value: stats.cancelled, icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-[28px] p-6 border-2 border-[#F0F7F0] shadow-sm hover:shadow-xl hover:border-[#4A7C59]/20 transition-all group overflow-hidden relative">
            <div className={`absolute top-0 right-0 w-20 h-20 ${bg}/20 rounded-full -translate-y-1/2 translate-x-1/2 transition-transform group-hover:scale-150`} />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center ${color}`}>
                  <Icon size={20} />
                </div>
                <p className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-widest">{label}</p>
              </div>
              <p className={`text-2xl font-black tracking-tight ${color}`}>{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div className="flex gap-2 pb-2 overflow-x-auto custom-scrollbar-horizontal">
        {tabs.map(({ id, label, icon: Icon }) => {
          const count = id === 'ALL' ? purchases.length : purchases.filter(p => p.status === id).length;
          const isActive = activeTab === id;
          return (
            <button 
              key={id} 
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-2xl text-[13px] font-black border-2 transition-all shrink-0 ${
                isActive 
                  ? 'bg-[#4A7C59] text-white border-[#4A7C59] shadow-lg shadow-[#4A7C59]/20' 
                  : 'bg-white text-[#6B7C6E] border-[#F0F7F0] hover:border-[#4A7C59]'
              }`}
            >
              <Icon size={16} />
              {label}
              {count > 0 && (
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ml-1 ${
                  isActive ? 'bg-white/20 text-white' : 'bg-[#F0F7F0] text-[#4A7C59]'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Orders List ── */}
      <div className="space-y-6 pb-10">
        {isFetchingOrders ? (
          <div className="grid gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-[32px] border-2 border-[#F0F7F0] shadow-sm overflow-hidden animate-pulse">
                <div className="flex items-center p-8 gap-8">
                  <div className="w-24 h-24 rounded-[28px] bg-[#F0F7F0] shrink-0" />
                  <div className="flex-1 space-y-3">
                    <div className="h-3 bg-[#F0F7F0] rounded-xl w-1/4" />
                    <div className="h-6 bg-[#F0F7F0] rounded-xl w-2/3" />
                    <div className="h-4 bg-[#F0F7F0] rounded-xl w-1/3" />
                  </div>
                  <div className="w-28 h-10 bg-[#F0F7F0] rounded-full shrink-0" />
                </div>
                <div className="px-8 py-5 bg-[#F8FAF8] border-t border-[#F0F7F0] flex gap-3">
                  <div className="h-10 w-36 bg-[#F0F7F0] rounded-2xl" />
                  <div className="h-10 w-28 bg-[#F0F7F0] rounded-2xl" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPurchases.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-[#F0F7F0] shadow-inner">
            <div className="w-20 h-20 bg-[#F8FAF8] rounded-full flex items-center justify-center mx-auto mb-6 text-[#D4E8D4]">
              <Package size={40} />
            </div>
            <p className="text-[#2C3E2E] font-black text-xl mb-2">{t('orders.noOrdersFound')}</p>
            <p className="text-[#9BAD9B] text-sm font-medium">
              {searchQuery ? t('orders.adjustSearch') : t('orders.startShopping')}
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredPurchases.map(purchase => {
              const rawPurchase = rawPurchasesMap.get(purchase.id);
              const firstItem = rawPurchase?.order_items?.[0];
              const isReviewed = firstItem
                ? reviewedKeys.has(`${purchase.id}:${firstItem.product_id}`)
                : false;
              return (
                <div 
                  key={purchase.id} 
                  onClick={() => rawPurchase && (searchParams.set('orderId', rawPurchase.id), setSearchParams(searchParams))}
                  className="cursor-pointer group"
                >
                  <PurchaseCard
                    purchase={purchase}
                    rawPurchase={rawPurchase}
                    statusLabel={getCodAwareLabel(purchase.status, rawPurchase?.payment_method || '')}
                    isLoading={actionLoading === purchase.id}
                    isReviewed={isReviewed}
                    onMarkAsReceived={(id: string) => handleAction(() => completeOrder(id), id)}
                    onCancelOrder={(id: string) => openCancelModal(id)}
                    onContactSeller={() => rawPurchase?.seller_id && openChat(rawPurchase.seller_id)}
                    onLeaveReview={() => {
                      if (!firstItem) return;
                      setReviewTarget({
                        orderId: purchase.id,
                        productId: firstItem.product_id,
                        productName: purchase.productName,
                        productImage: purchase.productImage,
                        sellerName: purchase.sellerName,
                      });
                    }}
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
          onContactUser={(uid) => {
            openChat(uid);
            handleCloseDrawer();
          }}
          onReceive={() => {
            handleAction(() => completeOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'COMPLETED' });
          }}
          onCancel={() => {
            openCancelModal(selectedOrder.id);
          }}
          onLeaveReview={() => {
            const raw = rawPurchasesMap.get(selectedOrder.id);
            const fi = raw?.order_items?.[0];
            if (!fi) return;
            setReviewTarget({
              orderId: selectedOrder.id,
              productId: fi.product_id,
              productName: fi.product?.name || 'Product',
              productImage: fi.product?.image || '',
              sellerName: selectedOrder.seller?.name || 'Seller',
            });
            handleCloseDrawer();
          }}
          onDispute={() => {
            handleAction(() => updatePurchaseStatus(selectedOrder.id, 'DISPUTED'), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'DISPUTED' });
          }}
          isLoading={actionLoading === selectedOrder.id}
        />
      )}

      <CancellationReasonModal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        onConfirm={handleCancelConfirm}
        isLoading={cancelTargetId ? actionLoading === cancelTargetId : false}
      />

      {reviewTarget && (
        <RateSellerModal
          sellerName={reviewTarget.sellerName}
          orderDetails={{
            id: reviewTarget.orderId,
            productId: reviewTarget.productId,
            productName: reviewTarget.productName,
            productImage: reviewTarget.productImage,
          }}
          onClose={() => setReviewTarget(null)}
          onSuccess={() => setReviewTarget(null)}
        />
      )}
    </div>
  );
}

function PurchaseCard({ purchase, statusLabel, isLoading, isReviewed, onMarkAsReceived, onCancelOrder, onContactSeller, onLeaveReview, getStatusConfig }: any) {
  const cfg = getStatusConfig(purchase.status);
  const dateStr = new Date(purchase.created_at).toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric',
  });
  const isGcash = (purchase.payment_method || '').toLowerCase() === 'gcash';
  const isCod = !isGcash;

  return (
    <div className="group bg-white rounded-[32px] border-2 border-[#F0F7F0] shadow-sm hover:shadow-2xl hover:border-[#4A7C59]/30 transition-all duration-500 overflow-hidden relative">
      <div className="flex flex-col md:flex-row md:items-center p-8 gap-8">
        
        {/* Product Image & Info */}
        <div className="flex items-center gap-6 flex-1 min-w-0">
          <div className="w-24 h-24 rounded-[28px] overflow-hidden bg-[#F5F7F5] shrink-0 border-2 border-[#F0F7F0] group-hover:scale-110 transition-transform duration-700">
            <ImageWithFallback src={purchase.productImage} alt={purchase.productName} className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-[0.2em]">{dateStr}</span>
              <span className="text-[#D4E8D4]">/</span>
              <span className="text-[#9BAD9B] text-[10px] font-mono tracking-widest uppercase">#{purchase.id.slice(0, 8)}</span>
            </div>
            <h3 className="text-[#2C3E2E] font-black text-xl truncate group-hover:text-[#4A7C59] transition-colors tracking-tight">{purchase.productName}</h3>
            <p className="text-[#6B7C6E] text-sm font-bold mt-1">
              {purchase.sellerName} <span className="text-[#D4E8D4] mx-2">•</span> Qty: {purchase.quantity}
            </p>
          </div>
        </div>

        {/* Status & Pricing */}
        <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0">
          <div className="flex flex-col items-end gap-1">
            <div className={`flex items-center gap-2.5 px-5 py-2 rounded-full text-[10px] font-black border uppercase tracking-[0.15em] ${cfg.bg} ${cfg.text} ${cfg.border}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse`} />
              {statusLabel}
            </div>
            {/* COD-specific hints */}
            {isCod && purchase.status === 'PENDING' && (
              <p className="text-amber-600 text-[10px] font-bold italic">Seller will ship first</p>
            )}
            {isCod && purchase.status === 'TO_SHIP' && (
              <p className="text-[#9BAD9B] text-[10px] font-bold italic">Pay when it arrives</p>
            )}
            {/* GCash hints */}
            {isGcash && purchase.status === 'PENDING' && (
              <p className="text-[#007DFE] text-[10px] font-bold italic">Waiting for payment verification</p>
            )}
            {isGcash && purchase.status === 'PAID' && (
              <p className="text-[#9BAD9B] text-[10px] font-bold italic">Waiting for seller to ship</p>
            )}
            {purchase.status === 'TO_SHIP' && isGcash && (
              <p className="text-[#9BAD9B] text-[10px] font-bold italic">Waiting for your confirmation</p>
            )}
          </div>
          <div className="flex items-center gap-3">
             <div className="text-right">
                <p className="text-[#4A7C59] text-3xl font-black tracking-tighter">₱{purchase.total_amount.toLocaleString()}</p>
                <div className="flex items-center justify-end gap-2 mt-1">
                   <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${isGcash ? 'bg-[#007DFE]/5 text-[#007DFE]' : 'bg-amber-50 text-amber-700'}`}>
                      {isGcash ? 'GCash' : 'COD'}
                   </span>
                </div>
             </div>
          </div>
        </div>

        {/* Desktop View Action Indicator */}
        <div className="hidden md:flex w-12 h-12 bg-[#F8FAF8] border-2 border-[#F0F7F0] rounded-2xl items-center justify-center text-[#D4E8D4] group-hover:text-[#4A7C59] group-hover:border-[#4A7C59]/30 transition-all shadow-sm">
           <ChevronRight size={24} />
        </div>
      </div>

      {/* Action Bar */}
      <div className="px-8 py-5 bg-[#F8FAF8] border-t border-[#F0F7F0] flex items-center justify-between" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onContactSeller(purchase.sellerName)}
            className="flex items-center gap-2.5 px-6 py-3 text-xs font-black text-[#6B7C6E] bg-white border-2 border-[#E8EDE8] rounded-2xl hover:border-[#4A7C59] hover:text-[#4A7C59] transition-all group/btn shadow-sm"
          >
            <MessageCircle size={16} className="text-[#4A7C59] group-hover/btn:scale-110 transition-transform" /> 
            Contact Seller
          </button>
          
          {/* Cancel: GCash can cancel PENDING or PAID; COD can cancel PENDING or TO_SHIP */}
          {((isGcash && (purchase.status === 'PENDING' || purchase.status === 'PAID'))
            || (isCod && (purchase.status === 'PENDING' || purchase.status === 'TO_SHIP'))) && (
            <button
              onClick={() => onCancelOrder(purchase.id)}
              disabled={isLoading}
              className="flex items-center gap-2.5 px-6 py-3 text-xs font-black text-red-500 bg-white border-2 border-red-50 rounded-2xl hover:bg-red-500 hover:text-white hover:border-red-500 transition-all disabled:opacity-50 shadow-sm"
            >
              <XCircle size={16} /> Cancel Order
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
           {purchase.status === 'TO_SHIP' && (
              <button
                onClick={() => onMarkAsReceived(purchase.id)}
                disabled={isLoading}
                className="flex items-center gap-3 px-8 py-3.5 text-xs font-black text-white bg-[#4A7C59] rounded-[20px] hover:bg-[#3D6649] shadow-xl shadow-[#4A7C59]/20 transition-all active:scale-95 disabled:opacity-50"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                Confirm Received
              </button>
           )}
           
           {purchase.status === 'COMPLETED' && (
              isReviewed ? (
                <div className="flex items-center gap-2.5 px-6 py-3.5 text-xs font-black text-[#4A7C59] bg-[#F0F7F0] rounded-2xl border-2 border-[#4A7C59]/10">
                  <CheckCircle size={18} /> Order Reviewed
                </div>
              ) : (
                <button
                  onClick={onLeaveReview}
                  className="flex items-center gap-2.5 px-8 py-3.5 text-xs font-black text-[#2C3E2E] bg-[#E8C547] rounded-2xl hover:bg-[#F4D14E] shadow-xl shadow-[#E8C547]/20 transition-all active:scale-95"
                >
                  <Star size={18} className="fill-[#2C3E2E]" /> Leave Review
                </button>
              )
           )}
        </div>
      </div>
    </div>
  );
}
