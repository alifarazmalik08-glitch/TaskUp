import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  ArrowLeft, MessageCircle, Send, User, Mail, FileText, CheckCircle, ExternalLink,
} from 'lucide-react';

const WHATSAPP_NUMBER = '923107306812';
const SUPPORT_EMAIL   = 'alifarazmalik08@gmail.com';

export default function SupportPage() {
  const { user } = useAuth();
  const [name,    setName]    = useState(user?.displayName || '');
  const [email,   setEmail]   = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent,    setSent]    = useState(false);
  const [sending, setSending] = useState(false);
  const [error,   setError]   = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      await addDoc(collection(db, 'support_tickets'), {
        userId:    user?.uid || null,
        userName:  name,
        userEmail: email,
        subject,
        message,
        status:    'open',
        reply:     null,
        createdAt: serverTimestamp(),
      });
      setSent(true);
    } catch {
      setError('Failed to submit ticket. Try again or contact us via WhatsApp.');
    }
    setSending(false);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-4 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-3xl font-bold text-white">Support Center</h1>
          <p className="text-white/50 mt-1">We're here to help — get a response within 24 hours</p>
        </motion.div>

        {/* WhatsApp */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[#25D366]/20 to-[#128C7E]/10 border border-[#25D366]/30 rounded-[24px] p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#25D366] rounded-2xl flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-bold text-white">WhatsApp Support</h2>
              <p className="text-sm text-white/50">Fastest response — usually within minutes</p>
            </div>
            <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20TaskUp%20Support%2C%20I%20need%20help%20with%20my%20account.`}
              target="_blank" rel="noopener noreferrer"
              className="px-5 py-2.5 bg-[#25D366] text-white font-semibold rounded-xl text-sm hover:bg-[#128C7E] transition-colors flex-shrink-0 flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5" /> Chat Now
            </motion.a>
          </div>
        </motion.div>

        {/* Email */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-5 flex items-center gap-4">
          <div className="w-12 h-12 bg-[#B9E85C]/20 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Mail className="w-6 h-6 text-[#B9E85C]" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-white">Email Support</h3>
            <p className="text-xs text-white/50 mt-0.5">{SUPPORT_EMAIL}</p>
          </div>
          <a href={`mailto:${SUPPORT_EMAIL}`}
            className="px-4 py-2 bg-[#B9E85C]/20 text-[#B9E85C] rounded-xl text-xs font-semibold hover:bg-[#B9E85C]/30 transition-colors flex-shrink-0">
            Email Us
          </a>
        </motion.div>

        {/* Ticket Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-6">
          <h2 className="text-lg font-bold text-white mb-4">Submit a Support Ticket</h2>

          {sent ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8">
              <div className="w-16 h-16 bg-[#B9E85C]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-[#B9E85C]" />
              </div>
              <h3 className="text-lg font-bold text-white">Ticket Submitted!</h3>
              <p className="text-sm text-white/50 mt-1">We'll get back to you within 24 hours.</p>
              <p className="text-xs text-white/30 mt-1">Check your notifications for admin reply.</p>
              <button onClick={() => { setSent(false); setSubject(''); setMessage(''); }}
                className="mt-4 px-5 py-2 bg-white/10 text-white rounded-xl text-sm hover:bg-white/20 transition-colors">
                Submit Another
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-[#FF6B4E]/10 border border-[#FF6B4E]/20 rounded-xl text-xs text-[#FF6B4E]">{error}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" required
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
                </div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Email" required
                    className="w-full pl-11 pr-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
                </div>
              </div>

              <div className="relative">
                <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
                <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" required
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
              </div>

              <textarea value={message} onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your issue in detail..." required
                className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/30 text-sm min-h-[130px] resize-none" />

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                disabled={sending}
                className="w-full py-3.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#B9E85C]/20 transition-all disabled:opacity-60">
                {sending ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-[#14313C] border-t-transparent rounded-full" />
                ) : (
                  <><Send className="w-4 h-4" /> Submit Ticket</>
                )}
              </motion.button>
            </form>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
