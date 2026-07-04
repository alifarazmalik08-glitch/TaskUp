import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import {
  Menu, X, LogIn, ChevronRight, LayoutDashboard, Shield, User, LogOut, HelpCircle, Bell
} from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setIsOpen(false); }, [location]);

  const openLogin = () => window.dispatchEvent(new CustomEvent('open-login'));
  const openSignup = () => window.dispatchEvent(new CustomEvent('open-signup'));

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'glass-nav py-3' : 'bg-transparent py-5'}`}
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <img src="/taskup-logo.png" alt="TaskUp" className="w-10 h-10 object-contain drop-shadow-lg" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-white tracking-tight leading-none">Task<span className="text-[#B9E85C]">Up</span></span>
            <span className="text-[10px] font-semibold text-[#C8F5FF]/60 uppercase tracking-[2px]">Earn Daily</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {user ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-semibold text-sm rounded-full hover:shadow-lg transition-all">
                  <Shield className="w-4 h-4" /> Admin
                </Link>
              )}
              <Link to="/dashboard" className="flex items-center gap-2 px-5 py-2.5 bg-[#B9E85C] text-[#14313C] font-semibold text-sm rounded-full hover:shadow-lg transition-all">
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </Link>
            </>
          ) : (
            <>
              <motion.button initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} onClick={openLogin}
                className="text-sm font-semibold text-[#C8F5FF]/80 hover:text-white transition-colors">
                Log In
              </motion.button>
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7 }}>
                <button onClick={openSignup} className="btn-primary text-sm flex items-center gap-2 py-3 px-6">
                  Get Started<ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            </>
          )}
        </div>

        <motion.button whileTap={{ scale: 0.9 }} onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 rounded-xl bg-[#C8F5FF]/10 hover:bg-[#C8F5FF]/20 transition-colors">
          {isOpen ? <X className="w-6 h-6 text-white" /> : <Menu className="w-6 h-6 text-white" />}
        </motion.button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4 }}
            className="md:hidden glass-nav border-t border-[#C8F5FF]/10 overflow-hidden">
            <div className="px-6 py-5 flex flex-col gap-1">
              {user ? (
                <>
                  <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-white bg-[#B9E85C]/20">
                    <LayoutDashboard className="w-5 h-5 text-[#B9E85C]" />
                    <span className="font-semibold text-sm">Dashboard</span>
                  </Link>
                  <Link to="/tasks" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-white/80 hover:text-white hover:bg-white/5 transition-all">
                    <ChevronRight className="w-5 h-5 text-[#C8F5FF]" />
                    <span className="font-semibold text-sm">Tasks</span>
                  </Link>
                  <Link to="/profile" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-white/80 hover:text-white hover:bg-white/5 transition-all">
                    <User className="w-5 h-5 text-[#C8F5FF]" />
                    <span className="font-semibold text-sm">Profile</span>
                  </Link>
                  <Link to="/notifications" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-white/80 hover:text-white hover:bg-white/5 transition-all">
                    <Bell className="w-5 h-5 text-[#C8F5FF]" />
                    <span className="font-semibold text-sm">Notifications</span>
                  </Link>
                  <Link to="/support" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-white/80 hover:text-white hover:bg-white/5 transition-all">
                    <HelpCircle className="w-5 h-5 text-[#C8F5FF]" />
                    <span className="font-semibold text-sm">Support</span>
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="flex items-center gap-3 px-4 py-3 rounded-2xl text-[#EC4899] hover:bg-[#EC4899]/10 transition-all">
                      <Shield className="w-5 h-5" />
                      <span className="font-semibold text-sm">Admin Panel</span>
                    </Link>
                  )}
                  <button onClick={logout} className="flex items-center gap-3 px-4 py-3 rounded-2xl text-[#FF6B4E] hover:bg-[#FF6B4E]/10 transition-all mt-2">
                    <LogOut className="w-5 h-5" />
                    <span className="font-semibold text-sm">Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <button onClick={openLogin} className="flex items-center gap-3 px-4 py-3 rounded-2xl text-white/80 hover:text-white hover:bg-[#C8F5FF]/10 transition-all">
                    <LogIn className="w-5 h-5 text-[#C8F5FF]" />
                    <span className="font-semibold">Login</span>
                  </button>
                  <div className="pt-2">
                    <button onClick={openSignup} className="btn-primary w-full flex items-center justify-center gap-2">
                      Get Started <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
