import React, { useState } from 'react';
import { supabase } from '../utils/supabaseClient';
import { useAccount } from 'wagmi';
import { 
  Send, MessageSquare, CheckCircle2, Loader2, 
  Github, Linkedin 
} from 'lucide-react';

export default function Footer() {
  const { address, isConnected } = useAccount();
  const [feedback, setFeedback] = useState('');
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedback.trim() || !isConnected) return;
    
    setSending(true);
    try {
      const { error } = await supabase.from('feedback').insert([
        { 
          user_wallet: address.toLowerCase(), 
          message: feedback.trim() 
        }
      ]);

      if (error) throw error;

      setSuccess(true);
      setFeedback('');
      setTimeout(() => setSuccess(false), 3000);
      
    } catch (err) { 
      console.error("Feedback Error:", err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="mt-auto border-t border-white/10 bg-black p-10 font-sans antialiased relative z-20">
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
        
        {/* Left Side: Brand Info */}
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-black uppercase tracking-tighter text-white">
              mint<span className="text-[#00FF41]">_</span>Skill
            </h3>
            <p className="text-[10px] text-zinc-500 max-w-xs leading-relaxed uppercase tracking-widest font-bold mt-4">
              Decentralized asset protocol. Secure and monetize your digital skills on-chain with zero friction.
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* GITHUB LINK */}
            <a 
              href="https://github.com/teerthendra" 
              target="_blank" 
              rel="noreferrer" 
              className="w-10 h-10 bg-white/5 flex items-center justify-center hover:bg-white hover:text-black transition-all border border-white/10 rounded-sm group"
            >
              <Github size={18} />
            </a>

            {/* LINKEDIN LINK */}
            <a 
              href="https://www.linkedin.com/in/teerthendra-singh-a940ba252" 
              target="_blank" 
              rel="noreferrer" 
              className="w-10 h-10 bg-white/5 flex items-center justify-center hover:bg-white hover:text-black transition-all border border-white/10 rounded-sm group"
            >
              <Linkedin size={18} />
            </a>
          </div>
        </div>

        {/* Right Side: Feedback Form */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white font-bold text-[10px] uppercase tracking-widest">
              <MessageSquare size={14} className="text-[#00FF41]" /> Feedback
            </div>
            {success && (
              <div className="flex items-center gap-1 text-[#00FF41] text-[9px] font-black uppercase tracking-widest animate-pulse">
                <CheckCircle2 size={12}/> Sent Successfully
              </div>
            )}
          </div>
          
          <form onSubmit={handleSubmit} className="relative">
            <input 
              type="text" 
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={isConnected ? "Bug report or feature request..." : "Connect wallet to send feedback"} 
              disabled={!isConnected || sending}
              className="w-full bg-zinc-900 border border-white/10 p-4 pr-16 rounded-sm outline-none focus:border-[#00FF41]/50 transition-all text-sm font-medium text-white placeholder:text-zinc-600 uppercase tracking-tight"
            />
            <button 
              type="submit"
              disabled={sending || !isConnected || !feedback.trim()}
              className="absolute right-1.5 top-1.5 bottom-1.5 bg-white text-black px-4 hover:bg-[#00FF41] transition-all disabled:opacity-10 rounded-sm flex items-center justify-center min-w-[45px]"
            >
              {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-[1400px] mx-auto mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-[9px] text-zinc-700 font-bold uppercase tracking-[0.4em]">
          © 2026 MintSkill • BUILT BY @teerthendra
        </div>
        <div className="flex gap-8 text-[9px] text-zinc-600 font-black uppercase tracking-widest">
          <span className="hover:text-white cursor-pointer transition-colors">Internal Privacy</span>
          <span className="hover:text-white cursor-pointer transition-colors">Protocol Terms</span>
        </div>
      </div>
    </footer>
  );
}