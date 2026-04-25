import { useState } from 'react';
import { Store, Package, BarChart3, Truck, Wallet, TrendingUp, HelpCircle, Settings, ChevronRight, X, DollarSign, ShoppingBag, Clock } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { getInitials } from './ui/utils';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { MyListingsPage } from './MyListingsPage';

interface SellerProfilePageProps {
  userEmail: string;
  onClose: () => void;
}

export function SellerProfilePage({ userEmail, onClose }: SellerProfilePageProps) {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [showMyListings, setShowMyListings] = useState(false);

  const salesMetrics = {
    totalSales: 45680,
    pendingOrders: 12,
    activeProducts: 28,
    monthlyRevenue: 15240
  };

  const recentOrders = [
    { id: 'ORD-2405', customer: 'Juan Cruz', product: 'Campus Hoodie', amount: 550, status: 'Pending' },
    { id: 'ORD-2404', customer: 'Maria Santos', product: 'Study Planner', amount: 200, status: 'Processing' },
    { id: 'ORD-2403', customer: 'Pedro Reyes', product: 'Tote Bag', amount: 450, status: 'Shipped' },
    { id: 'ORD-2402', customer: 'Anna Garcia', product: 'Sticker Pack', amount: 80, status: 'Delivered' }
  ];

  const products = [
    {
      id: 1,
      name: 'Campus Hoodie - Navy',
      price: 550,
      stock: 15,
      sold: 24,
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1760126130338-4e6c9043ee2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob29kaWUlMjBjbG90aGluZyUyMGZhc2hpb258ZW58MXx8fHwxNzYyOTM5ODY4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 2,
      name: 'Study Planner',
      price: 200,
      stock: 8,
      sold: 12,
      status: 'Active',
      image: 'https://images.unsplash.com/photo-1607702545809-41caf57f82c8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbGFubmVyJTIwbm90ZWJvb2slMjBzdHVkeXxlbnwxfHx8fDE3NjMwNDAwNDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 3,
      name: 'Vintage Tote Bag',
      price: 450,
      stock: 3,
      sold: 18,
      status: 'Low Stock',
      image: 'https://images.unsplash.com/photo-1727691038583-bd59f477bb4f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXNoaW9uJTIwdG90ZSUyMGJhZ3xlbnwxfHx8fDE3NjMwNDAwMzh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: 4,
      name: 'Custom Sticker Pack',
      price: 80,
      stock: 0,
      sold: 45,
      status: 'Out of Stock',
      image: 'https://images.unsplash.com/photo-1738606409840-3dcf8a7337c6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb2xvcmZ1bCUyMHN0aWNrZXJzJTIwY3JhZnR8ZW58MXx8fHwxNzYzMDQwMDM4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  const menuItems = [
    { id: 'dashboard', icon: BarChart3, label: 'Sales Dashboard' },
    { id: 'store', icon: Store, label: 'Store Settings' },
    { id: 'products', icon: Package, label: 'Product Management' },
    { id: 'orders', icon: Truck, label: 'Order Fulfillment' },
    { id: 'payout', icon: Wallet, label: 'Payout Settings' },
    { id: 'analytics', icon: TrendingUp, label: 'Analytics & Reports' },
    { id: 'help', icon: HelpCircle, label: 'Help & Support' }
  ];

  if (showMyListings) {
    return <MyListingsPage onClose={() => setShowMyListings(false)} />;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#F9FAFB] rounded-3xl w-full max-w-7xl h-[90vh] flex overflow-hidden shadow-2xl">
        {/* Sidebar Navigation */}
        <aside className="w-72 bg-white p-6 flex flex-col border-r border-gray-200">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-gray-900">Seller Hub</h2>
            <button 
              onClick={onClose}
              className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Profile Summary */}
          <div className="bg-gradient-to-br from-[#F39C12] to-[#e67e22] rounded-2xl p-6 text-white mb-6">
            <Avatar className="w-20 h-20 mb-4 mx-auto border-4 border-white border-opacity-20 shadow-lg">
              <AvatarFallback className="bg-white bg-opacity-20 text-white text-2xl font-bold">
                {getInitials(userEmail.split('@')[0].replace(/[\._-]/g, ' '))}
              </AvatarFallback>
            </Avatar>
            <p className="text-center mb-1">{userEmail.split('@')[0]}</p>
            <p className="text-center text-xs opacity-90">Seller Account</p>
            <div className="mt-4 pt-4 border-t border-white border-opacity-20">
              <div className="flex justify-between items-center text-xs">
                <span className="opacity-90">Store Rating</span>
                <span>⭐ 4.8</span>
              </div>
            </div>
          </div>

          {/* My Listings Button */}
          <button 
            onClick={() => setShowMyListings(true)}
            className="w-full mb-4 py-3 bg-gradient-to-r from-[#2ECC71] to-[#27ae60] text-white rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Package size={18} />
            <span>My Listings</span>
          </button>

          {/* Menu Items */}
          <nav className="flex-1 space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeSection === item.id
                    ? 'bg-[#F39C12] text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <item.icon size={20} />
                <span className="flex-1 text-left text-sm">{item.label}</span>
                <ChevronRight size={16} className={activeSection === item.id ? 'opacity-100' : 'opacity-0'} />
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          {/* Sales Dashboard */}
          {activeSection === 'dashboard' && (
            <div>
              <h1 className="text-gray-900 mb-6">Sales Dashboard</h1>
              
              {/* Metrics Cards */}
              <div className="grid grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-2xl p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#2ECC71] bg-opacity-10 rounded-xl flex items-center justify-center">
                      <DollarSign size={24} className="text-[#2ECC71]" />
                    </div>
                    <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">+12%</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-1">Total Sales</p>
                  <p className="text-gray-900 text-2xl">₱{salesMetrics.totalSales.toLocaleString()}</p>
                </div>

                <div className="bg-white rounded-2xl p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#F39C12] bg-opacity-10 rounded-xl flex items-center justify-center">
                      <Clock size={24} className="text-[#F39C12]" />
                    </div>
                    <span className="text-xs text-orange-600 bg-orange-50 px-2 py-1 rounded-full">Urgent</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-1">Pending Orders</p>
                  <p className="text-gray-900 text-2xl">{salesMetrics.pendingOrders}</p>
                </div>

                <div className="bg-white rounded-2xl p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#3498db] bg-opacity-10 rounded-xl flex items-center justify-center">
                      <ShoppingBag size={24} className="text-[#3498db]" />
                    </div>
                    <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">Active</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-1">Active Products</p>
                  <p className="text-gray-900 text-2xl">{salesMetrics.activeProducts}</p>
                </div>

                <div className="bg-white rounded-2xl p-6 hover:shadow-lg transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-[#9b59b6] bg-opacity-10 rounded-xl flex items-center justify-center">
                      <TrendingUp size={24} className="text-[#9b59b6]" />
                    </div>
                    <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full">+8%</span>
                  </div>
                  <p className="text-gray-600 text-sm mb-1">Monthly Revenue</p>
                  <p className="text-gray-900 text-2xl">₱{salesMetrics.monthlyRevenue.toLocaleString()}</p>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-gray-900">Recent Orders</h3>
                  <button className="text-[#F39C12] hover:underline text-sm">View All</button>
                </div>
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                      <div className="flex-1">
                        <p className="text-gray-900 mb-1">{order.id}</p>
                        <p className="text-gray-600 text-sm">{order.customer} • {order.product}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-gray-900">₱{order.amount}</p>
                        <span className={`px-3 py-1 rounded-full text-xs ${
                          order.status === 'Pending' ? 'bg-orange-100 text-orange-700' :
                          order.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'Shipped' ? 'bg-purple-100 text-purple-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {order.status}
                        </span>
                        <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                          Process
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Store Settings */}
          {activeSection === 'store' && (
            <div>
              <h1 className="text-gray-900 mb-6">Store Settings</h1>
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6">
                  <h3 className="text-gray-900 mb-4">Store Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-gray-700 text-sm mb-2">Store Name</label>
                      <input
                        type="text"
                        defaultValue={`${userEmail.split('@')[0]}'s Store`}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm mb-2">Store Description</label>
                      <textarea
                        rows={4}
                        defaultValue="Quality products from a trusted campus seller"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm mb-2">Campus Location</label>
                      <input
                        type="text"
                        placeholder="e.g., Engineering Building, Main Plaza"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12]"
                      />
                    </div>
                  </div>
                  <button className="mt-6 px-6 py-3 bg-[#F39C12] text-white rounded-xl hover:bg-[#e67e22] transition-colors">
                    Save Changes
                  </button>
                </div>

                <div className="bg-white rounded-2xl p-6">
                  <h3 className="text-gray-900 mb-4">Operating Hours</h3>
                  <div className="space-y-3">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                      <div key={day} className="flex items-center justify-between py-2">
                        <span className="text-gray-700">{day}</span>
                        <div className="flex items-center gap-3">
                          <input
                            type="time"
                            defaultValue="09:00"
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                          />
                          <span className="text-gray-400">to</span>
                          <input
                            type="time"
                            defaultValue="17:00"
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Product Management */}
          {activeSection === 'products' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-gray-900">Product Management</h1>
                <button className="px-4 py-2 bg-[#F39C12] text-white rounded-lg hover:bg-[#e67e22] transition-colors">
                  + Add New Product
                </button>
              </div>

              <div className="space-y-4">
                {products.map((product) => (
                  <div key={product.id} className="bg-white rounded-2xl p-6 hover:shadow-md transition-all">
                    <div className="flex items-center gap-4">
                      <div className="w-24 h-24 bg-gradient-to-br from-[#7dd3c0] to-[#86bc42] rounded-xl overflow-hidden flex-shrink-0">
                        <ImageWithFallback
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-gray-900">{product.name}</h3>
                          <span className={`px-3 py-1 rounded-full text-xs ${
                            product.status === 'Active' ? 'bg-green-100 text-green-700' :
                            product.status === 'Low Stock' ? 'bg-orange-100 text-orange-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {product.status}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <p className="text-gray-500">Price</p>
                            <p className="text-gray-900">₱{product.price}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Stock</p>
                            <p className="text-gray-900">{product.stock} units</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Sold</p>
                            <p className="text-gray-900">{product.sold} units</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                          Edit
                        </button>
                        <button className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm">
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order Fulfillment */}
          {activeSection === 'orders' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-gray-900">Order Fulfillment</h1>
                <div className="flex gap-2">
                  <button className="px-4 py-2 bg-[#F39C12] text-white rounded-lg text-sm">All</button>
                  <button className="px-4 py-2 bg-white text-gray-600 rounded-lg text-sm hover:bg-gray-50">Pending</button>
                  <button className="px-4 py-2 bg-white text-gray-600 rounded-lg text-sm hover:bg-gray-50">Processing</button>
                  <button className="px-4 py-2 bg-white text-gray-600 rounded-lg text-sm hover:bg-gray-50">Completed</button>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6">
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <p className="text-gray-900">{order.id}</p>
                          <span className={`px-3 py-1 rounded-full text-xs ${
                            order.status === 'Pending' ? 'bg-orange-100 text-orange-700' :
                            order.status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                            order.status === 'Shipped' ? 'bg-purple-100 text-purple-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-1">Customer: {order.customer}</p>
                        <p className="text-gray-500 text-sm">Product: {order.product}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-gray-500 text-sm mb-1">Amount</p>
                          <p className="text-gray-900">₱{order.amount}</p>
                        </div>
                        {order.status === 'Pending' && (
                          <button className="px-4 py-2 bg-[#F39C12] text-white rounded-lg hover:bg-[#e67e22] transition-colors text-sm">
                            Accept Order
                          </button>
                        )}
                        {order.status === 'Processing' && (
                          <button className="px-4 py-2 bg-[#3498db] text-white rounded-lg hover:bg-[#2980b9] transition-colors text-sm">
                            Mark as Shipped
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Payout Settings */}
          {activeSection === 'payout' && (
            <div>
              <h1 className="text-gray-900 mb-6">Payout Settings</h1>
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6">
                  <h3 className="text-gray-900 mb-4">Current Balance</h3>
                  <div className="bg-gradient-to-br from-[#2ECC71] to-[#27ae60] rounded-2xl p-8 text-white mb-4">
                    <p className="text-sm opacity-90 mb-2">Available for Withdrawal</p>
                    <p className="text-4xl mb-4">₱{salesMetrics.monthlyRevenue.toLocaleString()}</p>
                    <button className="px-6 py-3 bg-white text-[#2ECC71] rounded-lg hover:bg-opacity-90 transition-colors">
                      Withdraw Now
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6">
                  <h3 className="text-gray-900 mb-4">Payout Method</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 border-2 border-[#F39C12] rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#007DFF] rounded-xl flex items-center justify-center">
                          <Wallet size={24} className="text-white" />
                        </div>
                        <div>
                          <p className="text-gray-900">GCash</p>
                          <p className="text-gray-600 text-sm">0917-XXX-1234</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-[#F39C12] bg-opacity-10 text-[#F39C12] rounded-full text-xs">
                        Default
                      </span>
                    </div>
                    <button className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
                      + Add Payout Method
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Analytics & Reports */}
          {activeSection === 'analytics' && (
            <div>
              <h1 className="text-gray-900 mb-6">Analytics & Reports</h1>
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-2xl p-6">
                  <h3 className="text-gray-900 mb-4">Sales Trend</h3>
                  <div className="h-48 flex items-end justify-between gap-2">
                    {[65, 45, 80, 55, 70, 90, 75].map((height, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2">
                        <div 
                          className="w-full bg-gradient-to-t from-[#F39C12] to-[#e67e22] rounded-t-lg transition-all hover:opacity-80"
                          style={{ height: `${height}%` }}
                        />
                        <span className="text-xs text-gray-500">
                          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6">
                  <h3 className="text-gray-900 mb-4">Top Selling Products</h3>
                  <div className="space-y-3">
                    {products.slice(0, 3).map((product, index) => (
                      <div key={product.id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 bg-[#F39C12] bg-opacity-10 rounded-full flex items-center justify-center text-[#F39C12] text-xs">
                            {index + 1}
                          </span>
                          <span className="text-gray-700 text-sm">{product.name}</span>
                        </div>
                        <span className="text-gray-900">{product.sold} sold</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-900">Download Reports</h3>
                  <select className="px-4 py-2 border border-gray-200 rounded-lg text-sm">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last 3 months</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <button className="px-4 py-3 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors text-sm">
                    Sales Report
                  </button>
                  <button className="px-4 py-3 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors text-sm">
                    Product Report
                  </button>
                  <button className="px-4 py-3 bg-gray-50 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors text-sm">
                    Customer Report
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Help & Support */}
          {activeSection === 'help' && (
            <div>
              <h1 className="text-gray-900 mb-6">Help & Support</h1>
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-2xl p-6 text-center hover:shadow-lg transition-all cursor-pointer">
                  <div className="w-16 h-16 bg-[#F39C12] bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <HelpCircle size={32} className="text-[#F39C12]" />
                  </div>
                  <h3 className="text-gray-900 mb-2">Seller Guidelines</h3>
                  <p className="text-gray-600 text-sm">Learn best practices for sellers</p>
                </div>
                <div className="bg-white rounded-2xl p-6 text-center hover:shadow-lg transition-all cursor-pointer">
                  <div className="w-16 h-16 bg-[#2ECC71] bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Settings size={32} className="text-[#2ECC71]" />
                  </div>
                  <h3 className="text-gray-900 mb-2">Platform Fees</h3>
                  <p className="text-gray-600 text-sm">Understand commission structure</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6">
                <h3 className="text-gray-900 mb-4">Contact Support</h3>
                <textarea
                  rows={5}
                  placeholder="Describe your issue or question..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F39C12] mb-4"
                />
                <button className="px-6 py-3 bg-[#F39C12] text-white rounded-xl hover:bg-[#e67e22] transition-colors">
                  Submit
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}