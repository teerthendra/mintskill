import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { TrendingUp, MessageSquare, DollarSign, ShieldCheck, Loader2, ExternalLink, Hash } from 'lucide-react';

export default function AdminPanel() {
  const [data, setData] = useState({ stats: {}, messages: [], sales: [] });
  const [loading, setLoading] = useState(true);

  const loadAdminDashboard = async () => {
    setLoading(true);
    try {
      const { data: msgs } = await supabase.from('feedback').select('*').order('created_at', { ascending: false });
      const { data: sales, error: salesErr } = await supabase
        .from('activity')
        .select('*, courses(title)')
        .eq('type', 'buy')
        .order('created_at', { ascending: false });

      if (salesErr) throw salesErr;

      let totalVolume = 0;
      let adminProfit = 0;

      sales?.forEach(item => {
        totalVolume += Number(item.amount_eth || 0);
        adminProfit += Number(item.admin_fee || 0);
      });

      const sellerPayout = totalVolume - adminProfit;

      setData({
        messages: msgs || [],
        sales: sales || [],
        stats: {
          total: totalVolume.toFixed(5),
          commission: adminProfit.toFixed(5),
          payout: sellerPayout.toFixed(5),
          count: sales?.length || 0
        }
      });
    } catch (err) {
      console.error("Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAdminDashboard(); }, []);

  if (loading) return (
    <div className="py-20 text-center font-sans">
      <Loader2 className="animate-spin mx-auto text-white mb-4" size={32} />
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500">Loading Data...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans antialiased">
      
      {/* 4-Column Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatItem title="Total Sales" value={`${data.stats.total} ETH`} icon={<TrendingUp size={18}/>} sub={`${data.stats.count} Orders`} />
        <StatItem title="Admin Fees" value={`${data.stats.commission} ETH`} icon={<DollarSign size={18}/>} sub="18% Fee Sync" highlight />
        <StatItem title="Seller Payouts" value={`${data.stats.payout} ETH`} icon={<ExternalLink size={18}/>} sub="Net Distributed" />
        <StatItem title="Feedback" value={data.messages.length} icon={<MessageSquare size={18}/>} sub="User Messages" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Messages Section */}
        <div className="border border-white/10 bg-[#0A0A0A] rounded-sm">
          <div className="bg-white px-5 py-3">
            <h3 className="text-[11px] font-black uppercase tracking-widest text-black flex items-center gap-2">
              <MessageSquare size={14} /> Messages
            </h3>
          </div>
          <div className="p-6 space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar">
            {data.messages.length === 0 ? (
              <p className="text-center py-10 text-[10px] font-bold text-zinc-700 uppercase">Inbox Empty</p>
            ) : (
              data.messages.map((m) => (
                <div key={m.id} className="p-5 border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-bold text-[#00FF41] tracking-tight truncate max-w-[150px]">{m.user_wallet}</span>
                    <span className="text-[9px] text-zinc-600 font-bold uppercase">{new Date(m.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed font-medium">{m.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sales History Section */}
        <div className="border border-white/10 bg-[#0A0A0A] rounded-sm">
          <div className="bg-white px-5 py-3">
            <h3 className="text-[11px] font-black uppercase tracking-widest text-black flex items-center gap-2">
              <ShieldCheck size={14} /> Sales Ledger
            </h3>
          </div>
          <div className="p-6 space-y-3 max-h-[500px] overflow-y-auto custom-scrollbar">
            {data.sales.length === 0 ? (
               <p className="text-center py-10 text-[10px] font-bold text-zinc-700 uppercase">No Records</p>
            ) : (
              data.sales.map((s) => (
                <div key={s.id} className="flex justify-between items-center p-4 border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all">
                  <div className="max-w-[60%]">
                    <p className="text-sm font-bold text-white truncate">{s.courses?.title || 'Deleted Item'}</p>
                    <div className="flex items-center gap-1 mt-1 opacity-30">
                      <Hash size={10} />
                      <p className="text-[10px] truncate">{s.tx_hash}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#00FF41]">+{Number(s.amount_eth).toFixed(5)}</p>
                    <p className="text-[9px] text-zinc-600 font-bold uppercase">Fee: {Number(s.admin_fee).toFixed(6)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function StatItem({ title, value, icon, sub, highlight }) {
  return (
    <div className={`p-7 border rounded-sm transition-all ${highlight ? 'border-[#00FF41] bg-[#00FF41]/5' : 'border-white/10 bg-[#0A0A0A] hover:border-white/20'}`}>
      <div className={`${highlight ? 'text-[#00FF41]' : 'text-zinc-500'} mb-5`}>{icon}</div>
      <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">{title}</p>
      <h4 className="text-2xl font-bold text-white tracking-tight mb-1">{value}</h4>
      <p className="text-[10px] font-medium text-zinc-600 uppercase tracking-wide">{sub}</p>
    </div>
  );
}