import { useState, useEffect } from 'react';
import { ShoppingBag, TrendingUp, DollarSign } from 'lucide-react';
import { supabase } from '../utils/supabase';

export function AdminOrdersView() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, buyer:users!orders_buyer_id_fkey(name), seller:users!orders_seller_id_fkey(name)')
      .order('created_at', { ascending: false });
      
    if (!error && data) {
      setOrders(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const totalGMV = orders.reduce((sum, o) => o.status === 'COMPLETED' ? sum + (o.total_amount || 0) : sum, 0);
  const pendingGMV = orders.reduce((sum, o) => ['PENDING', 'PAID', 'TO_SHIP'].includes(o.status) ? sum + (o.total_amount || 0) : sum, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] mb-2">Completed GMV</p>
          <div className="flex items-center gap-2">
            <TrendingUp size={20} className="text-emerald-500" />
            <p className="text-2xl font-black text-[#2C3E2E]">₱{totalGMV.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] mb-2">Pending Pipeline</p>
          <div className="flex items-center gap-2">
            <DollarSign size={20} className="text-amber-500" />
            <p className="text-2xl font-black text-[#2C3E2E]">₱{pendingGMV.toLocaleString()}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] mb-2">Total Orders</p>
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-blue-500" />
            <p className="text-2xl font-black text-[#2C3E2E]">{orders.length}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[28px] border-2 border-[#E8EDE8] shadow-sm overflow-hidden">
        <div className="p-6 border-b-2 border-[#E8EDE8] bg-[#F8FBF8]">
          <h2 className="text-[#2C3E2E] text-base font-black">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white border-b-2 border-[#E8EDE8]">
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Order ID</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Buyer</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Seller</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Status</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#9BAD9B] font-bold animate-pulse">Loading orders...</td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#9BAD9B] font-bold">No orders found.</td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="border-b border-[#F0F7F0] last:border-0 hover:bg-[#FAFCFA] transition-colors">
                    <td className="p-4">
                      <p className="text-[#2C3E2E] text-xs font-black font-mono">#{order.id.slice(0, 8)}</p>
                      <p className="text-[#9BAD9B] text-[10px] font-bold">{new Date(order.created_at).toLocaleDateString()}</p>
                    </td>
                    <td className="p-4 text-[#2C3E2E] text-sm font-bold">{order.buyer?.name || 'Unknown'}</td>
                    <td className="p-4 text-[#2C3E2E] text-sm font-bold">{order.seller?.name || 'Unknown'}</td>
                    <td className="p-4">
                      <span className="px-2 py-1 bg-[#F0F7F0] text-[#4A7C59] text-[10px] font-black uppercase tracking-wider rounded-md">
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-right text-[#2C3E2E] text-sm font-black">
                      ₱{(order.total_amount || 0).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
