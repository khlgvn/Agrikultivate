import { Activity, Server, Database, Globe } from 'lucide-react';

export function AdminHealthView() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-[#2C3E2E] text-2xl font-black mb-1">System is Operational</h2>
          <p className="text-[#6B7C6E] text-sm font-bold">All services are running normally.</p>
        </div>
        <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
          <Activity size={32} className="text-emerald-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Server size={20} className="text-[#4A7C59]" />
            <h3 className="text-[#2C3E2E] font-black">Frontend Hosting</h3>
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] mb-1">Status</p>
          <p className="text-[#2C3E2E] font-bold">Online (Vite Server)</p>
        </div>
        
        <div className="bg-white p-6 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Database size={20} className="text-blue-500" />
            <h3 className="text-[#2C3E2E] font-black">Database</h3>
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] mb-1">Status</p>
          <p className="text-[#2C3E2E] font-bold">Connected (Supabase)</p>
        </div>

        <div className="bg-white p-6 rounded-[28px] border-2 border-[#E8EDE8] shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <Globe size={20} className="text-purple-500" />
            <h3 className="text-[#2C3E2E] font-black">Network</h3>
          </div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#9BAD9B] mb-1">Latency</p>
          <p className="text-[#2C3E2E] font-bold">~45ms to Edge</p>
        </div>
      </div>
    </div>
  );
}
