import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { 
  CloudUpload, Trash2, ExternalLink, 
  Loader2, AlertCircle, Package, ArrowUpRight 
} from 'lucide-react';

export default function MyUploads({ address, isConnected, setTab }) {
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchMyUploads = async () => {
    if (!isConnected || !address) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .ilike('seller_address', address)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMyCourses(data || []);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMyUploads(); }, [address, isConnected]);

  const handleDelete = async (courseId, filePath) => {
    if (!window.confirm("Delete this listing permanently?")) return;
    setDeletingId(courseId);
    try {
      if (filePath) {
        await supabase.storage.from('courses').remove([filePath]);
      }
      const { error: dbError } = await supabase.from('courses').delete().eq('id', courseId);
      if (dbError) throw dbError;
      setMyCourses(prev => prev.filter(c => c.id !== courseId));
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return (
    <div className="py-20 text-center font-sans">
      <Loader2 className="animate-spin mx-auto text-white mb-4" size={32} />
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500">Checking your items...</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto p-2 font-sans antialiased">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-white/5 pb-10">
        <div>
          <h2 className="text-4xl font-black uppercase tracking-tighter text-white flex items-center gap-3">
            My Listings
          </h2>
          <p className="text-[10px] text-zinc-500 font-bold mt-2 uppercase tracking-widest">
            Wallet: {address?.slice(0, 8)}...
          </p>
        </div>
        <div className="bg-white px-4 py-1 rounded-sm">
            <span className="text-[10px] font-black text-black uppercase">
              Total Items: {myCourses.length}
            </span>
        </div>
      </div>

      {myCourses.length === 0 ? (
        <div className="bg-[#0A0A0A] border-2 border-dashed border-white/5 py-32 text-center rounded-sm">
          <CloudUpload size={48} className="mx-auto text-zinc-800 mb-6" />
          <h3 className="text-zinc-500 font-bold uppercase text-xs tracking-[0.2em] mb-8">You haven't uploaded anything yet</h3>
          <button 
            onClick={() => setTab('upload')}
            className="px-8 py-3 bg-white text-black font-black text-[10px] uppercase hover:bg-[#00FF41] transition-all rounded-sm"
          >
            Create New Listing
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {myCourses.map((course) => (
            <div 
              key={course.id} 
              className="group bg-[#0A0A0A] border border-white/10 p-6 flex flex-col md:flex-row justify-between items-center hover:border-white/40 transition-all rounded-sm"
            >
              <div className="flex items-center gap-6 w-full md:w-auto mb-6 md:mb-0">
                <div className="w-14 h-14 bg-white/5 border border-white/10 flex items-center justify-center text-white group-hover:text-[#00FF41] transition-colors">
                  <Package size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white uppercase tracking-tight group-hover:text-[#00FF41] transition-colors">
                    {course.title}
                  </h3>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs font-bold text-[#00FF41]">{course.price_eth} ETH</span>
                    {/* <span className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">
                        ID: {course.id.slice(0,12)}
                    </span> */}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <button 
                  onClick={() => setTab('market')} 
                  className="flex-1 md:flex-none py-2.5 px-6 bg-zinc-900 text-white hover:bg-white hover:text-black text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 border border-white/5 rounded-sm"
                >
                  <ExternalLink size={14} /> View in Market
                </button>
                
                <button 
                  disabled={deletingId === course.id}
                  onClick={() => handleDelete(course.id, course.file_path)}
                  className="flex-1 md:flex-none py-2.5 px-6 border border-red-900/30 text-red-500 hover:bg-red-500 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 rounded-sm"
                >
                  {deletingId === course.id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  {deletingId === course.id ? "Wait..." : "Delete"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Simple Warning Note */}
      <div className="mt-12 p-5 border border-white/5 flex items-start gap-4 opacity-50">
        <AlertCircle className="text-white shrink-0" size={16} />
        <p className="text-[10px] text-zinc-400 uppercase font-bold leading-relaxed tracking-tight">
            Permanent Action: Removing an item from here will stop new sales in the market. 
            Existing owners will still keep their access.
        </p>
      </div>
    </div>
  );
}