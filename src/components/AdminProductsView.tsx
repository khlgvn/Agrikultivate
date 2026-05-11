import { useState, useEffect } from 'react';
import { Package, Search, EyeOff, Eye } from 'lucide-react';
import { supabase } from '../utils/supabase';

export function AdminProductsView() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*, seller:users!products_seller_id_fkey(name)')
      .order('created_at', { ascending: false });
      
    if (!error && data) {
      setProducts(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const toggleProductActive = async (id: string, currentStatus: boolean) => {
    const { error } = await supabase.from('products').update({ is_active: !currentStatus }).eq('id', id);
    if (!error) {
      setProducts(products.map(p => p.id === id ? { ...p, is_active: !currentStatus } : p));
    }
  };

  const filteredProducts = products.filter(p => 
    (p.name?.toLowerCase() || '').includes(search.toLowerCase()) || 
    (p.seller?.name?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B]" />
          <input
            type="text"
            placeholder="Search products or sellers..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white border-2 border-[#E8EDE8] rounded-xl pl-10 pr-4 py-3 text-sm font-bold text-[#2C3E2E] outline-none focus:border-[#4A7C59] transition-all shadow-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-[28px] border-2 border-[#E8EDE8] shadow-sm overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FBF8] border-b-2 border-[#E8EDE8]">
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Product</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Seller</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Price / Unit</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Status</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#9BAD9B] font-bold animate-pulse">Loading products...</td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#9BAD9B] font-bold">No products found.</td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="border-b border-[#F0F7F0] last:border-0 hover:bg-[#FAFCFA] transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#F0F7F0] overflow-hidden shrink-0 flex items-center justify-center text-[#9BAD9B]">
                          {product.image ? <img src={product.image} className="w-full h-full object-cover" /> : <Package size={16} />}
                        </div>
                        <p className="text-[#2C3E2E] text-sm font-black truncate max-w-[150px]">{product.name}</p>
                      </div>
                    </td>
                    <td className="p-4 text-[#2C3E2E] text-sm font-bold">{product.seller?.name || 'Unknown'}</td>
                    <td className="p-4 text-[#2C3E2E] text-sm font-black">
                      ₱{product.price} <span className="text-[#6B7C6E] text-[10px] font-bold">/ {product.base_unit}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-[10px] font-black uppercase tracking-wider rounded-md ${
                        product.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                      }`}>
                        {product.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => toggleProductActive(product.id, product.is_active)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors inline-flex items-center gap-1 ${
                          product.is_active 
                            ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                            : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                        }`}
                      >
                        {product.is_active ? <><EyeOff size={12} /> Hide</> : <><Eye size={12} /> Restore</>}
                      </button>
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
