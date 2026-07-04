import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  Mail, Lock, UserPlus, User, Eye, EyeOff, AlertCircle, CheckCircle,
  Gift, ExternalLink, X,
} from 'lucide-react';

export default function SignupPage() {
  const [firstName,   setFirstName]   = useState('');
  const [lastName,    setLastName]    = useState('');
  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass,    setShowPass]    = useState(false);
  const [error,       setError]       = useState('');
  const [loading,     setLoading]     = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  const { signup } = useAuth();
  const navigate   = useNavigate();
  const [searchParams] = useSearchParams();
  const referredBy = searchParams.get('ref') || undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!firstName.trim()) { setError('First name is required'); return; }
    if (password !== confirmPass) { setError('Passwords do not match'); return; }
    if (password.length < 6)     { setError('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      await signup(email, password, firstName.trim(), lastName.trim(), referredBy);
      setShowWelcome(true);
    } catch (err: any) {
      setError(err.message?.replace('Firebase: ', '') || 'Signup failed');
    }
    setLoading(false);
  };

  const handleWelcomeClose = () => {
    setShowWelcome(false);
    navigate('/dashboard');
  };

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthLabels = ['', 'Weak', 'Good', 'Strong'];
  const strengthColors  = ['', 'bg-[#FF6B4E]', 'bg-[#C8F5FF]', 'bg-[#B9E85C]'];

  return (
    <div className="min-h-screen bg-[#14313C] flex items-center justify-center px-4 py-12">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#B9E85C]/10 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-[#C8F5FF]/10 rounded-full blur-[128px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md">

        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <img src="/taskup-logo.png" alt="TaskUp" className="w-12 h-12" />
          <span className="text-2xl font-bold text-white">Task<span className="text-[#B9E85C]">Up</span></span>
        </Link>

        {referredBy && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#B9E85C]/10 border border-[#B9E85C]/20 text-[#B9E85C] text-sm mb-4">
            <Gift className="w-4 h-4 flex-shrink-0" />
            <span>You were referred! Sign up to join and earn together.</span>
          </motion.div>
        )}

        <div className="bg-white/5 backdrop-blur-xl border border-[#C8F5FF]/10 rounded-[32px] p-8">
          <h2 className="text-3xl font-bold text-white mb-2 text-center">Create Account</h2>
          <p className="text-white/50 text-center mb-6">Join TaskUp and start earning today</p>

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FF6B4E]/10 border border-[#FF6B4E]/20 text-[#FF6B4E] text-sm mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
                <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  className="w-full pl-11 pr-3 py-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/50 focus:ring-2 focus:ring-[#B9E85C]/20 transition-all text-sm" />
              </div>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  className="w-full pl-11 pr-3 py-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/50 focus:ring-2 focus:ring-[#B9E85C]/20 transition-all text-sm" />
              </div>
            </div>

            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#C8F5FF]/40" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full pl-12 pr-4 py-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/50 focus:ring-2 focus:ring-[#B9E85C]/20 transition-all" />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#C8F5FF]/40" />
              <input type={showPass ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-12 pr-12 py-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/50 focus:ring-2 focus:ring-[#B9E85C]/20 transition-all" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#C8F5FF]/40 hover:text-white transition-colors">
                {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {password && (
              <div className="space-y-1 px-1">
                <div className="flex gap-1">{[1,2,3].map((i) => (
                  <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColors[strength] : 'bg-white/10'}`} />
                ))}</div>
                <p className={`text-xs ${strength === 1 ? 'text-[#FF6B4E]' : strength === 2 ? 'text-[#C8F5FF]' : 'text-[#B9E85C]'}`}>{strengthLabels[strength]}</p>
              </div>
            )}

            {/* Confirm */}
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#C8F5FF]/40" />
              <input type={showPass ? 'text' : 'password'} required value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Confirm password"
                className="w-full pl-12 pr-12 py-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/50 focus:ring-2 focus:ring-[#B9E85C]/20 transition-all" />
              {confirmPass && password === confirmPass && (
                <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#B9E85C]" />
              )}
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#B9E85C] text-[#14313C] font-bold rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#B9E85C]/20 transition-all disabled:opacity-60">
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-[#14313C] border-t-transparent rounded-full" />
              ) : (
                <><UserPlus className="w-5 h-5" /> Create Account</>
              )}
            </motion.button>
          </form>

          <p className="text-center mt-5 text-white/50 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-[#B9E85C] font-semibold hover:underline">Login</Link>
          </p>
        </div>
      </motion.div>

      {/* Welcome Modal */}
      <AnimatePresence>
        {showWelcome && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.8, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', damping: 20 }}
              className="w-full max-w-sm bg-[#0D1F26] border border-[#B9E85C]/30 rounded-[28px] p-7 text-center">

              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
                className="w-16 h-16 bg-[#B9E85C]/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Gift className="w-8 h-8 text-[#B9E85C]" />
              </motion.div>

              <h2 className="text-2xl font-bold text-white mb-1">Welcome to TaskUp! 🎉</h2>
              <p className="text-white/50 text-sm mb-5">Here's how to get started:</p>

              <div className="space-y-2 text-left mb-5">
                {[
                  '✅ Complete tasks to earn real PKR',
                  '📧 Verify your email to unlock task claiming',
                  '🔗 Share your referral link to earn commission',
                  '💰 Balance is added after admin approval (1–6 hrs)',
                  '📤 Submit proof after completing each task',
                ].map((tip, i) => (
                  <motion.p key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.08 }}
                    className="text-xs text-white/70 bg-white/5 rounded-xl px-3 py-2">{tip}</motion.p>
                ))}
              </div>

              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-3 mb-4">
                <p className="text-xs text-yellow-400 font-semibold mb-1">⚠️ Check Your Spam Folder</p>
                <p className="text-xs text-white/50 mb-2">Verification emails may go to spam. Click below to open Gmail spam directly:</p>
                <a href="https://mail.google.com/mail/u/0/#spam" target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 text-xs text-yellow-400 font-semibold hover:underline">
                  <ExternalLink className="w-3 h-3" /> Open Gmail Spam Folder
                </a>
              </div>

              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={handleWelcomeClose}
                className="w-full py-3.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-2xl text-sm">
                Go to Dashboard →
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
