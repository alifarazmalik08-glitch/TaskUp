import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, User, Mail, AlertCircle } from 'lucide-react';

export default function WhatsAppButton() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleSend = () => {
    setError('');
    if (!name.trim() || !email.trim() || !msg.trim()) {
      setError('All fields are required');
      return;
    }
    const text = `*TaskUp Support*%0A%0A*Name:* ${name}%0A*Email:* ${email}%0A%0A*Message:*%0A${msg}`;
    window.open(`https://wa.me/923107306812?text=${text}`, '_blank');
    setOpen(false);
    setName('');
    setEmail('');
    setMsg('');
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-[90] w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transition-shadow"
      >
        <MessageCircle className="w-7 h-7 text-white" />
      </motion.button>

      {/* Popup Form */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4"
            onClick={() => setOpen(false)}
          >
            <div className="absolute inset-0 bg-black/50" />
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-sm bg-[#0D1F26] border border-[#C8F5FF]/10 rounded-[24px] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#25D366] rounded-xl flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">Support</h3>
                    <p className="text-xs text-white/50">We reply within minutes</p>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} className="p-2 rounded-xl hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B4E]/10 border border-[#FF6B4E]/20 text-[#FF6B4E] text-sm mb-4">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                </div>
              )}

              <div className="space-y-3">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" required
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#25D366]/50 text-sm" />
                </div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Email" required
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#25D366]/50 text-sm" />
                </div>
                <textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Describe your issue..." required
                  className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#25D366]/50 text-sm min-h-[100px] resize-none" />
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleSend}
                  className="w-full py-3.5 bg-[#25D366] text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#128C7E] transition-colors">
                  <Send className="w-4 h-4" /> Send on WhatsApp
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
