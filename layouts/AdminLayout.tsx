import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, ClipboardList, Users, BarChart3,
  LogOut, Menu, X, ChevronRight, Bell, MessageSquare, Wallet,
} from 'lucide-react';

const adminLinks = [
  { name: 'Dashboard',   path: '/admin',               icon: LayoutDashboard },
  { name: 'Tasks',       path: '/admin/tasks',          icon: ClipboardList },
  { name: 'Users',       path: '/admin/users',          icon: Users },
  { name: 'Withdrawals', path: '/admin/withdrawals',    icon: Wallet },
  { name: 'Support',     path: '/admin/support',        icon: MessageSquare },
  { name: 'Analytics',   path: '/admin/analytics',      icon: BarChart3 },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const { user, firstName, lastName, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const displayName = firstName
    ? `${firstName}${lastName ? ' ' + lastName : ''}`
    : user?.displayName || 'Admin';

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  // Listen for pending withdrawals to drive the bell badge
  useEffect(() => {
    const q = query(collection(db, 'withdrawals'), where('status', '==', 'pending'));
    return onSnapshot(q, (snap) => setPendingCount(snap.size));
  }, []);

  return (
    <div className="min-h-screen bg-[#0D1F26] flex">
      {/* Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden" />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[280px] bg-[#0A1920] border-r border-[#EC4899]/10 flex flex-col transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Brand */}
        <div className="p-6 flex items-center justify-between border-b border-[#EC4899]/10">
          <Link to="/admin" className="flex items-center gap-3">
            <img src="/taskup-admin-logo.png" alt="TaskUp Admin" className="w-9 h-9 object-contain" />
            <div>
              <span className="text-lg font-bold text-white">Task<span className="text-[#EC4899]">Up</span></span>
              <p className="text-[9px] text-[#EC4899] uppercase tracking-widest font-semibold">Admin Panel</p>
            </div>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Admin Badge */}
        <div className="mx-4 mt-4 mb-2 p-4 rounded-2xl bg-gradient-to-br from-[#7C3AED]/20 to-[#EC4899]/20 border border-[#EC4899]/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {displayName[0]?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{displayName}</p>
              <p className="text-xs text-[#EC4899] font-medium">Administrator</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-2 space-y-0.5">
          {adminLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path ||
              (link.path !== '/admin' && location.pathname.startsWith(link.path));
            return (
              <Link key={link.path} to={link.path} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#EC4899]/20 text-[#EC4899] border border-[#EC4899]/20'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}>
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="flex-1">{link.name}</span>
                {link.name === 'Withdrawals' && pendingCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#EC4899] text-white text-[10px] rounded-full font-bold">
                    {pendingCount}
                  </span>
                )}
                {isActive && <ChevronRight className="w-4 h-4" />}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-[#EC4899]/10">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#FF6B4E]/70 hover:text-[#FF6B4E] hover:bg-[#FF6B4E]/10 transition-all">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#0D1F26]/90 backdrop-blur-xl border-b border-[#C8F5FF]/5 px-4 sm:px-8 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-white/10">
            <Menu className="w-5 h-5 text-white" />
          </button>

          <div className="flex-1" />

          <Link to="/admin/withdrawals">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
              className="relative p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
              <Bell className="w-5 h-5 text-[#C8F5FF]" />
              {pendingCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#EC4899] rounded-full border-2 border-[#0D1F26]" />
              )}
            </motion.div>
          </Link>

          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex items-center justify-center text-white font-bold text-sm">
            {displayName[0]?.toUpperCase() || 'A'}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
