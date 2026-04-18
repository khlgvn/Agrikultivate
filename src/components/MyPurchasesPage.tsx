import { useState } from 'react';
import { X, Package, Search, CreditCard, Truck, CheckCircle, XCircle, MessageCircle, Star } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { toast } from 'sonner@2.0.3';

interface Purchase {
  id: string;
  product: {
    id: number;
    name: string;
    image: string;
    seller: string;
  };
  quantity: number;
  totalAmount: number;
  paymentMethod: 'gcash' | 'meetup';
  deliveryAddress: string;
  status: 'To Pay' | 'To Ship' | 'To Receive' | 'Completed' | 'Cancelled';
  orderDate: string;
  trackingNumber?: string;
}

interface MyPurchasesPageProps {
  onClose: () => void;
  purchases: Purchase[];
  onUpdatePurchaseStatus?: (purchaseId: string, newStatus: Purchase['status']) => void;
}

export function MyPurchasesPage({ onClose, purchases, onUpdatePurchaseStatus }: MyPurchasesPageProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'To Pay' | 'To Ship' | 'To Receive' | 'Completed' | 'Cancelled'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const tabs = [
    { id: 'all' as const, label: 'All', icon: Package },
    { id: 'To Pay' as const, label: 'To Pay', icon: CreditCard },
    { id: 'To Ship' as const, label: 'To Ship', icon: Package },
    { id: 'To Receive' as const, label: 'To Receive', icon: Truck },
    { id: 'Completed' as const, label: 'Completed', icon: CheckCircle },
    { id: 'Cancelled' as const, label: 'Cancelled', icon: XCircle }
  ];

  const filteredPurchases = purchases.filter(purchase => {
    const matchesTab = activeTab === 'all' || purchase.status === activeTab;
    const matchesSearch = purchase.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         purchase.product.seller.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const getStatusColor = (status: Purchase['status']) => {
    switch (status) {
      case 'To Pay':
        return 'bg-[#F39C12] text-white';
      case 'To Ship':
        return 'bg-[#3498DB] text-white';
      case 'To Receive':
        return 'bg-[#9B59B6] text-white';
      case 'Completed':
        return 'bg-[#2ECC71] text-white';
      case 'Cancelled':
        return 'bg-[#E74C3C] text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const handleMarkAsReceived = (purchaseId: string) => {
    if (onUpdatePurchaseStatus) {
      onUpdatePurchaseStatus(purchaseId, 'Completed');
      toast.success('Order marked as received!', {
        description: 'Thank you for your purchase'
      });
    }
  };

  const handleCancelOrder = (purchaseId: string) => {
    if (onUpdatePurchaseStatus) {
      onUpdatePurchaseStatus(purchaseId, 'Cancelled');
      toast.success('Order cancelled successfully');
    }
  };

  const handleContactSeller = (sellerName: string) => {
    toast.info(`Opening chat with ${sellerName}`, {
      description: 'This feature will be available soon'
    });
  };

  const handleLeaveReview = (productName: string) => {
    toast.info(`Leave a review for ${productName}`, {
      description: 'Review feature coming soon'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#F9FAFB] rounded-3xl w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#902020] to-[#902828] rounded-xl flex items-center justify-center">
                <Package size={28} className="text-white" />
              </div>
              <div>
                <h2 className="text-gray-900">My Purchases</h2>
                <p className="text-gray-600 text-sm">Track and manage your orders</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors"
            >
              <X size={20} className="text-gray-700" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search orders by product name or seller..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#902020] focus:bg-white"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white border-b border-gray-200 px-8">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const count = tab.id === 'all' 
                ? purchases.length 
                : purchases.filter(p => p.status === tab.id).length;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-[#902020] text-[#902020]'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                  {count > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id ? 'bg-[#902020] text-white' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Purchase List */}
        <div className="flex-1 overflow-y-auto p-8">
          {filteredPurchases.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package size={48} className="text-gray-400" />
              </div>
              <h3 className="text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600">
                {searchQuery ? 'Try a different search term' : 'Start shopping to see your orders here'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPurchases.map((purchase) => (
                <PurchaseCard
                  key={purchase.id}
                  purchase={purchase}
                  onMarkAsReceived={handleMarkAsReceived}
                  onCancelOrder={handleCancelOrder}
                  onContactSeller={handleContactSeller}
                  onLeaveReview={handleLeaveReview}
                  getStatusColor={getStatusColor}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PurchaseCard({ 
  purchase, 
  onMarkAsReceived, 
  onCancelOrder, 
  onContactSeller,
  onLeaveReview,
  getStatusColor 
}: { 
  purchase: Purchase;
  onMarkAsReceived: (id: string) => void;
  onCancelOrder: (id: string) => void;
  onContactSeller: (seller: string) => void;
  onLeaveReview: (productName: string) => void;
  getStatusColor: (status: Purchase['status']) => string;
}) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#902020] rounded-full flex items-center justify-center">
            <span className="text-white text-sm">{purchase.product.seller.charAt(0)}</span>
          </div>
          <div>
            <p className="text-gray-900">{purchase.product.seller}</p>
            <p className="text-gray-500 text-xs">{purchase.orderDate}</p>
          </div>
        </div>
        <span className={`px-4 py-2 rounded-lg text-sm ${getStatusColor(purchase.status)}`}>
          {purchase.status}
        </span>
      </div>

      {/* Product Info */}
      <div className="flex gap-4 mb-4">
        <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
          <ImageWithFallback
            src={purchase.product.image}
            alt={purchase.product.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-gray-900 mb-2">{purchase.product.name}</h3>
          <p className="text-gray-600 text-sm mb-1">Quantity: {purchase.quantity}</p>
          <p className="text-[#2ECC71]">₱{purchase.totalAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Order Details */}
      <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Payment Method:</span>
          <span className="text-gray-900">{purchase.paymentMethod === 'gcash' ? 'GCash' : 'Meet Up (COD)'}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Delivery Address:</span>
          <span className="text-gray-900 text-right">{purchase.deliveryAddress}</span>
        </div>
        {purchase.trackingNumber && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Tracking Number:</span>
            <span className="text-gray-900">{purchase.trackingNumber}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => onContactSeller(purchase.product.seller)}
          className="flex-1 px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
        >
          <MessageCircle size={18} />
          Contact Seller
        </button>

        {purchase.status === 'To Pay' && (
          <button
            onClick={() => onCancelOrder(purchase.id)}
            className="flex-1 px-4 py-3 bg-white border border-[#E74C3C] text-[#E74C3C] rounded-xl hover:bg-red-50 transition-colors"
          >
            Cancel Order
          </button>
        )}

        {purchase.status === 'To Receive' && (
          <button
            onClick={() => onMarkAsReceived(purchase.id)}
            className="flex-1 px-4 py-3 bg-[#2ECC71] text-white rounded-xl hover:bg-[#27ae60] transition-colors flex items-center justify-center gap-2"
          >
            <CheckCircle size={18} />
            Order Received
          </button>
        )}

        {purchase.status === 'Completed' && (
          <button
            onClick={() => onLeaveReview(purchase.product.name)}
            className="flex-1 px-4 py-3 bg-[#F0D858] text-[#000000] rounded-xl hover:bg-[#F0D058] transition-colors flex items-center justify-center gap-2"
          >
            <Star size={18} />
            Leave Review
          </button>
        )}
      </div>
    </div>
  );
}
