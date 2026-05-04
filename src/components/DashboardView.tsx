import { useState } from 'react';
import { 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  Star, 
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Eye,
  Edit,
  Trash2,
  ClipboardList
} from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Product {
  id: string;
  name: string;
  seller: string;
  location: string;
  price: number;
  category: string;
  image: string;
  stock?: number;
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
  // Derive metrics
  const totalSales = purchases.reduce((sum, p) => sum + (p.total_amount || 0), 0);
  const activeProducts = products.length;
  const pendingOrders = purchases.filter(p => p.status === 'PENDING' || p.status === 'PAID' || p.status === 'To Pay' || p.status === 'To Ship').length;
  const pendingPayout = purchases.filter(p => p.status === 'PENDING' || p.status === 'PAID' || p.status === 'To Pay' || p.status === 'To Ship').reduce((sum, p) => sum + (p.total_amount || 0), 0);
  const availableBalance = totalSales - pendingPayout;

  // Live rating stats
  const ratingCount = reviews.length;
  const ratingSum = reviews.reduce((sum, r) => sum + r.rating, 0);
  const averageRating = ratingCount > 0 ? (ratingSum / ratingCount).toFixed(1) : '—';
  const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));
  const recentReviews = [...reviews].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  ).slice(0, 3);
  return (
    <div className="space-y-6">
      {/* Key Metrics Overview */}
      <div className="grid grid-cols-4 gap-6">
        {/* Total Sales */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-[#4A7C59]/10 rounded-xl flex items-center justify-center">
              <TrendingUp className="text-[#4A7C59]" size={24} />
            </div>
            <span className="flex items-center gap-1 text-green-600 text-sm">
              <ArrowUpRight size={16} />
              12%
            </span>
          </div>
          <p className="text-[#6B7C6E] text-sm mb-1">Total Sales</p>
          <p className="text-[#2C3E2E] text-2xl">₱{totalSales.toLocaleString()}</p>
        </div>

        {/* Active Products */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-[#7FB069]/10 rounded-xl flex items-center justify-center">
              <Package className="text-[#7FB069]" size={24} />
            </div>
            <span className="flex items-center gap-1 text-green-600 text-sm">
              <ArrowUpRight size={16} />
              8%
            </span>
          </div>
          <p className="text-[#6B7C6E] text-sm mb-1">Active Products</p>
          <p className="text-[#2C3E2E] text-2xl">{activeProducts}</p>
        </div>

        {/* Pending Orders */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-[#E8C547]/10 rounded-xl flex items-center justify-center">
              <ShoppingCart className="text-[#E8C547]" size={24} />
            </div>
            <span className="flex items-center gap-1 text-orange-600 text-sm">
              <ArrowDownRight size={16} />
              3%
            </span>
          </div>
          <p className="text-[#6B7C6E] text-sm mb-1">Pending Orders</p>
          <p className="text-[#2C3E2E] text-2xl">{pendingOrders}</p>
        </div>

        {/* Average Rating */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-[#E8C547]/10 rounded-xl flex items-center justify-center">
              <Star className="text-[#E8C547]" size={24} />
            </div>
            <span className="text-[#6B7C6E] text-xs">{ratingCount} review{ratingCount !== 1 ? 's' : ''}</span>
          </div>
          <p className="text-[#6B7C6E] text-sm mb-1">Average Rating</p>
          <p className="text-[#2C3E2E] text-2xl">{averageRating}</p>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Sales Performance - 2 columns */}
        <div className="col-span-2 bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#2C3E2E] text-lg flex items-center gap-2">Sales Performance <TrendingUp className="text-[#4A7C59]" size={20} /></h3>
            <select className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-[#2C3E2E] focus:outline-none focus:ring-2 focus:ring-[#4A7C59]">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 3 months</option>
            </select>
          </div>

          {/* Simple Bar Chart Visualization */}
          <div className="space-y-4">
            <SalesBar day="Mon" amount={3200} percentage={80} />
            <SalesBar day="Tue" amount={4100} percentage={95} />
            <SalesBar day="Wed" amount={2800} percentage={65} />
            <SalesBar day="Thu" amount={3600} percentage={85} />
            <SalesBar day="Fri" amount={4500} percentage={100} />
            <SalesBar day="Sat" amount={3900} percentage={90} />
            <SalesBar day="Sun" amount={2400} percentage={55} />
          </div>
        </div>

        {/* Earnings & Payout Summary - 1 column */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#2C3E2E] text-lg flex items-center gap-2">Earnings <DollarSign className="text-[#4A7C59]" size={20} /></h3>
          </div>

          <div className="space-y-4">
            {/* Total Earnings */}
            <div className="p-4 bg-gradient-to-br from-[#4A7C59] to-[#7FB069] rounded-xl text-white">
              <p className="text-white/80 text-sm mb-1">Total Earnings</p>
              <p className="text-2xl mb-2">₱{totalSales.toLocaleString()}</p>
              <p className="text-white/70 text-xs">This month</p>
            </div>

            {/* Pending Payout */}
            <div className="p-4 bg-[#F5F1E8] rounded-xl">
              <p className="text-[#6B7C6E] text-sm mb-1">Pending Payout</p>
              <p className="text-[#2C3E2E] text-xl mb-2">₱{pendingPayout.toLocaleString()}</p>
              <p className="text-[#6B7C6E] text-xs">Processes in 3 days</p>
            </div>

            {/* Available Balance */}
            <div className="p-4 bg-[#F5F1E8] rounded-xl">
              <p className="text-[#6B7C6E] text-sm mb-1">Available Balance</p>
              <p className="text-[#2C3E2E] text-xl mb-3">₱{availableBalance.toLocaleString()}</p>
              <button className="w-full px-4 py-2 bg-[#4A7C59] text-white rounded-lg hover:bg-[#7FB069] transition-colors text-sm">
                Request Payout
              </button>
            </div>
          </div>
        </div>

        {/* Product Inventory - 2 columns */}
        <div className="col-span-2 bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#2C3E2E] text-lg flex items-center gap-2">Product Inventory <Package className="text-[#4A7C59]" size={20} /></h3>
            <button className="text-[#4A7C59] hover:underline text-sm flex items-center gap-1">
              View All
              <ArrowUpRight size={16} />
            </button>
          </div>

          {/* Inventory Table */}
          <div className="space-y-3">
            {products.slice(0, 5).map(p => (
              <InventoryRow 
                key={p.id}
                name={p.name} 
                category={p.category}
                stock={p.stock ?? 50}
                price={p.price}
                status={p.stock === 0 ? 'Out of Stock' : (p.stock ?? 50) < 10 ? 'Low Stock' : 'In Stock'}
              />
            ))}
            {products.length === 0 && (
              <p className="text-gray-500 text-sm py-4">No products in inventory.</p>
            )}
          </div>
        </div>

        {/* Order Management - 1 column */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#2C3E2E] text-lg flex items-center gap-2">Recent Orders <ClipboardList className="text-[#4A7C59]" size={20} /></h3>
          </div>

          <div className="space-y-3">
            {purchases.slice(0, 4).map(p => {
              const productName = p.order_items?.[0]?.products?.name ?? 'Unknown Product';
              return (
                <OrderCard 
                  key={p.id}
                  orderId={p.id}
                  customer={`Buyer (${productName})`}
                  amount={p.total_amount || 0}
                  status={p.status === 'COMPLETED' ? 'completed' : p.status === 'CANCELLED' ? 'cancelled' : p.status === 'PAID' || p.status === 'TO_SHIP' ? 'processing' : 'pending'}
                />
              );
            })}
            {purchases.length === 0 && (
              <p className="text-gray-500 text-sm py-4">No recent orders.</p>
            )}
          </div>

          <button className="w-full mt-4 px-4 py-3 border border-gray-200 rounded-lg text-[#4A7C59] hover:bg-[#F5F1E8] transition-colors text-sm">
            View All Orders
          </button>
        </div>

        {/* Customer Ratings and Feedback - Full width */}
        <div className="col-span-3 bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[#2C3E2E] text-lg flex items-center gap-2">Customer Ratings & Feedback <Star className="text-[#E8C547]" size={20} /></h3>
          </div>

          {ratingCount === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
              <Star size={36} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No reviews yet. Complete your first sale to start collecting feedback.</p>
            </div>
          ) : (
            <>
              {/* Rating Summary */}
              <div className="grid grid-cols-5 gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="text-center">
                  <div className="text-3xl text-[#4A7C59] mb-2">{averageRating}</div>
                  <div className="flex justify-center mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={16} className={star <= Math.round(ratingSum / ratingCount) ? 'text-[#E8C547] fill-[#E8C547]' : 'text-gray-300'} />
                    ))}
                  </div>
                  <p className="text-[#6B7C6E] text-xs">{ratingCount} review{ratingCount !== 1 ? 's' : ''}</p>
                </div>
                <div className="col-span-4 space-y-2">
                  {ratingDistribution.map(({ star, count }) => (
                    <RatingBar key={star} stars={star} count={count} total={ratingCount} />
                  ))}
                </div>
              </div>

              {/* Recent Reviews */}
              {recentReviews.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                  {recentReviews.map(review => {
                    const buyerName = review.buyer?.name ?? 'Anonymous';
                    const productName = review.products?.name ?? '—';
                    const dateStr = new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    return (
                      <ReviewCard
                        key={review.id}
                        customer={buyerName}
                        rating={review.rating}
                        comment={review.comment || ''}
                        date={dateStr}
                        productName={productName}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Helper Components
function SalesBar({ day, amount, percentage }: { day: string; amount: number; percentage: number }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-[#6B7C6E] text-sm w-12">{day}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-8 overflow-hidden">
        <div 
          className="bg-gradient-to-r from-[#4A7C59] to-[#7FB069] h-full rounded-full flex items-center justify-end px-3"
          style={{ width: `${percentage}%` }}
        >
          <span className="text-white text-xs">₱{amount.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

function InventoryRow({ 
  name, 
  category, 
  stock, 
  price, 
  status 
}: { 
  name: string; 
  category: string; 
  stock: number; 
  price: number; 
  status: string;
}) {
  const statusColors = {
    'In Stock': 'bg-green-100 text-green-700',
    'Low Stock': 'bg-orange-100 text-orange-700',
    'Out of Stock': 'bg-red-100 text-red-700'
  };

  return (
    <div className="flex items-center justify-between p-3 hover:bg-[#F5F1E8] rounded-lg transition-colors">
      <div className="flex-1">
        <p className="text-[#2C3E2E] text-sm font-medium">{name}</p>
        <p className="text-[#6B7C6E] text-xs">{category}</p>
      </div>
      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-[#2C3E2E] text-sm">Stock: {stock}</p>
          <p className="text-[#4A7C59] text-xs">₱{price}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs ${statusColors[status as keyof typeof statusColors]}`}>
          {status}
        </span>
        <div className="flex gap-2">
          <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <Edit size={14} className="text-[#6B7C6E]" />
          </button>
          <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <Trash2 size={14} className="text-red-500" />
          </button>
        </div>
      </div>
    </div>
  );
}

function OrderCard({ 
  orderId, 
  customer, 
  amount, 
  status 
}: { 
  orderId: string; 
  customer: string; 
  amount: number; 
  status: string;
}) {
  const statusConfig = {
    pending: { bg: 'bg-orange-100', text: 'text-orange-700', label: 'Pending' },
    processing: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Processing' },
    completed: { bg: 'bg-green-100', text: 'text-green-700', label: 'Completed' },
    cancelled: { bg: 'bg-red-100', text: 'text-red-700', label: 'Cancelled' }
  };

  const config = statusConfig[status as keyof typeof statusConfig];

  return (
    <div className="p-3 border border-gray-100 rounded-lg hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[#6B7C6E] text-xs">{orderId}</p>
        <span className={`px-2 py-1 rounded-full text-xs ${config.bg} ${config.text}`}>
          {config.label}
        </span>
      </div>
      <p className="text-[#2C3E2E] text-sm mb-1">{customer}</p>
      <p className="text-[#4A7C59] font-medium">₱{amount}</p>
    </div>
  );
}

function RatingBar({ stars, count, total }: { stars: number; count: number; total: number }) {
  const percentage = (count / total) * 100;

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1 w-16">
        <span className="text-[#6B7C6E] text-xs">{stars}</span>
        <Star size={12} className="text-[#E8C547] fill-[#E8C547]" />
      </div>
      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
        <div 
          className="bg-[#E8C547] h-full rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-[#6B7C6E] text-xs w-8">{count}</span>
    </div>
  );
}

function ReviewCard({ 
  customer, 
  rating, 
  comment, 
  date,
  productName,
}: { 
  customer: string; 
  rating: number; 
  comment: string; 
  date: string;
  productName?: string;
}) {
  return (
    <div className="p-4 border border-gray-100 rounded-lg hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[#2C3E2E] font-medium text-sm">{customer}</p>
        <div className="flex">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              size={14} 
              className={i < rating ? 'text-[#E8C547] fill-[#E8C547]' : 'text-gray-300'} 
            />
          ))}
        </div>
      </div>
      {comment && <p className="text-[#6B7C6E] text-sm mb-2 leading-relaxed">{comment}</p>}
      <div className="flex items-center justify-between">
        <p className="text-gray-400 text-xs">{date}</p>
        {productName && <p className="text-gray-400 text-xs truncate max-w-[120px]">{productName}</p>}
      </div>
    </div>
  );
}