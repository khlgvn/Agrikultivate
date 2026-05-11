import { useState, useEffect } from 'react';
import { Users, ShoppingBag, Package, TrendingUp } from 'lucide-react';
import { supabase } from '../utils/supabase';

export function AdminOverview() {
  const [stats, setStats] = useState({ users: 0, orders: 0, products: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { count: usersCount } = await supabase.from('users').select('*', { count: 'exact', head: true });
        const { count: ordersCount } = await supabase.from('orders').select('*', { count: 'exact', head: true });
        const { count: productsCount } = await supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true);
        
        const { data: revenueData } = await supabase.from('orders').select('total_amount').eq('status', 'COMPLETED');
        const revenue = revenueData ? revenueData.reduce((sum, order) => sum + (order.total_amount || 0), 0) : 0;

        setStats({
          users: usersCount || 0,
          orders: ordersCount || 0,
          products: productsCount || 0,
          revenue
        });
      } catch (err) {
        console.error('Error fetching overview stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-[#9BAD9B] font-bold animate-pulse">Loading overview...</div>;
  }

  const statCards = [
    { title: 'Total Users', value: stats.users, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
    { title: 'Total Orders', value: stats.orders, icon: ShoppingBag, color: 'text-orange-500', bg: 'bg-orange-50' },
    { title: 'Active Products', value: stats.products, icon: Package, color: 'text-purple-500', bg: 'bg-purple-50' },
    { title: 'GMV (Completed)', value: `₱${stats.revenue.toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${stat.bg}`}>
              <stat.icon size={24} className={stat.color} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] mb-1">{stat.title}</p>
              <p className="text-[#2C3E2E] text-2xl font-black">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[28px] border-2 border-[#E8EDE8] p-8 shadow-sm flex flex-col items-center justify-center text-center h-64">
        <h3 className="text-[#2C3E2E] text-xl font-black mb-2">Welcome to the Admin Portal</h3>
        <p className="text-[#6B7C6E] text-sm font-bold max-w-md">
          Select a category from the sidebar to manage users, view detailed order analytics, moderate products, or check platform health.
        </p>
      </div>
    </div>
  );
}
