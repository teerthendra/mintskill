import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingCart, Trash2, Package, Search, 
  Share2, Check, X, ShieldCheck, Clock, User, ChevronRight, ExternalLink
} from 'lucide-react';

export default function Marketplace({ courses, address, handleBuy, handleDelete, loading }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const itemId = params.get('item');
    if (itemId && courses.length > 0) {
      const item = courses.find(c => c.id.toString() === itemId.toString());
      if (item) setSelectedItem(item);
    }
  }, [courses]);

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleShare = (e, id) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}?item=${id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openExplorer = (sellerAddress) => {
    if (!sellerAddress) return alert("Seller address not found!");
    window.open(`https://sepolia.etherscan.io/address/${sellerAddress}`, '_blank');
  };

  return (
    <div className="space-y-8 font-sans relative">
      
      {/* Search Bar */}
      <div className="relative max-w-xl mx-auto mb-12">
        <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
          <Search className="text-zinc-500" size={18} />
        </div>
        <input 
          type="text"
          placeholder="SEARCH ASSETS..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#0A0A0A] border border-white/10 py-5 pl-14 pr-6 text-xs font-bold tracking-[0.2em] text-white focus:outline-none focus:border-[#00FF41] transition-all rounded-sm uppercase"
        />
      </div>

      {/* Market Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-2">
        <AnimatePresence mode="popLayout">
          {filteredCourses.map((c) => {
            const isOwner = address?.toLowerCase() === c.seller_address?.toLowerCase();
            const totalWithTax = (c.price_eth * 1.18).toFixed(4);

            return (
              <motion.div
                key={c.id}
                layoutId={`card-${c.id}`}
                onClick={() => setSelectedItem(c)}
                className="relative bg-[#0A0A0A] border border-white/10 p-7 flex flex-col justify-between h-full hover:border-white/40 cursor-pointer transition-all group rounded-sm"
              >
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 ${isOwner ? 'bg-blue-500' : 'bg-[#00FF41]'} animate-pulse`} />
                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                      {isOwner ? "Your Asset" : "Active"}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={(e) => handleShare(e, c.id)} className="text-zinc-500 hover:text-[#00FF41]">
                      {copiedId === c.id ? <Check size={14} /> : <Share2 size={14} />}
                    </button>
                    {isOwner && (
                      <Trash2 size={14} className="text-zinc-500 hover:text-red-500" onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(c.id);
                      }} />
                    )}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white uppercase mb-10 group-hover:text-[#00FF41] transition-colors line-clamp-2">
                  {c.title}
                </h3>

                <div className="pt-6 border-t border-white/5 flex justify-between items-end">
                  <div>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1">Price</p>
                    <span className="text-2xl font-bold text-white tracking-tighter">{totalWithTax} <span className="text-[#00FF41] text-xs">ETH</span></span>
                  </div>
                  <ChevronRight className="text-zinc-700 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* FULL SIZE MODAL */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md" 
            />
            
            <motion.div 
              layoutId={`card-${selectedItem.id}`}
              className="relative w-full max-w-4xl bg-[#0D0D0D] border border-white/10 overflow-hidden rounded-sm flex flex-col md:flex-row shadow-2xl"
            >
              {/* Left Branding Panel */}
              <div className="w-full md:w-2/5 bg-zinc-900/50 p-12 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/5">
                <div className="w-32 h-32 bg-[#00FF41]/5 rounded-full flex items-center justify-center mb-6 border border-[#00FF41]/20">
                   <Package size={50} className="text-[#00FF41]" />
                </div>
                <div className="text-center space-y-2">
                  <span className="block text-[9px] font-black text-[#00FF41] border border-[#00FF41]/30 px-4 py-1.5 rounded-full uppercase tracking-widest">Sepolia Certified</span>
                </div>
              </div>

              {/* Right Content Panel */}
              <div className="flex-1 p-8 md:p-12 relative">
                <button onClick={() => setSelectedItem(null)} className="absolute top-6 right-6 text-zinc-500 hover:text-white"><X size={24} /></button>

                <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-4 leading-none">{selectedItem.title}</h2>
                
                <div className="flex flex-wrap gap-4 mb-10 text-zinc-500 text-[10px] font-mono uppercase tracking-widest">
                   <span className="flex items-center gap-1.5 border border-white/5 px-2 py-1 rounded-sm"><User size={12}/> {selectedItem.seller_address.slice(0,6)}...{selectedItem.seller_address.slice(-4)}</span>
                   <span className="flex items-center gap-1.5 border border-white/5 px-2 py-1 rounded-sm"><Clock size={12}/> {new Date(selectedItem.created_at).toLocaleDateString()}</span>
                </div>

                <div className="bg-white/[0.02] border border-white/5 p-6 mb-8">
                    <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest mb-1">Price</p>
                    <p className="text-5xl font-bold text-white tracking-tighter">{(selectedItem.price_eth * 1.18).toFixed(4)} <span className="text-[#00FF41] text-xl">ETH</span></p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-10">
                   <button onClick={() => openExplorer(selectedItem.seller_address)} className="border border-white/10 bg-white/[0.02] p-4 text-left hover:border-[#00FF41]/50 transition-all group">
                      <ExternalLink className="text-[#00FF41] mb-2 group-hover:scale-110" size={20} />
                      <p className="text-[10px] text-white font-black uppercase tracking-widest mb-1">Verify Wallet</p>
                      <p className="text-[8px] text-zinc-600 uppercase font-bold">Sepolia History</p>
                   </button>
                   <div className="border border-white/10 bg-white/[0.02] p-4">
                      <ShieldCheck className="text-[#00FF41] mb-2" size={20} />
                      <p className="text-[10px] text-white font-black uppercase tracking-widest mb-1">Contract</p>
                      <p className="text-[8px] text-zinc-600 uppercase font-bold">Secure Escrow</p>
                   </div>
                </div>

                <div className="flex gap-4">
                  {/* FIX: Conditional Button Logic */}
                  {address?.toLowerCase() === selectedItem.seller_address?.toLowerCase() ? (
                    <button 
                      onClick={() => {
                        handleDelete(selectedItem.id);
                        setSelectedItem(null);
                      }}
                      className="flex-1 bg-red-600/10 border border-red-600/20 text-red-500 py-5 font-black uppercase tracking-widest text-xs hover:bg-red-600 hover:text-white transition-all rounded-sm"
                    >
                      Delete My Asset
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleBuy(selectedItem)}
                      className="flex-1 bg-white text-black py-5 font-black uppercase tracking-widest text-xs hover:bg-[#00FF41] transition-all rounded-sm"
                    >
                      Confirm & Buy Asset
                    </button>
                  )}
                  
                  <button onClick={(e) => handleShare(e, selectedItem.id)} className="p-5 border border-white/10 text-white hover:bg-white/5 rounded-sm">
                    {copiedId === selectedItem.id ? <Check className="text-[#00FF41]" size={20} /> : <Share2 size={20} />}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}