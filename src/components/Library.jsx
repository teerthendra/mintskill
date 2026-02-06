import React, { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { BookOpen, Loader2, Lock, Download, RefreshCw } from 'lucide-react';

export default function Library({ address, isConnected }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);

  const syncAndFetch = async () => {
    if (!isConnected || !address) return;
    setLoading(true);
    try {
      const userAddr = address.toLowerCase().trim();
      
      const { data: pData } = await supabase
        .from('purchases')
        .select('*, courses(*)')
        .ilike('buyer_address', userAddr);

      const { data: aData } = await supabase
        .from('activity')
        .select('*, courses(*)')
        .ilike('user_wallet', userAddr)
        .eq('type', 'buy');

      const mergedMap = new Map();
      [...(pData || []), ...(aData || [])].forEach(item => {
        const cId = item.course_id || (item.courses && item.courses.id);
        if (cId && item.courses) {
          mergedMap.set(cId, item.courses);
        }
      });

      setItems(Array.from(mergedMap.values()));
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { syncAndFetch(); }, [address, isConnected]);

  const downloadFile = async (path, courseId, title) => {
    if (!path) return alert("File not found!");
    setDownloadingId(courseId);
    try {
      const { data, error } = await supabase.storage
        .from('courses')
        .download(path);

      if (error) throw error;

      const blobUrl = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = blobUrl;
      
      const extension = path.split('.').pop();
      link.download = `${title.replace(/\s+/g, '_')}.${extension}`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);

    } catch (err) {
      alert("Download failed: " + err.message);
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) return (
    <div className="py-20 text-center font-sans">
      <Loader2 className="animate-spin mx-auto text-white mb-4" size={32} />
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500">Opening Vault...</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-2 font-sans antialiased">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-white/5 pb-10">
        <div>
          <h2 className="text-4xl font-black uppercase tracking-tighter text-white">
            My Library
          </h2>
          <p className="text-[10px] text-zinc-500 font-bold mt-2 uppercase tracking-widest">
            Stored for: {address?.slice(0, 8)}...
          </p>
        </div>
        <button 
          onClick={syncAndFetch} 
          className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest"
        >
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-[#0A0A0A] border border-white/5 py-40 text-center rounded-sm">
          <Lock size={48} className="mx-auto text-zinc-900 mb-6" />
          <h3 className="text-zinc-700 font-bold uppercase text-xs tracking-[0.4em]">Vault is empty</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((course) => (
            <div key={course.id} className="group bg-[#0A0A0A] border border-white/10 p-8 rounded-sm hover:border-white/40 transition-all flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-8">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center text-white">
                    <BookOpen size={20} />
                  </div>
                  <span className="text-[9px] font-black bg-[#00FF41]/10 text-[#00FF41] px-3 py-1 uppercase tracking-widest border border-[#00FF41]/20">
                    Owned
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-10 leading-tight uppercase tracking-tight group-hover:text-[#00FF41] transition-colors">
                  {course.title}
                </h3>
              </div>

              <button 
                disabled={downloadingId === course.id}
                onClick={() => downloadFile(course.file_path, course.id, course.title)}
                className="w-full py-4 bg-white text-black font-black uppercase text-[11px] tracking-widest hover:bg-[#00FF41] transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50 rounded-sm"
              >
                {downloadingId === course.id ? (
                  <Loader2 className="animate-spin" size={14} />
                ) : (
                  <Download size={14} /> 
                )}
                {downloadingId === course.id ? "Saving..." : "Download File"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}