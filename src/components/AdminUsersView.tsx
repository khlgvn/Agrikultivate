import { useState, useEffect } from 'react';
import { Users, Search, Ban, CheckCircle } from 'lucide-react';
import { supabase } from '../utils/supabase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { getInitials } from './ui/utils';

export function AdminUsersView() {
  const [users, setUsers] = useState<any[]>([]);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error && data) {
      setUsers(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleBan = async (id: string, currentActive: boolean) => {
    setTogglingId(id);
    const { error } = await supabase
      .from('users')
      .update({ is_active: !currentActive })
      .eq('id', id);
    if (!error) {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, is_active: !currentActive } : u));
    }
    setTogglingId(null);
  };

  const filteredUsers = users.filter(u => 
    (u.name?.toLowerCase() || '').includes(search.toLowerCase()) || 
    (u.email?.toLowerCase() || '').includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9BAD9B]" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white border-2 border-[#E8EDE8] rounded-xl pl-10 pr-4 py-3 text-sm font-bold text-[#2C3E2E] outline-none focus:border-[#4A7C59] transition-all shadow-sm"
          />
        </div>
        <div className="text-sm font-bold text-[#6B7C6E] shrink-0">
          Showing {filteredUsers.length} users
        </div>
      </div>

      <div className="bg-white rounded-[28px] border-2 border-[#E8EDE8] shadow-sm overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FBF8] border-b-2 border-[#E8EDE8]">
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">User</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Role</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B]">Joined</th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-[#9BAD9B] font-bold animate-pulse">Loading users...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-[#9BAD9B] font-bold">No users found.</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-[#F0F7F0] last:border-0 hover:bg-[#FAFCFA] transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10 border border-[#E8EDE8]">
                          {user.profile_picture ? (
                            <AvatarImage src={user.profile_picture} className="object-cover" />
                          ) : null}
                          <AvatarFallback className="bg-[#F0F7F0] text-[#4A7C59] text-xs font-black">
                            {getInitials(user.name || user.email)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-[#2C3E2E] text-sm font-black">{user.name || 'Unnamed User'}</p>
                          <p className="text-[#6B7C6E] text-[10px] font-bold">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-md ${
                        user.role === 'ADMIN' ? 'bg-purple-50 text-purple-600' :
                        user.role === 'SELLER' ? 'bg-amber-50 text-amber-600' :
                        'bg-[#F0F7F0] text-[#4A7C59]'
                      }`}>
                        {user.role || 'BUYER'}
                      </span>
                    </td>
                    <td className="p-4 text-[#6B7C6E] text-xs font-bold">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => toggleBan(user.id, user.is_active ?? true)}
                        disabled={togglingId === user.id}
                        className={`px-3 py-1.5 rounded-lg text-xs font-black transition-colors disabled:opacity-50 ${
                          user.is_active !== false
                            ? 'bg-red-50 text-red-600 hover:bg-red-100'
                            : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                        }`}
                      >
                        {togglingId === user.id ? '...' : (user.is_active !== false ? 'Ban' : 'Unban')}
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
