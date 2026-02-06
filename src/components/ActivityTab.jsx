import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Wallet, ArrowDownLeft, UploadCloud, FileText, Hash } from 'lucide-react';

export default function ActivityTab({ activities = [], address, courses = [] }) {
  const myAddr = address?.toLowerCase()?.trim();

  const processedData = activities.map(item => {
    const courseInfo = item.courses || courses.find(c => c.id === item.course_id);
    return { ...item, course_ref: courseInfo };
  });

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="max-w-6xl mx-auto space-y-8 font-mono"
    >
      {/* SIMPLE HEADER */}
      <div className="border-2 border-white/10 bg-[#0A0A0A] p-10">
        <div className="relative z-10">
          <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-4">
            Activity History
          </h2>
          <div className="mt-6 flex flex-col md:flex-row md:items-center gap-6">
            <div className="border-l-2 border-[#00FF41] pl-4">
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Your Wallet</p>
                <p className="text-sm font-bold text-white tracking-widest">{myAddr?.slice(0, 6)}...</p>
            </div>
            <div className="border-l-2 border-white/10 pl-4">
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Status</p>
                <p className="text-sm font-bold text-[#00FF41] tracking-widest">Connected</p>
            </div>
          </div>
        </div>
      </div>

      {/* ACTIVITY TABLE */}
      <div className="border-2 border-white/10 bg-black overflow-hidden shadow-[8px_8px_0px_#1a1a1a]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white text-black">
              <th className="p-6 text-[10px] font-black uppercase tracking-widest">Type</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest">Item Name</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest">Amount</th>
              <th className="p-6 text-[10px] font-black uppercase tracking-widest text-right">Verify</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {processedData.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-32 text-center">
                  <FileText className="text-zinc-800 mx-auto mb-4" size={48} />
                  <p className="text-xs font-black uppercase tracking-widest text-zinc-600">No transactions found</p>
                </td>
              </tr>
            ) : (
              processedData.map((a, i) => {
                const isBuy = a.type === 'buy';
                return (
                  <motion.tr 
                    key={a.id || i}
                    className="hover:bg-white/[0.03] transition-colors group"
                  >
                    <td className="p-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 ${isBuy ? 'bg-white' : 'bg-[#00FF41]'}`} />
                        <span className={`text-[11px] font-black uppercase tracking-widest ${isBuy ? 'text-white' : 'text-[#00FF41]'}`}>
                          {isBuy ? 'Bought' : 'Listed'}
                        </span>
                      </div>
                    </td>

                    <td className="p-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-white uppercase text-base tracking-tighter group-hover:text-[#00FF41] transition-colors">
                          {a.course_ref?.title || "Course Material"}
                        </span>
                        <span className="text-[9px] font-bold text-zinc-600 uppercase mt-1">TX: {a.tx_hash?.slice(0, 10)}...</span>
                      </div>
                    </td>

                    <td className="p-6">
                      <span className={`text-lg font-black tracking-tighter ${isBuy ? 'text-white' : 'text-[#00FF41]'}`}>
                        {isBuy ? '-' : '+'}{Number(a.amount_eth || 0).toFixed(6)} ETH
                      </span>
                    </td>

                    <td className="p-6 text-right">
                      <a 
                        href={`https://sepolia.etherscan.io/tx/${a.tx_hash}`} 
                        target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-white/10 hover:bg-white hover:text-black transition-all"
                      >
                        <span className="text-[10px] font-black uppercase">Explorer</span>
                        <ExternalLink size={12} />
                      </a>
                    </td>
                  </motion.tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}