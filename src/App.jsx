import { useState, useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { parseEther } from 'viem';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, BookOpen, Activity, Upload, Shield, Loader2, Package } from 'lucide-react';
import { supabase } from './utils/supabaseClient';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './utils/constants';

// Components
import Marketplace from './components/Marketplace';
import ActivityTab from './components/ActivityTab';
import AdminPanel from './components/AdminPanel';
import Library from './components/Library'; 
import MyItems from './components/MyItems'; 
import Footer from './components/Footer';
import logo from './assets/favicon.png';

export default function App() {
  const { address, isConnected } = useAccount();
  const [tab, setTab] = useState('market');
  const [courses, setCourses] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- 1. WORKING LOGIC (KEEPING AS IS) ---
  const { data: adminWallet } = useReadContract({
    address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'admin',
  });
  const isAdmin = address?.toLowerCase() === adminWallet?.toLowerCase();

  const { writeContract, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const fetchData = async () => {
    try {
      const { data: cData } = await supabase.from('courses').select('*').order('created_at', { ascending: false });
      setCourses(cData || []);
      if (isConnected && address) {
        const addr = address.toLowerCase();
        const { data: aData } = await supabase.from('activity').select('*, courses(*)').ilike('user_wallet', addr).order('created_at', { ascending: false });
        setActivities(aData || []);
      }
    } catch (err) { console.error("Fetch Error:", err); }
  };

  useEffect(() => { fetchData(); }, [address, isConnected, isSuccess]);

  // DB Sync Logic for Purchases (Working preserved)
  useEffect(() => {
    if (isSuccess && hash && address) {
      const savePurchaseToDB = async () => {
        try {
          const courseId = localStorage.getItem('lastId');
          const priceStr = localStorage.getItem('lastPrice');
          const userAddr = address.toLowerCase();
          if (!courseId) return;

          await supabase.from('purchases').insert([
            { buyer_address: userAddr, course_id: courseId, tx_hash: hash }
          ]);

          const price = Number(priceStr || 0);
          const fee = Number((price * 0.18 / 1.18).toFixed(10));
          await supabase.from('activity').insert([{
            user_wallet: userAddr, type: 'buy', course_id: courseId, tx_hash: hash,
            amount_eth: price, admin_fee: fee, seller_amount: (price - fee)
          }]);

          localStorage.removeItem('lastId');
          localStorage.removeItem('lastPrice');
          await fetchData();
          setTab('dashboard');
        } catch (err) { console.error("Sync Error:", err.message); }
      };
      savePurchaseToDB();
    }
  }, [isSuccess, hash, address]);

  const handleBuy = (course) => {
    const total = (course.price_eth * 1.18).toFixed(18);
    localStorage.setItem('lastId', course.id);
    localStorage.setItem('lastPrice', total);
    writeContract({ 
      address: CONTRACT_ADDRESS, abi: CONTRACT_ABI, functionName: 'purchaseCourse', 
      args: [course.seller_address], value: parseEther(total) 
    });
  };

  // --- 2. UI/UX (NEW GLASS & DOCK DESIGN) ---
  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans antialiased selection:bg-[#00FF41] selection:text-black">
      
      {/* TOP BAR: Glassmorphism */}
      <header className="fixed top-0 left-0 w-full z-40 px-6 py-4 flex justify-between items-center border-b border-white/5 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-3 cursor-pointer group pointer-events-auto" onClick={() => setTab('market')}>
          <div className="w-8 h-8 bg-white/5 flex items-center justify-center rounded-lg border border-white/10 ">
            <img src={logo} alt="L" className="w-5 h-5 transition-all group-hover:scale-110" />
          </div>
          <span className="text-xs font-black tracking-[0.4em] uppercase opacity-80 ">MintSkill</span>
        </div>
        <div className="scale-90 md:scale-100 origin-right pointer-events-auto">
          <ConnectButton accountStatus="avatar" showBalance={false} />
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="pt-32 pb-48 px-4 md:px-12 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            {tab === 'market' && <Marketplace courses={courses} address={address} handleBuy={handleBuy} />}
            {tab === 'dashboard' && <Library address={address} isConnected={isConnected} />}
            {tab === 'my-uploads' && <MyItems address={address} isConnected={isConnected} setTab={setTab} />}
            {tab === 'activity' && <ActivityTab activities={activities} address={address} courses={courses} />}
            {tab === 'admin' && isAdmin && <AdminPanel />}
            {tab === 'upload' && <UploadForm address={address} setTab={setTab} setLoading={setLoading} loading={loading} fetchData={fetchData} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* FLOATING DOCK */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50">
        <nav className="flex items-center gap-1 bg-zinc-900/60 backdrop-blur-2xl border border-white/10 p-2 rounded-2xl shadow-2xl">
          <DockItem active={tab === 'market'} onClick={() => setTab('market')} icon={<LayoutGrid size={20}/>} label="Market" />
          {isConnected && (
            <>
              <div className="w-[1px] h-6 bg-white/10 mx-1" />
              <DockItem active={tab === 'dashboard'} onClick={() => setTab('dashboard')} icon={<BookOpen size={20}/>} label="Library" />
              <DockItem active={tab === 'my-uploads'} onClick={() => setTab('my-uploads')} icon={<Package size={20}/>} label=" listed" />
              <DockItem active={tab === 'activity'} onClick={() => setTab('activity')} icon={<Activity size={20}/>} label="History" />
              <DockItem active={tab === 'upload'} onClick={() => setTab('upload')} icon={<Upload size={20}/>} label="Upload" />
            </>
          )}
          {isAdmin && (
            <>
              <div className="w-[1px] h-6 bg-white/10 mx-1" />
              <DockItem active={tab === 'admin'} onClick={() => setTab('admin')} icon={<Shield size={20}/>} label="Admin" special />
            </>
          )}
        </nav>
      </div>

      {/* TRANSACTION OVERLAY (Original Working) */}
      <AnimatePresence>
        {isConfirming && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-[100] flex flex-col items-center justify-center text-center">
              <Loader2 className="w-16 h-16 text-[#00FF41] animate-spin mb-8" />
              <h2 className="font-black text-3xl text-white uppercase tracking-tighter italic">Securing Asset</h2>
              <p className="text-zinc-500 mt-4 font-mono text-[10px] uppercase tracking-[0.3em]">Mining Transaction & Syncing Library...</p>
           </motion.div>
        )}
      </AnimatePresence>
      <Footer />
    </div>
  );
}

function DockItem({ active, onClick, icon, label, special }) {
  return (
    <button onClick={onClick} className={`relative flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-xl transition-all group ${active ? (special ? 'bg-red-500 text-white' : 'bg-white text-black scale-110') : 'text-zinc-500 hover:bg-white/10 hover:text-white'}`}>
      {icon}
      <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black text-[9px] font-black px-2 py-1 rounded-sm uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl border border-black/10">{label}</span>
      {active && <motion.div layoutId="dock-dot" className="absolute -bottom-1.5 w-1 h-1 bg-[#00FF41] rounded-full" />}
    </button>
  );
}

function UploadForm({ address, setTab, setLoading, loading, fetchData }) {
  const [fileName, setFileName] = useState("");
  return (
    <motion.form initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      onSubmit={async (e) => {
          e.preventDefault(); setLoading(true);
          const fd = new FormData(e.target);
          const file = fd.get('file');
          const uniqueName = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;
          const { data, error } = await supabase.storage.from('courses').upload(uniqueName, file);
          if (data) {
              await supabase.from('courses').insert([{ 
                title: fd.get('title'), price_eth: parseFloat(fd.get('price')), 
                seller_address: address.toLowerCase(), file_path: data.path 
              }]);
              await fetchData();
              setTab('market');
          } else if (error) alert(error.message);
          setLoading(false);
      }}
      className="max-w-xl mx-auto border border-white/10 p-10 bg-[#0A0A0A] rounded-sm shadow-2xl"
    >
      <div className="mb-10 text-center"><h2 className="text-2xl font-black uppercase tracking-tighter italic">Monetize you skill</h2><div className="w-12 h-1 bg-[#00FF41] mx-auto mt-2" /></div>
      <div className="space-y-8">
        <InputGroup label="Title" name="title" placeholder="Enter here..." />
        <InputGroup label="Valuation (ETH)" name="price" type="number" step="0.0001" placeholder="0.0001" />
        <div className="relative border border-dashed border-white/10 p-12 text-center rounded-sm hover:border-[#00FF41]/30 transition-all cursor-pointer bg-white/[0.02]">
          <input type="file" name="file" required onChange={(e) => setFileName(e.target.files[0]?.name)} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
          <Upload className="mx-auto text-zinc-700 mb-2 group-hover:text-white" size={20} />
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest truncate">{fileName || "Insert your File"}</p>
        </div>
      </div>
      <button disabled={loading} className="w-full mt-10 py-4 bg-white text-black font-black uppercase tracking-widest hover:bg-[#00FF41] transition-all disabled:opacity-50 rounded-sm text-xs">
        {loading ? <Loader2 className="animate-spin mx-auto"/> : "Upload "}
      </button>
    </motion.form>
  );
}

function InputGroup({ label, ...props }) {
  return (
    <div className="space-y-2 group">
      <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest group-focus-within:text-[#00FF41]">{label}</label>
      <input {...props} required className="w-full bg-zinc-900 border border-white/5 p-4 outline-none focus:border-white/20 text-white font-bold rounded-sm uppercase tracking-tighter transition-all" />
    </div>
  );
}