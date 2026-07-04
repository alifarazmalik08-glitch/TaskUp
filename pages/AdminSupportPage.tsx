import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  collection, onSnapshot, query, orderBy, doc, updateDoc, addDoc, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import AdminLayout from '../layouts/AdminLayout';
import { MessageSquare, Send, X, CheckCircle, Clock } from 'lucide-react';

interface Ticket {
  id: string;
  userId?: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  status: 'open' | 'replied';
  reply?: string;
  createdAt?: any;
}

export default function AdminSupportPage() {
  const [tickets, setTickets]     = useState<Ticket[]>([]);
  const [loading, setLoading]     = useState(true);
  const [selected, setSelected]   = useState<Ticket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending]     = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, 'support_tickets'), orderBy('createdAt', 'desc')),
      (snap) => {
        setTickets(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ticket)));
        setLoading(false);
      }
    );
    return unsub;
  }, []);

  const handleReply = async () => {
    if (!selected || !replyText.trim()) return;
    setSending(true);
    try {
      await updateDoc(doc(db, 'support_tickets', selected.id), {
        status: 'replied',
        reply:  replyText.trim(),
      });
      // Notify user
      if (selected.userId) {
        await addDoc(collection(db, 'users', selected.userId, 'notifications'), {
          title:   '📩 Support Reply',
          message: `Admin replied to your ticket "${selected.subject}": ${replyText.trim().slice(0, 80)}...`,
          type:    'info',
          read:    false,
          createdAt: serverTimestamp(),
        });
      }
      setSelected(null);
      setReplyText('');
    } catch { /* ignore */ }
    setSending(false);
  };

  const openTickets   = tickets.filter((t) => t.status === 'open').length;
  const repliedTickets = tickets.filter((t) => t.status === 'replied').length;

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Support Tickets</h1>
            <p className="text-white/50 text-sm mt-0.5">
              <span className="text-[#FF6B4E] font-semibold">{openTickets} open</span>
              <span className="mx-1.5 text-white/20">•</span>
              <span className="text-green-400 font-semibold">{repliedTickets} replied</span>
            </p>
          </div>
        </motion.div>

        {loading ? (
          <div className="space-y-2">{[1,2,3].map((i) => (
            <div key={i} className="h-20 bg-white/5 rounded-2xl animate-pulse" />
          ))}</div>
        ) : tickets.length === 0 ? (
          <div className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-10 text-center">
            <MessageSquare className="w-10 h-10 text-white/20 mx-auto mb-2" />
            <p className="text-white/50 text-sm">No support tickets yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tickets.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 hover:border-[#EC4899]/20 transition-all cursor-pointer"
                onClick={() => { setSelected(t); setReplyText(t.reply || ''); }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-white">{t.userName}</p>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        t.status === 'open' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'
                      }`}>{t.status}</span>
                    </div>
                    <p className="text-xs text-white/60 font-medium mb-1">{t.subject}</p>
                    <p className="text-xs text-white/40 line-clamp-2">{t.message}</p>
                    {t.reply && <p className="text-xs text-[#B9E85C] mt-1 truncate">Reply: {t.reply}</p>}
                  </div>
                  <div className="flex-shrink-0 text-xs text-white/30">
                    {t.createdAt?.toDate ? new Date(t.createdAt.toDate()).toLocaleDateString() : ''}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Reply Modal */}
        <AnimatePresence>
          {selected && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              onClick={() => setSelected(null)}>
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }} onClick={(e) => e.stopPropagation()}
                className="relative z-10 w-full max-w-lg bg-[#0D1F26] border border-[#C8F5FF]/10 rounded-[24px] p-6 max-h-[80vh] overflow-y-auto"
                style={{ scrollbarWidth: 'none' }}>

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">Ticket Details</h3>
                  <button onClick={() => setSelected(null)} className="p-2 rounded-xl hover:bg-white/10">
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>

                <div className="space-y-3 mb-5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/40 w-16">From:</span>
                    <span className="text-sm text-white font-medium">{selected.userName}</span>
                    <span className="text-xs text-white/40">{selected.userEmail}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-xs text-white/40 w-16 mt-0.5">Subject:</span>
                    <span className="text-sm text-white font-semibold">{selected.subject}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-xs text-white/40 w-16 mt-0.5">Message:</span>
                    <p className="text-sm text-white/70 flex-1">{selected.message}</p>
                  </div>
                </div>

                {selected.reply && (
                  <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 mb-4">
                    <p className="text-xs font-semibold text-green-400 mb-1 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Previous Reply
                    </p>
                    <p className="text-sm text-white/70">{selected.reply}</p>
                  </div>
                )}

                <div className="space-y-3">
                  <textarea value={replyText} onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your reply..."
                    className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/30 text-sm min-h-[100px] resize-none" />
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={handleReply} disabled={sending || !replyText.trim()}
                    className="w-full py-3 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                    {sending ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <><Send className="w-4 h-4" /> Send Reply & Notify User</>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AdminLayout>
  );
}
