import { useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Mail, Send, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err: any) {
      setError(err.message?.replace('Firebase: ', '') || 'Failed to send reset email');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#14313C] flex items-center justify-center px-4 py-12">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-[#C8F5FF]/10 rounded-full blur-[128px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md"
      >
        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <img src="/taskup-logo.png" alt="TaskUp" className="w-12 h-12" />
          <span className="text-2xl font-bold text-white">Task<span className="text-[#B9E85C]">Up</span></span>
        </Link>

        <div className="bg-white/5 backdrop-blur-xl border border-[#C8F5FF]/10 rounded-[32px] p-8">
          <h2 className="text-3xl font-bold text-white mb-2 text-center">Reset Password</h2>
          <p className="text-white/50 text-center mb-6">Enter your email to receive reset instructions</p>

          {sent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 15 }}
              >
                <CheckCircle className="w-16 h-16 text-[#B9E85C] mx-auto mb-4" />
              </motion.div>
              <h3 className="text-xl font-bold text-white mb-2">Check your inbox!</h3>
              <p className="text-white/50 mb-6">We sent a password reset link to {email}</p>
              <Link to="/login" className="text-[#B9E85C] font-semibold hover:underline inline-flex items-center gap-1">
                <ArrowLeft className="w-4 h-4" />
                Back to Login
              </Link>
            </motion.div>
          ) : (
            <>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#FF6B4E]/10 border border-[#FF6B4E]/20 text-[#FF6B4E] text-sm mb-4"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#C8F5FF]/40" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full pl-12 pr-4 py-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/50 focus:ring-2 focus:ring-[#B9E85C]/20 transition-all"
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-[#B9E85C] text-[#14313C] font-bold rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#B9E85C]/20 transition-all disabled:opacity-60"
                >
                  {loading ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-5 h-5 border-2 border-[#14313C] border-t-transparent rounded-full" />
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Reset Link
                    </>
                  )}
                </motion.button>
              </form>

              <p className="text-center mt-6 text-white/50 text-sm">
                Remember your password?{' '}
                <Link to="/login" className="text-[#B9E85C] font-semibold hover:underline">Login</Link>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
