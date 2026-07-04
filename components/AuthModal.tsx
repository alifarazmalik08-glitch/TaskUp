import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  X, Mail, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle,
  ArrowRight, Sparkles, Gift, ExternalLink,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: 'login' | 'signup';
}

export default function AuthModal({ isOpen, onClose, defaultMode = 'login' }: AuthModalProps) {
  const navigate  = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(defaultMode);

  // form fields
  const [firstName,   setFirstName]   = useState('');
  const [lastName,    setLastName]    = useState('');
  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass,    setShowPass]    = useState(false);
  const [agreeTerms,  setAgreeTerms]  = useState(false);

  // state
  const [error,       setError]       = useState('');
  const [resetSent,   setResetSent]   = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  const { login, signup, googleSignIn, resetPassword } = useAuth();

  const resetForm = () => {
    setError('');
    setResetSent(false);
    setPassword('');
    setConfirmPass('');
  };

  const switchMode = (newMode: 'login' | 'signup' | 'reset') => {
    setMode(newMode);
    resetForm();
  };

  // ── Login ──
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      onClose();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message?.replace('Firebase: ', '').replace('Error ', '') || 'Login failed');
    }
    setLoading(false);
  };

  // ── Signup ──
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!firstName.trim()) { setError('First name is required'); return; }
    if (password !== confirmPass) { setError('Passwords do not match'); return; }
    if (password.length < 6)     { setError('Password must be at least 6 characters'); return; }
    if (!agreeTerms)             { setError('You must agree to Terms & Conditions'); return; }
    setLoading(true);
    try {
      await signup(email, password, firstName.trim(), lastName.trim());
      setShowWelcome(true);          // show welcome popup, don't close yet
    } catch (err: any) {
      setError(err.message?.replace('Firebase: ', '').replace('Error ', '') || 'Signup failed');
    }
    setLoading(false);
  };

  // ── Google ──
  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await googleSignIn();
      onClose();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message?.replace('Firebase: ', '') || 'Google sign in failed');
    }
    setLoading(false);
  };

  // ── Reset ──
  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await resetPassword(email);
      setResetSent(true);
    } catch (err: any) {
      setError(err.message?.replace('Firebase: ', '') || 'Failed to send reset email');
    }
    setLoading(false);
  };

  // ── Welcome close ──
  const handleWelcomeClose = () => {
    setShowWelcome(false);
    onClose();
    navigate('/dashboard');
  };

  const strength       = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthColors = ['', 'bg-[#FF6B4E]', 'bg-[#C8F5FF]', 'bg-[#B9E85C]'];
  const passMatch      = confirmPass.length > 0 && password === confirmPass;
  const passMismatch   = confirmPass.length > 0 && password !== confirmPass;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={showWelcome ? undefined : onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-[#14313C]/80 backdrop-blur-sm" />

          {/* ─── WELCOME MODAL (shown after signup) ─── */}
          <AnimatePresence>
            {showWelcome && (
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: 30 }}
                transition={{ type: 'spring', damping: 20, stiffness: 280 }}
                onClick={(e) => e.stopPropagation()}
                className="relative z-20 w-full max-w-sm bg-[#0D1F26] border border-[#B9E85C]/30 rounded-[28px] p-7 text-center shadow-2xl"
              >
                {/* Icon */}
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ delay: 0.15, type: 'spring', damping: 12 }}
                  className="w-16 h-16 bg-[#B9E85C]/20 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <Gift className="w-8 h-8 text-[#B9E85C]" />
                </motion.div>

                <h2 className="text-2xl font-bold text-white mb-1">
                  Welcome to TaskUp! 🎉
                </h2>
                <p className="text-white/50 text-sm mb-5">Here's how to get started:</p>

                {/* Tips */}
                <div className="space-y-2 text-left mb-5">
                  {[
                    '✅ Complete tasks to earn real PKR',
                    '📧 Verify your email to unlock task claiming',
                    '🔗 Share your referral link to earn commission',
                    '💰 Balance added after admin approval (1–6 hrs)',
                    '📤 Submit screenshot proof after every task',
                  ].map((tip, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + i * 0.08 }}
                      className="text-xs text-white/70 bg-white/5 rounded-xl px-3 py-2"
                    >
                      {tip}
                    </motion.p>
                  ))}
                </div>

                {/* Spam warning */}
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-3 mb-5">
                  <p className="text-xs text-yellow-400 font-semibold mb-1">⚠️ Check Your Spam Folder</p>
                  <p className="text-xs text-white/50 mb-2">
                    Verification emails often land in spam. Click below to open Gmail spam:
                  </p>
                  <a
                    href="https://mail.google.com/mail/u/0/#spam"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 text-xs text-yellow-400 font-semibold hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" /> Open Gmail Spam Folder
                  </a>
                </div>

                <motion.button
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={handleWelcomeClose}
                  className="w-full py-3.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-2xl text-sm"
                >
                  Go to Dashboard →
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ─── MAIN AUTH MODAL ─── */}
          {!showWelcome && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-[900px] min-h-[520px] bg-white rounded-[24px] overflow-hidden shadow-2xl flex flex-col md:flex-row"
            >
              {/* Close Button */}
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </motion.button>

              {/* ── LEFT: Form ── */}
              <div className="flex-1 p-8 md:p-10 flex flex-col justify-center overflow-y-auto">
                {/* Logo */}
                <div className="flex items-center gap-2 mb-6">
                  <img src="/taskup-logo.png" alt="TaskUp" className="w-8 h-8" />
                  <span className="text-xl font-bold text-[#14313C]">
                    Task<span className="text-[#2563EB]">Up</span>
                  </span>
                </div>

                <AnimatePresence mode="wait">

                  {/* ── LOGIN ── */}
                  {mode === 'login' && (
                    <motion.div key="login" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                      <h2 className="text-2xl font-bold text-[#14313C] mb-1">Jump back in!</h2>
                      <p className="text-sm text-gray-500 mb-6">Login to your account to continue earning</p>

                      {error && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-4">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                        </motion.div>
                      )}

                      <form onSubmit={handleLogin} className="space-y-4">
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address"
                            className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-[#14313C] placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all text-sm" />
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type={showPass ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password"
                            className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-[#14313C] placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all text-sm" />
                          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                        <div className="text-right">
                          <button type="button" onClick={() => switchMode('reset')} className="text-sm text-[#2563EB] hover:underline font-medium">
                            Forgot password?
                          </button>
                        </div>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
                          className="w-full py-3.5 bg-[#7C3AED] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-[#6D28D9] transition-all disabled:opacity-60 shadow-lg shadow-purple-200">
                          {loading
                            ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                            : <>Continue <ArrowRight className="w-4 h-4" /></>}
                        </motion.button>
                      </form>

                      <div className="flex items-center gap-3 my-5">
                        <div className="flex-1 h-px bg-gray-200" /><span className="text-xs text-gray-400 uppercase">or</span><div className="flex-1 h-px bg-gray-200" />
                      </div>

                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleGoogle} disabled={loading}
                        className="w-full py-3.5 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50 transition-all disabled:opacity-60">
                        <GoogleIcon />
                        Continue with Google
                      </motion.button>

                      <p className="text-center mt-5 text-sm text-gray-500">
                        Don't have an account?{' '}
                        <button onClick={() => switchMode('signup')} className="text-[#2563EB] font-semibold hover:underline">Sign Up</button>
                      </p>
                    </motion.div>
                  )}

                  {/* ── SIGNUP ── */}
                  {mode === 'signup' && (
                    <motion.div key="signup" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                      <h2 className="text-2xl font-bold text-[#14313C] mb-1">Get Started</h2>
                      <p className="text-sm text-gray-500 mb-4">Create your account and start earning</p>

                      {error && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-3">
                          <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                        </motion.div>
                      )}

                      <form onSubmit={handleSignup} className="space-y-3">
                        {/* First + Last name row */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="text" required
                              value={firstName} onChange={(e) => setFirstName(e.target.value)}
                              placeholder="First name"
                              className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-[#14313C] placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all text-sm"
                            />
                          </div>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="text"
                              value={lastName} onChange={(e) => setLastName(e.target.value)}
                              placeholder="Last name"
                              className="w-full pl-10 pr-3 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-[#14313C] placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all text-sm"
                            />
                          </div>
                        </div>

                        {/* Email */}
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address"
                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-[#14313C] placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all text-sm" />
                        </div>

                        {/* Password */}
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type={showPass ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password"
                            className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-[#14313C] placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all text-sm" />
                          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                            {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>

                        {/* Strength bar */}
                        {password && (
                          <div className="flex gap-1 px-1">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColors[strength] : 'bg-gray-200'}`} />
                            ))}
                          </div>
                        )}

                        {/* Confirm Password */}
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input type={showPass ? 'text' : 'password'} required value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} placeholder="Confirm password"
                            className={`w-full pl-12 pr-12 py-3 bg-gray-50 border-2 rounded-2xl text-[#14313C] placeholder-gray-400 focus:outline-none focus:ring-2 transition-all text-sm ${
                              passMismatch ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                              : passMatch  ? 'border-green-400 focus:border-green-500 focus:ring-green-200'
                              : 'border-gray-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
                            }`} />
                          {passMatch    && <CheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />}
                          {passMismatch && <AlertCircle  className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />}
                        </div>
                        {passMismatch && <p className="text-xs text-red-500 px-1 -mt-1">Passwords do not match</p>}

                        {/* Terms */}
                        <label className="flex items-start gap-3 cursor-pointer group">
                          <div
                            onClick={() => setAgreeTerms(!agreeTerms)}
                            className={`mt-0.5 w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                              agreeTerms ? 'bg-[#7C3AED] border-[#7C3AED]' : 'border-gray-300 group-hover:border-gray-400'
                            }`}
                          >
                            {agreeTerms && <CheckCircle className="w-3.5 h-3.5 text-white" />}
                          </div>
                          <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="hidden" />
                          <span className="text-xs text-gray-500 leading-relaxed">
                            I agree to TaskUp's{' '}
                            <a href="#" className="text-[#2563EB] hover:underline font-medium">Terms of Service</a>{' '}
                            and{' '}
                            <a href="#" className="text-[#2563EB] hover:underline font-medium">Privacy Policy</a>
                          </span>
                        </label>

                        {/* Submit */}
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
                          className="w-full py-3.5 bg-[#7C3AED] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-[#6D28D9] transition-all disabled:opacity-60 shadow-lg shadow-purple-200">
                          {loading
                            ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                            : <>Create Account <ArrowRight className="w-4 h-4" /></>}
                        </motion.button>
                      </form>

                      <div className="flex items-center gap-3 my-4">
                        <div className="flex-1 h-px bg-gray-200" /><span className="text-xs text-gray-400 uppercase">or</span><div className="flex-1 h-px bg-gray-200" />
                      </div>

                      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleGoogle} disabled={loading}
                        className="w-full py-3.5 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-2xl flex items-center justify-center gap-3 hover:bg-gray-50 transition-all disabled:opacity-60">
                        <GoogleIcon />
                        Continue with Google
                      </motion.button>

                      <p className="text-center mt-4 text-sm text-gray-500">
                        Already have an account?{' '}
                        <button onClick={() => switchMode('login')} className="text-[#2563EB] font-semibold hover:underline">Login</button>
                      </p>
                    </motion.div>
                  )}

                  {/* ── RESET PASSWORD ── */}
                  {mode === 'reset' && (
                    <motion.div key="reset" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                      {!resetSent ? (
                        <>
                          <h2 className="text-2xl font-bold text-[#14313C] mb-1">Reset Password</h2>
                          <p className="text-sm text-gray-500 mb-6">Enter your email to receive reset instructions</p>

                          {error && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                              className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm mb-4">
                              <AlertCircle className="w-4 h-4 flex-shrink-0" />{error}
                            </motion.div>
                          )}

                          <form onSubmit={handleReset} className="space-y-4">
                            <div className="relative">
                              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address"
                                className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-[#14313C] placeholder-gray-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all text-sm" />
                            </div>
                            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={loading}
                              className="w-full py-3.5 bg-[#7C3AED] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:bg-[#6D28D9] transition-all disabled:opacity-60">
                              {loading
                                ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                                : <>Send Reset Link <ArrowRight className="w-4 h-4" /></>}
                            </motion.button>
                          </form>

                          <button onClick={() => switchMode('login')} className="mt-4 text-sm text-[#2563EB] hover:underline flex items-center gap-1 font-medium">
                            <ArrowRight className="w-4 h-4 rotate-180" /> Back to Login
                          </button>
                        </>
                      ) : (
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-8">
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15 }}>
                            <CheckCircle className="w-16 h-16 text-[#B9E85C] mx-auto mb-4" />
                          </motion.div>
                          <h3 className="text-xl font-bold text-[#14313C] mb-2">Check your inbox!</h3>
                          <p className="text-gray-500 mb-2">We sent a password reset link to</p>
                          <p className="font-semibold text-[#14313C] mb-6">{email}</p>
                          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-5 text-left">
                            <p className="text-xs text-amber-700 font-semibold mb-1">⚠️ Check spam folder too!</p>
                            <a href="https://mail.google.com/mail/u/0/#spam" target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1 text-xs text-amber-600 font-semibold hover:underline">
                              <ExternalLink className="w-3 h-3" /> Open Gmail Spam
                            </a>
                          </div>
                          <button onClick={() => switchMode('login')} className="text-[#2563EB] font-semibold hover:underline">
                            Back to Login
                          </button>
                        </motion.div>
                      )}
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>

              {/* ── RIGHT: Animated Panel ── */}
              <div className="hidden md:flex flex-1 bg-gradient-to-br from-[#7C3AED] via-[#2563EB] to-[#06B6D4] items-center justify-center relative overflow-hidden">
                <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="absolute w-[400px] h-[400px] rounded-full border border-white/10" />
                <motion.div animate={{ scale: [1.2, 1, 1.2], rotate: [360, 180, 0] }} transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                  className="absolute w-[300px] h-[300px] rounded-full border border-white/20" />
                <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute w-[200px] h-[200px] rounded-full bg-white/10 blur-2xl" />

                <motion.div
                  animate={{ y: [0, -15, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative z-10 text-center"
                >
                  <div className="w-24 h-24 bg-white/20 backdrop-blur-xl rounded-[28px] flex items-center justify-center mb-4 mx-auto shadow-2xl">
                    <img src="/taskup-logo.png" alt="TaskUp" className="w-16 h-16" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">TaskUp</h3>
                  <p className="text-white/70 text-sm mt-1">Earn while you complete</p>
                </motion.div>

                {[{ x: -120, y: -100, delay: 0 }, { x: 100, y: -80, delay: 0.5 }, { x: -100, y: 100, delay: 1 }, { x: 120, y: 80, delay: 1.5 }].map((pos, i) => (
                  <motion.div key={i} animate={{ y: [pos.y, pos.y - 15, pos.y] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: pos.delay }}
                    className="absolute" style={{ left: `calc(50% + ${pos.x}px)`, top: `calc(50% + ${pos.y}px)` }}>
                    <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ── Inline Google SVG ──
function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}
