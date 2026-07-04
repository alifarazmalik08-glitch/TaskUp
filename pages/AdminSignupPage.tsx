import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Shield, Eye, EyeOff, AlertCircle, KeyRound, User, CheckCircle, Timer } from 'lucide-react';

const BLOCK_KEY = 'taskup_admin_block';
const ADMIN_SECRET = 'TASKUP@ADMIN2024';

function getBlockStatus(): { blocked: boolean; remainingMs: number } {
  try {
    const raw = localStorage.getItem(BLOCK_KEY);
    if (!raw) return { blocked: false, remainingMs: 0 };
    const { until } = JSON.parse(raw);
    const remaining = until - Date.now();
    if (remaining <= 0) { localStorage.removeItem(BLOCK_KEY); return { blocked: false, remainingMs: 0 }; }
    return { blocked: true, remainingMs: remaining };
  } catch { return { blocked: false, remainingMs: 0 }; }
}
function setBlock() { localStorage.setItem(BLOCK_KEY, JSON.stringify({ until: Date.now() + 3_600_000 })); }
function formatTime(ms: number) { const m = Math.floor(ms / 60000); const s = Math.floor((ms % 60000) / 1000); return `${m}:${s.toString().padStart(2, '0')}`; }

export default function AdminSignupPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [blockMs, setBlockMs] = useState(0);
  const { adminSignup, user, isAdmin, adminChecked } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const { blocked, remainingMs } = getBlockStatus();
    if (blocked) setBlockMs(remainingMs);
  }, []);

  useEffect(() => {
    if (blockMs <= 0) return;
    const t = setInterval(() => {
      const { blocked, remainingMs } = getBlockStatus();
      if (!blocked) { setBlockMs(0); clearInterval(t); } else setBlockMs(remainingMs);
    }, 1000);
    return () => clearInterval(t);
  }, [blockMs]);

  useEffect(() => {
    if (user && adminChecked && isAdmin) navigate('/admin');
  }, [user, adminChecked, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const { blocked } = getBlockStatus();
    if (blocked) return;

    if (secretCode !== ADMIN_SECRET) {
      setBlock();
      const { remainingMs } = getBlockStatus();
      setBlockMs(remainingMs);
      setError('Invalid secret code. Access blocked for 1 hour.');
      return;
    }
    if (password !== confirmPass) { setError('Passwords do not match'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }

    setLoading(true);
    try {
      // adminSignup creates Firebase Auth + admins doc ONLY — no users doc
      await adminSignup(email, password, firstName, lastName);
      // Wait for AuthContext to pick up the new admins doc via onAuthStateChanged
      await new Promise((r) => setTimeout(r, 1000));
      navigate('/admin');
    } catch (err: any) {
      setError(err.message?.replace('Firebase: ', '') || 'Signup failed');
    }
    setLoading(false);
  };

  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : password.length < 12 ? 2 : 3;
  const strengthColors = ['', 'bg-[#FF6B4E]', 'bg-yellow-400', 'bg-[#B9E85C]'];
  const strengthLabels = ['', 'Weak', 'Good', 'Strong'];

  return (
    <div className="min-h-screen bg-[#0A1920] flex items-center justify-center px-4 py-12">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-[#7C3AED]/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-[#EC4899]/10 rounded-full blur-[120px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md">

        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-2xl font-bold text-white">Task<span className="text-[#EC4899]">Up</span></span>
            <p className="text-[10px] text-[#EC4899] font-semibold uppercase tracking-widest">Admin Registration</p>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-[#EC4899]/20 rounded-[32px] p-8">
          <h2 className="text-2xl font-bold text-white mb-1 text-center">Create Admin Account</h2>
          <p className="text-white/40 text-center text-sm mb-6">Secret code required for registration</p>

          {blockMs > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex items-center gap-3 px-4 py-4 rounded-2xl bg-[#FF6B4E]/10 border border-[#FF6B4E]/30 mb-5">
              <Timer className="w-5 h-5 text-[#FF6B4E] flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#FF6B4E]">Access Blocked</p>
                <p className="text-xs text-white/50">Try again in <span className="text-[#FF6B4E] font-mono font-bold">{formatTime(blockMs)}</span></p>
              </div>
            </motion.div>
          )}

          {error && !blockMs && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FF6B4E]/10 border border-[#FF6B4E]/20 text-[#FF6B4E] text-sm mb-4">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#EC4899]/50" />
                <input type="text" required value={firstName} onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name" disabled={blockMs > 0}
                  className="w-full pl-10 pr-3 py-3.5 bg-white/5 border border-[#EC4899]/20 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/60 text-sm transition-all disabled:opacity-40" />
              </div>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#EC4899]/50" />
                <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name (optional)" disabled={blockMs > 0}
                  className="w-full pl-10 pr-3 py-3.5 bg-white/5 border border-[#EC4899]/20 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/60 text-sm transition-all disabled:opacity-40" />
              </div>
            </div>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EC4899]/50" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin email" disabled={blockMs > 0}
                className="w-full pl-12 pr-4 py-4 bg-white/5 border border-[#EC4899]/20 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/60 transition-all disabled:opacity-40" />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EC4899]/50" />
              <input type={showPass ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 8 chars)" disabled={blockMs > 0}
                className="w-full pl-12 pr-12 py-4 bg-white/5 border border-[#EC4899]/20 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/60 transition-all disabled:opacity-40" />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {password && (
              <div className="space-y-1 px-1">
                <div className="flex gap-1">{[1,2,3].map((i) => (
                  <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColors[strength] : 'bg-white/10'}`} />
                ))}</div>
                <p className={`text-xs ${strength === 1 ? 'text-[#FF6B4E]' : strength === 2 ? 'text-yellow-400' : 'text-[#B9E85C]'}`}>{strengthLabels[strength]}</p>
              </div>
            )}

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EC4899]/50" />
              <input type={showPass ? 'text' : 'password'} required value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Confirm password" disabled={blockMs > 0}
                className="w-full pl-12 pr-12 py-4 bg-white/5 border border-[#EC4899]/20 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/60 transition-all disabled:opacity-40" />
              {confirmPass && password === confirmPass && (
                <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#B9E85C]" />
              )}
            </div>

            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#EC4899]/50" />
              <input type={showSecret ? 'text' : 'password'} required value={secretCode} onChange={(e) => setSecretCode(e.target.value)}
                placeholder="Secret admin code" disabled={blockMs > 0}
                className="w-full pl-12 pr-12 py-4 bg-white/5 border border-[#EC4899]/20 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/60 transition-all disabled:opacity-40" />
              <button type="button" onClick={() => setShowSecret(!showSecret)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                {showSecret ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
              disabled={loading || blockMs > 0}
              className="w-full py-4 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#EC4899]/20 transition-all disabled:opacity-50 mt-2">
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <><Shield className="w-5 h-5" /> Create Admin Account</>
              )}
            </motion.button>
          </form>

          <p className="text-center mt-4 text-sm text-white/40">
            Already registered? <Link to="/admin/login" className="text-[#EC4899] hover:underline">Login</Link>
          </p>
        </div>

        <p className="text-center mt-5">
          <Link to="/" className="text-xs text-white/30 hover:text-white/50 transition-colors">← Back to TaskUp</Link>
        </p>
      </motion.div>
    </div>
  );
}
