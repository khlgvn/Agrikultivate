import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';
import type * as React from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import {
  CheckCircle, Clock, Package, XCircle, CreditCard,
  Truck, AlertCircle, ChevronDown, ChevronUp, Loader2, RefreshCw
} from 'lucide-react';
import { useProducts, Purchase, PurchaseStatus } from '../context/ProductContext';
import { toast } from 'sonner';
import { OrderDetailsDrawer } from './OrderDetailsDrawer';
import { useSearchParams } from 'react-router-dom';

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
  const { purchases, confirmOrder, shipOrder, cancelOrder, refreshProducts, fetchPurchases } = useProducts();
  const { t } = useTranslation();
  const STATUS_CONFIG: StatusConfig = {
    PENDING:   { label: t('orders.status.PENDING'),   color: 'text-[#E8C547]',  bg: 'bg-[#FFF9E6]',  border: 'border-[#F4E094]',   icon: Clock },
    PAID:      { label: t('orders.status.PAID'),      color: 'text-[#4A7C59]',  bg: 'bg-[#F0F7F0]',  border: 'border-[#D4E8D4]',   icon: CreditCard },
    TO_SHIP:   { label: t('orders.status.TO_SHIP'),   color: 'text-[#2C3E2E]',  bg: 'bg-[#F0F5F0]',  border: 'border-[#D4E8D4]',   icon: Truck },
    COMPLETED: { label: t('orders.status.COMPLETED'), color: 'text-[#4A7C59]',  bg: 'bg-[#F5F1E8]',  border: 'border-[#7FB069]/40', icon: CheckCircle },
    CANCELLED: { label: t('orders.status.CANCELLED'), color: 'text-red-600',    bg: 'bg-red-50',     border: 'border-red-200',     icon: XCircle },
    FAILED:    { label: t('orders.status.FAILED'),    color: 'text-red-600',    bg: 'bg-red-50',     border: 'border-red-200',     icon: AlertCircle },
    DISPUTED:  { label: t('orders.status.DISPUTED'),  color: 'text-orange-600', bg: 'bg-orange-50',  border: 'border-orange-200',  icon: AlertCircle },
  };
  const [filterStatus, setFilterStatus] = useState<'ALL' | PurchaseStatus>('ALL');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Purchase | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const orderIdParam = searchParams.get('orderId');

  useEffect(() => {
    // Refresh purchases every time this view is mounted (e.g. sidebar navigation)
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

  // Stats derived from live data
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

  const statusFilters: Array<'ALL' | PurchaseStatus> = ['ALL', 'PENDING', 'PAID', 'TO_SHIP', 'COMPLETED', 'CANCELLED', 'DISPUTED'];

  return (
    <div className="animate-in fade-in duration-500">
      {/* Header */}
      {!hideHeader && (
        <div className="flex items-center justify-between mb-6 page-enter">
          <div>
            <h2 className="text-[#2C3E2E] text-xl font-extrabold mb-1 flex items-center gap-2 tracking-tight">
              {t('nav.transactions')} <CreditCard className="text-[#4A7C59]" size={22} />
            </h2>
            <p className="text-[#6B7C6E] text-sm">{t('dashboard.recentOrders')}</p>
          </div>
          <button
            onClick={refreshProducts}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-[#D4E8D4] rounded-xl text-[#4A7C59] text-sm font-medium hover:bg-[#F0F7F0] transition-colors"
          >
            <RefreshCw size={15} />
            {t('actions.refresh')}
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6 page-enter" style={{ animationDelay: '0.1s' }}>
        {[
          { label: t('dashboard.earnings'),   value: `₱${stats.total.toFixed(2)}`, icon: CreditCard,   color: 'text-[#4A7C59]' },
          { label: t('orders.completed'), value: stats.completed,               icon: CheckCircle,  color: 'text-[#4A7C59]' },
          { label: t('orders.pending'),   value: stats.pending,                 icon: Clock,        color: 'text-[#E8C547]' },
          { label: t('orders.cancelled'), value: stats.cancelled,               icon: XCircle,      color: 'text-red-500' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-4 lg:p-5 border border-[#E8EDE8] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[#6B7C6E] text-xs lg:text-sm font-semibold tracking-wide uppercase">{label}</p>
              <Icon size={18} className={color} />
            </div>
            <p className={`text-xl lg:text-2xl font-black tracking-tight ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Status Filter Tabs */}
      <div className="flex gap-2 mb-5 overflow-x-auto tab-scroll pb-1 page-enter" style={{ animationDelay: '0.2s' }}>
        {statusFilters.map(s => {
          const isActive = filterStatus === s;
          const count = s === 'ALL' ? purchases.length : purchases.filter(p => p.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/30 ${
                isActive
                  ? 'bg-[#4A7C59] text-white border-[#4A7C59] shadow-sm scale-105'
                  : 'bg-white text-[#6B7C6E] border-[#D4E8D4] hover:border-[#4A7C59]/50 hover:text-[#4A7C59] hover:bg-[#F0F7F0]'
              }`}
            >
              {s === 'ALL' ? t('orders.allOrders') : STATUS_CONFIG[s].label} ({count})
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-[#D4E8D4] page-enter">
          <Package size={40} className="text-[#9BAD9B] mx-auto mb-3" />
          <p className="text-[#2C3E2E] font-bold mb-1">{t('orders.noOrdersFound')}</p>
          <p className="text-[#6B7C6E] text-sm">New orders will appear when buyers place them</p>
        </div>
      ) : (
        <div className="space-y-4 page-enter" style={{ animationDelay: '0.3s' }}>
          {filtered.map(order => (
            <div key={order.id} onClick={() => {
              searchParams.set('orderId', order.id);
              setSearchParams(searchParams);
            }} className="cursor-pointer">
              <OrderCard
                order={order}
                statusConfig={STATUS_CONFIG}
                isLoading={actionLoading === order.id}
                onConfirm={() => handleAction(() => confirmOrder(order.id), order.id)}
                onShip={() => handleAction(() => shipOrder(order.id), order.id)}
                onCancel={() => handleAction(() => cancelOrder(order.id), order.id)}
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
          onContactUser={() => toast.info(`Opening chat`, { description: 'Coming soon' })}
          onConfirm={() => {
            handleAction(() => confirmOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'PAID' });
          }}
          onShip={() => {
            handleAction(() => shipOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'TO_SHIP' });
          }}
          onCancel={() => {
            handleAction(() => cancelOrder(selectedOrder.id), selectedOrder.id);
            setSelectedOrder({ ...selectedOrder, status: 'CANCELLED' });
          }}
          isLoading={actionLoading === selectedOrder.id}
        />
      )}
    </div>
  );
}

// ─── Order Card ──────────────────────────────────────────────────────────────

function OrderCard({ order, statusConfig, isLoading, onConfirm, onShip, onCancel }: {
  order: Purchase;
  statusConfig: StatusConfig;
  isLoading: boolean;
  onConfirm: () => void;
  onShip: () => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const cfg = statusConfig[order.status] ?? statusConfig.PENDING;
  const StatusIcon = cfg.icon;

  // Derive first item from order_items
  const firstItem = order.order_items?.[0];
  const productName  = firstItem?.product?.name  ?? 'Unknown Product';
  const productImage = firstItem?.product?.image ?? '';
  const unitPrice    = firstItem?.unit_price ?? 0;
  const itemQty      = firstItem?.quantity ?? 1;
  const buyerName    = order.buyer?.name ?? 'Unknown Buyer';
  const displayAddress = order.address?.full_address || order.delivery_address || '—';

  const dateStr = new Date(order.created_at).toLocaleDateString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <div className="bg-white rounded-2xl border border-[#E8EDE8] shadow-sm overflow-hidden hover:shadow-md hover:border-[#D4E8D4] transition-all duration-300">
      {/* Card Header */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-[#F8FAF8] border-b border-[#E8EDE8]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-linear-to-br from-[#4A7C59] to-[#7FB069] rounded-xl flex items-center justify-center shadow-sm">
            <span className="text-white text-xs font-extrabold">{buyerName.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <p className="text-[#2C3E2E] text-sm font-bold">{buyerName}</p>
            <p className="text-[#9BAD9B] text-xs font-mono">#{order.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold border tracking-wide uppercase ${cfg.bg} ${cfg.color} ${cfg.border}`}>
            <StatusIcon size={13} />
            {cfg.label}
          </span>
          <span className="text-[#9BAD9B] text-xs font-medium">{dateStr}</span>
          <button
            onClick={(e) => { e.stopPropagation(); setExpanded(e => !e); }}
            className="w-8 h-8 bg-white border border-[#D4E8D4] rounded-lg flex items-center justify-center hover:bg-[#F0F7F0] hover:border-[#4A7C59]/40 hover:text-[#4A7C59] transition-all text-[#6B7C6E] focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/20"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Product Summary */}
      <div className="flex items-center gap-4 px-5 py-4">
        <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F0F5F0] shrink-0 border border-[#E8EDE8]">
          <ImageWithFallback src={productImage} alt={productName} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[#2C3E2E] font-bold text-sm mb-0.5 truncate">{productName}</p>
          <p className="text-[#6B7C6E] text-xs font-medium">
            Qty: {itemQty} × ₱{unitPrice.toFixed(2)}
            {order.order_items && order.order_items.length > 1 && (
              <span className="ml-2 text-[#4A7C59] font-bold bg-[#F0F7F0] px-1.5 py-0.5 rounded">+{order.order_items.length - 1} more</span>
            )}
          </p>
          <p className="text-[#4A7C59] font-black text-[15px] mt-1 tracking-tight">₱{order.total_amount.toFixed(2)} total</p>
        </div>
        <div className="text-right text-xs text-[#6B7C6E] font-medium shrink-0">
          {order.payment_method === 'GCash' ? (
            <p className="text-[#007DFE] font-bold bg-[#007DFE]/10 px-2 py-1 rounded-lg inline-block mb-1">GCash</p>
          ) : (
            <p className="text-[#E8A200] font-bold bg-amber-50 px-2 py-1 rounded-lg inline-block mb-1">💵 COD</p>
          )}
          <p className="truncate max-w-[130px]">{displayAddress}</p>
        </div>
      </div>

      {/* Expanded: all items */}
      {expanded && order.order_items && order.order_items.length > 1 && (
        <div className="border-t border-[#E8EDE8] px-5 py-4 space-y-3 bg-[#F8FBF8]">
          <p className="text-[10px] font-extrabold text-[#9BAD9B] uppercase tracking-widest">All Items in Order</p>
          {order.order_items.map(item => (
            <div key={item.id} className="flex items-center justify-between text-sm text-[#6B7C6E]">
              <span className="truncate max-w-70 font-medium">{item.product?.name ?? item.product_id}</span>
              <span className="ml-4 shrink-0 font-bold text-[#2C3E2E]">
                {item.quantity} × ₱{item.unit_price.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      {(order.status === 'PENDING' || order.status === 'PAID') && (
        <div className="flex gap-2 px-5 py-4 border-t border-[#E8EDE8] bg-white" onClick={(e) => e.stopPropagation()}>
          {order.status === 'PENDING' && (
            <>
              {order.payment_method === 'Cash on Delivery' && (
                <p className="text-[#E8A200] text-[10px] font-bold px-2 py-1 bg-amber-50 rounded-lg border border-amber-100 w-full mb-1 text-center">
                  💵 Collect cash from buyer before confirming
                </p>
              )}
              {order.payment_method === 'GCash' && (
                <p className="text-[#007DFE] text-[10px] font-bold px-2 py-1 bg-[#007DFE]/5 rounded-lg border border-[#007DFE]/20 w-full mb-1 text-center">
                  Verify transfer in your GCash app first
                </p>
              )}
              <button
                onClick={onConfirm}
                disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-[#4A7C59] to-[#7FB069] text-white text-xs font-bold rounded-xl hover:shadow-lg hover:shadow-[#4A7C59]/20 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/40"
              >
                {isLoading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                {order.payment_method === 'Cash on Delivery' ? 'Confirm Cash Received' : 'Confirm GCash Received'}
              </button>
              <button
                onClick={onCancel}
                disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 border border-red-100 text-xs font-bold rounded-xl hover:bg-red-100 transition-all disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              >
                <XCircle size={14} />
                {t('orders.cancelOrder')}
              </button>
            </>
          )}
          {order.status === 'PAID' && (
            <>
              <button
                onClick={onShip}
                disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-[#4A7C59] to-[#7FB069] text-white text-xs font-bold rounded-xl hover:shadow-lg hover:shadow-[#4A7C59]/20 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:translate-y-0 disabled:shadow-none focus:outline-none focus:ring-2 focus:ring-[#4A7C59]/40"
              >
                {isLoading ? <Loader2 size={14} className="animate-spin" /> : <Truck size={14} />}
                {t('actions.markAsShipped')}
              </button>
              <button
                onClick={onCancel}
                disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 border border-red-100 text-xs font-bold rounded-xl hover:bg-red-100 transition-all disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              >
                <XCircle size={14} />
                {t('common.cancel')}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}