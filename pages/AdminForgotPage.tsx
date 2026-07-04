import { useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase/config';
import { Mail, Shield, KeyRound, Eye, EyeOff, AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';

const ADMIN_SECRET = 'TASKUP@ADMIN2024';
const BLOCK_KEY = 'taskup_admin_block';

function setBlock() { localStorage.setItem(BLOCK_KEY, JSON.stringify({ until: Date.now() + 3_600_000 })); }

export default function AdminForgotPage() {
  const [step, setStep] = useState<'verify' | 'sent'>('verify');
  const [email, setEmail] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (secretCode !== ADMIN_SECRET) {
      setBlock();
      setError('Invalid secret code. You have been blocked for 1 hour. Go back and try again later.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setStep('sent');
    } catch (err: any) {
      const msg = err.message?.replace('Firebase: ', '') || 'Failed to send reset email';
      setError(msg);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0A1920] flex items-center justify-center px-4 py-12">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/3 w-80 h-80 bg-[#7C3AED]/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 left-1/3 w-80 h-80 bg-[#EC4899]/10 rounded-full blur-[120px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md">

        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-2xl font-bold text-white">Task<span className="text-[#EC4899]">Up</span></span>
            <p className="text-[10px] text-[#EC4899] font-semibold uppercase tracking-widest">Admin Recovery</p>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-[#EC4899]/20 rounded-[32px] p-8">
          {step === 'verify' ? (
            <>
              <h2 className="text-2xl font-bold text-white mb-1 text-center">Reset Admin Password</h2>
              <p className="text-white/40 text-center text-sm mb-6">Verify your identity with the secret code first</p>

              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="flex items-start gap-2 px-4 py-3 rounded-xl bg-[#FF6B4E]/10 border border-[#FF6B4E]/20 text-[#FF6B4E] text-sm mb-4">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
                </motion.div>
              )}

              <form onSubmit={handleVerify} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EC4899]/50" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="Admin email address"
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-[#EC4899]/20 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/60 transition-all" />
                </div>

                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EC4899]/50" />
                  <input type={showSecret ? 'text' : 'password'} required value={secretCode} onChange={(e) => setSecretCode(e.target.value)}
                    placeholder="Secret admin code"
                    className="w-full pl-12 pr-12 py-4 bg-white/5 border border-[#EC4899]/20 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/60 transition-all" />
                  <button type="button" onClick={() => setShowSecret(!showSecret)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                    {showSecret ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50">
                  {loading ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    'Send Reset Email'
                  )}
                </motion.button>
              </form>
            </>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
              <div className="w-16 h-16 bg-[#B9E85C]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-[#B9E85C]" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Reset Email Sent!</h3>
              <p className="text-sm text-white/50 mb-5">A password reset link has been sent to <span className="text-white font-medium">{email}</span></p>

              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 mb-5 text-left">
                <p className="text-xs text-yellow-400 font-semibold mb-2">⚠️ Important — Check Spam Folder</p>
                <p className="text-xs text-white/60 mb-3">Firebase emails often land in spam. Click the button below to go directly to your Gmail spam folder:</p>
                <a href="https://mail.google.com/mail/u/0/#spam" target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-yellow-500/20 text-yellow-400 rounded-xl text-xs font-semibold hover:bg-yellow-500/30 transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" /> Open Gmail Spam Folder
                </a>
              </div>

              <Link to="/admin/login"
                className="block w-full py-3 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-bold rounded-2xl text-sm hover:shadow-lg transition-all">
                Back to Admin Login
              </Link>
            </motion.div>
          )}

          <p className="text-center mt-5">
            <Link to="/admin/login" className="text-xs text-white/40 hover:text-[#EC4899] transition-colors">← Back to login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
