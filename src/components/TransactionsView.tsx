import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import type * as React from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import {
  CheckCircle, Clock, Package, XCircle, CreditCard,
  Truck, AlertCircle, Loader2, RefreshCw, ChevronRight
} from 'lucide-react';
import { useProducts, Purchase, PurchaseStatus } from '../context/ProductContext';
import { OrderDetailsDrawer } from './OrderDetailsDrawer';
import { CancellationReasonModal } from './CancellationReasonModal';
import { useSearchParams } from 'react-router-dom';
import { useChatState } from '../context/ChatContext';

type StatusConfig = Record<PurchaseStatus, {
  label: string;
  color: string;
  bg: string;
  icon: React.ElementType;
  border: string;
}>;

// ─── Main Component ──────────────────────────────────────────────────────────

interface TransactionsViewProps {
  hideHeader?: boolean;
}

export function TransactionsView({ hideHeader }: TransactionsViewProps) {
  const { purchases, confirmOrder, shipOrder, shipCodOrder, cancelOrder, fetchPurchases } = useProducts();
  const { t } = useTranslation();
  const STATUS_CONFIG: StatusConfig = {
    PENDING:   { label: t('orders.status.PENDING'),   color: 'text-[#E8C547]',  bg: 'bg-[#FFF9E6]',  border: 'border-[#F4E094]',   icon: Clock },
    PAID:      { label: 'Payment Confirmed',           color: 'text-[#4A7C59]',  bg: 'bg-[#F0F7F0]',  border: 'border-[#D4E8D4]',   icon: CreditCard },
    TO_SHIP:   { label: 'Shipped / In Transit',        color: 'text-[#2C3E2E]',  bg: 'bg-[#F0F5F0]',  border: 'border-[#D4E8D4]',   icon: Truck },
    COMPLETED: { label: t('orders.status.COMPLETED'), color: 'text-[#4A7C59]',  bg: 'bg-[#F5F1E8]',  border: 'border-[#7FB069]/40', icon: CheckCircle },
    CANCELLED: { label: t('orders.status.CANCELLED'), color: 'text-red-600',    bg: 'bg-red-50',     border: 'border-red-200',     icon: XCircle },
    FAILED:    { label: t('orders.status.FAILED'),    color: 'text-red-600',    bg: 'bg-red-50',     border: 'border-red-200',     icon: AlertCircle },
    DISPUTED:  { label: t('orders.status.DISPUTED'),  color: 'text-orange-600', bg: 'bg-orange-50',  border: 'border-orange-200',  icon: AlertCircle },
  };
  const [filterStatus, setFilterStatus] = useState<'ALL' | PurchaseStatus>('ALL');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Purchase | null>(null);
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const orderIdParam = searchParams.get('orderId');

  useEffect(() => {
    fetchPurchases();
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

  const filtered = purchases.filter(p =>
    filterStatus === 'ALL' || p.status === filterStatus
  );

  const stats = {
    total:     purchases.reduce((sum, p) => sum + (p.status !== 'CANCELLED' && p.status !== 'FAILED' ? p.total_amount : 0), 0),
    completed: purchases.filter(p => p.status === 'COMPLETED').length,
    pending:   purchases.filter(p => p.status === 'PENDING').length,
    cancelled: purchases.filter(p => p.status === 'CANCELLED').length,
  };

  const handleAction = async (action: () => Promise<void>, orderId: string) => {
    setActionLoading(orderId);
    try {
      await action();
    } catch {
      // already toasted
    } finally {
      setActionLoading(null);
    }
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

  const statusFilters: Array<'ALL' | PurchaseStatus> = ['ALL', 'PENDING', 'PAID', 'TO_SHIP', 'COMPLETED', 'CANCELLED', 'DISPUTED'];

  const { openChat } = useChatState();

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header */}
      {!hideHeader && (
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-[#2C3E2E] text-2xl font-black tracking-tight flex items-center gap-3">
              {t('nav.transactions')}
              <div className="w-8 h-8 rounded-xl bg-[#F0F7F0] flex items-center justify-center">
                 <CreditCard className="text-[#4A7C59]" size={18} />
              </div>
            </h2>
            <p className="text-[#9BAD9B] text-xs font-bold uppercase tracking-widest mt-1">{t('dashboard.recentOrders')}</p>
          </div>
          <button
            onClick={fetchPurchases}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-[#F0F7F0] rounded-2xl text-[#4A7C59] text-xs font-black hover:border-[#4A7C59] transition-all"
          >
            <RefreshCw size={14} />
            {t('actions.refresh')}
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6 mb-10">
        {[
          { label: t('dashboard.earnings'),   value: `₱${stats.total.toLocaleString()}`, icon: CreditCard,   color: 'text-[#4A7C59]', bg: 'bg-[#F0F7F0]' },
          { label: t('orders.completed'), value: stats.completed,               icon: CheckCircle,  color: 'text-[#4A7C59]', bg: 'bg-[#F0F7F0]' },
          { label: t('orders.pending'),   value: stats.pending,                 icon: Clock,        color: 'text-[#E8C547]', bg: 'bg-[#FFF9E6]' },
          { label: t('orders.cancelled'), value: stats.cancelled,               icon: XCircle,      color: 'text-red-500',   bg: 'bg-red-50' },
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

      {/* Status Filter Tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto custom-scrollbar-horizontal pb-2">
        {statusFilters.map(s => {
          const isActive = filterStatus === s;
          const count = s === 'ALL' ? purchases.length : purchases.filter(p => p.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-2xl text-[13px] font-black border-2 transition-all shrink-0 ${
                isActive 
                  ? 'bg-[#4A7C59] text-white border-[#4A7C59] shadow-lg shadow-[#4A7C59]/20' 
                  : 'bg-white text-[#6B7C6E] border-[#F0F7F0] hover:border-[#4A7C59]'
              }`}
            >
              {s === 'ALL' ? t('orders.allOrders') : STATUS_CONFIG[s].label}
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

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-[#F0F7F0] shadow-inner">
          <div className="w-20 h-20 bg-[#F8FAF8] rounded-full flex items-center justify-center mx-auto mb-6 text-[#D4E8D4]">
            <Package size={40} />
          </div>
          <p className="text-[#2C3E2E] font-black text-xl mb-2">{t('orders.noOrdersFound')}</p>
          <p className="text-[#9BAD9B] text-sm font-medium">New orders will appear when buyers place them</p>
        </div>
      ) : (
        <div className="space-y-6 pb-10">
          {filtered.map(order => (
            <div key={order.id} onClick={() => {
              searchParams.set('orderId', order.id);
              setSearchParams(searchParams);
            }} className="cursor-pointer group">
              <OrderCard
                order={order}
                statusConfig={STATUS_CONFIG}
                isLoading={actionLoading === order.id}
                onConfirm={() => handleAction(() => confirmOrder(order.id), order.id)}
                onShip={() => handleAction(() => shipOrder(order.id), order.id)}
                onShipCod={() => handleAction(() => shipCodOrder(order.id), order.id)}
                onCancel={() => openCancelModal(order.id)}
              />
            </div>
          ))}
        </div>
      )}

      {selectedOrder && (
        <OrderDetailsDrawer 
          order={selectedOrder}
          userType="seller"
          onClose={handleCloseDrawer}
          onContactUser={(uid) => {
            openChat(uid);
            handleCloseDrawer();
          }}
          onConfirm={() => {
            handleAction(() => confirmOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'PAID' });
          }}
          onShip={() => {
            handleAction(() => shipOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'TO_SHIP' });
          }}
          onShipCod={() => {
            handleAction(() => shipCodOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'TO_SHIP' });
          }}
          onCancel={() => {
            openCancelModal(selectedOrder.id);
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
    </div>
  );
}

function OrderCard({ order, statusConfig, isLoading, onConfirm, onShip, onShipCod, onCancel }: {
  order: Purchase;
  statusConfig: StatusConfig;
  isLoading: boolean;
  onConfirm: () => void;
  onShip: () => void;
  onShipCod: () => void;
  onCancel: () => void;
}) {
  const cfg = statusConfig[order.status] ?? statusConfig.PENDING;
  const StatusIcon = cfg.icon;

  const firstItem = order.order_items?.[0];
  const productName  = firstItem?.product?.name  ?? 'Unknown Product';
  const productImage = firstItem?.product?.image ?? '';
  const itemQty      = firstItem?.quantity ?? 1;
  const buyerName    = order.buyer?.name ?? 'Unknown Buyer';
  const isGcashPayment = (order.payment_method || '').toLowerCase() === 'gcash';
  const isCodPayment = !isGcashPayment;
  const hasReceipt = isGcashPayment && !!order.payment_receipt_url;

  const dateStr = new Date(order.created_at).toLocaleDateString('en-PH', {
    month: 'short', day: 'numeric',
  });

  return (
    <div className="bg-white rounded-[32px] border-2 border-[#F0F7F0] shadow-sm hover:shadow-xl hover:border-[#4A7C59]/30 transition-all duration-500 overflow-hidden flex flex-col relative group">
      
      {/* Top Section: Main Info */}
      <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        {/* Left: Product & Buyer Info */}
        <div className="flex items-center gap-5 flex-1 min-w-0">
          <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F5F7F5] shrink-0 border-2 border-[#F0F7F0] group-hover:scale-105 transition-transform duration-500">
            <ImageWithFallback src={productImage} alt={productName} className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-widest">{dateStr}</span>
              <span className="text-[#D4E8D4]">/</span>
              <span className="text-[#9BAD9B] text-[10px] font-mono tracking-widest uppercase">#{order.id.slice(0, 8)}</span>
              <div className="flex flex-col items-end gap-1">
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black border uppercase tracking-[0.1em] ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                  <StatusIcon size={10} />
                  {cfg.label}
                </div>
                {/* COD-specific flow hints */}
                {isCodPayment && order.status === 'PENDING' && (
                  <p className="text-amber-600 text-[9px] font-bold italic">Ship first — buyer pays on delivery</p>
                )}
                {isCodPayment && order.status === 'TO_SHIP' && (
                  <p className="text-[#9BAD9B] text-[9px] font-bold italic">Awaiting buyer confirmation of receipt</p>
                )}
                {/* GCash-specific flow hints */}
                {isGcashPayment && order.status === 'PENDING' && (
                  <p className="text-[#007DFE] text-[9px] font-bold italic">Verify GCash receipt before shipping</p>
                )}
                {isGcashPayment && order.status === 'PAID' && (
                  <p className="text-[#9BAD9B] text-[9px] font-bold italic">Payment confirmed — ready to ship</p>
                )}
                {isGcashPayment && order.status === 'TO_SHIP' && (
                  <p className="text-[#9BAD9B] text-[9px] font-bold italic">Waiting for buyer to confirm received</p>
                )}
              </div>
            </div>
            <h4 className="text-[#2C3E2E] font-black text-xl truncate tracking-tight mb-1">{productName}</h4>
            <p className="text-[#6B7C6E] text-xs font-bold">
              Buyer: <span className="text-[#4A7C59]">{buyerName}</span> <span className="text-[#D4E8D4] mx-2">•</span> Qty: {itemQty}
            </p>
          </div>
        </div>

        {/* Right: Payment & Total */}
        <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0 md:min-w-[180px]">
           <div className="flex flex-col items-start md:items-end">
              <p className="text-[#9BAD9B] text-[10px] font-black uppercase tracking-widest mb-1">Grand Total</p>
              <div className="flex items-center gap-3">
                 <p className="text-3xl font-black text-[#2C3E2E] tracking-tighter">₱{order.total_amount.toFixed(2)}</p>
              </div>
           </div>
           
           <div className="flex items-center gap-2">
            {isGcashPayment ? (
              <div className="flex items-center gap-1.5 bg-[#007DFE]/5 text-[#007DFE] px-3 py-1.5 rounded-xl border border-[#007DFE]/10">
                <CreditCard size={14} />
                <span className="text-[10px] font-black uppercase tracking-widest">GCash</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-amber-50 text-amber-600 px-3 py-1.5 rounded-xl border border-amber-100">
                <span className="text-[11px] font-black font-mono">₱</span>
                <span className="text-[10px] font-black uppercase tracking-widest">COD</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Actions */}
      <div className="bg-[#F8FAF8] border-t-2 border-[#F0F7F0] px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-[#9BAD9B] text-[11px] font-bold flex items-center gap-2">
          <Clock size={14} />
          Order placed {new Date(order.created_at).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}
        </div>
        
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 w-full md:w-auto">
          {hasReceipt && (
            <button 
              onClick={(e) => { e.stopPropagation(); window.open(order.payment_receipt_url!, '_blank'); }}
              className="px-5 py-3 rounded-2xl bg-white border-2 border-[#E8EDE8] text-[#4A7C59] flex items-center gap-2 hover:bg-white hover:border-[#4A7C59] transition-all text-xs font-black shadow-sm group/receipt shrink-0"
            >
              <Package size={18} className="group-hover/receipt:scale-110 transition-transform" />
              View Receipt
            </button>
          )}

          {/* COD flow: PENDING → ship immediately */}
          {isCodPayment && order.status === 'PENDING' && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); onShipCod(); }}
                disabled={isLoading}
                className="px-8 py-3 bg-[#4A7C59] text-white rounded-2xl flex items-center gap-2 hover:bg-[#3D6649] transition-all shadow-xl shadow-[#4A7C59]/20 active:scale-95 disabled:opacity-50 text-xs font-black shrink-0"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Truck size={18} />}
                Ship Order
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onCancel(); }}
                disabled={isLoading}
                className="px-6 py-3 bg-white border-2 border-red-50 text-red-500 rounded-2xl flex items-center gap-2 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all active:scale-95 disabled:opacity-50 text-xs font-black shrink-0"
              >
                <XCircle size={18} />
                Cancel
              </button>
            </>
          )}

          {/* GCash flow: PENDING → confirm payment */}
          {isGcashPayment && order.status === 'PENDING' && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); onConfirm(); }}
                disabled={isLoading}
                className="px-8 py-3 bg-[#4A7C59] text-white rounded-2xl flex items-center gap-2 hover:bg-[#3D6649] transition-all shadow-xl shadow-[#4A7C59]/20 active:scale-95 disabled:opacity-50 text-xs font-black shrink-0"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                Confirm Payment
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onCancel(); }}
                disabled={isLoading}
                className="px-6 py-3 bg-white border-2 border-red-50 text-red-500 rounded-2xl flex items-center gap-2 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all active:scale-95 disabled:opacity-50 text-xs font-black shrink-0"
              >
                <XCircle size={18} />
                Cancel
              </button>
            </>
          )}

          {/* GCash flow: PAID → ship */}
          {isGcashPayment && order.status === 'PAID' && (
             <button
                onClick={(e) => { e.stopPropagation(); onShip(); }}
                disabled={isLoading}
                className="px-8 py-3 bg-[#4A7C59] text-white rounded-2xl flex items-center gap-2 hover:bg-[#3D6649] transition-all shadow-xl shadow-[#4A7C59]/20 active:scale-95 disabled:opacity-50 text-xs font-black shrink-0"
              >
                {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Truck size={18} />}
                Mark as Shipped
              </button>
          )}

          <div className="hidden md:flex w-12 h-12 bg-white border-2 border-[#E8EDE8] rounded-2xl items-center justify-center text-[#D4E8D4] group-hover:text-[#4A7C59] group-hover:border-[#4A7C59]/30 transition-all shadow-sm">
            <ChevronRight size={24} />
          </div>
        </div>
      </div>
    </div>
  );
}