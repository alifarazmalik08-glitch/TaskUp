import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, ClipboardList, Wallet, Users, UserCircle, Bell,
  HelpCircle, LogOut, Menu, X, ChevronRight,
} from 'lucide-react';
import AdPopunder from '../components/ads/AdPopunder';
import AdSocialBar from '../components/ads/AdSocialBar';

const sidebarLinks = [
  { name: 'Dashboard',     path: '/dashboard',     icon: LayoutDashboard },
  { name: 'Tasks',         path: '/tasks',         icon: ClipboardList },
  { name: 'Earnings',      path: '/earnings',      icon: Wallet },
  { name: 'Referrals',     path: '/referrals',     icon: Users },
  { name: 'Profile',       path: '/profile',       icon: UserCircle },
  { name: 'Notifications', path: '/notifications', icon: Bell },
  { name: 'Support',       path: '/support',       icon: HelpCircle },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, firstName, lastName, unreadCount, logout } = useAuth();
  const location = useLocation();

  const displayName = firstName
    ? `${firstName}${lastName ? ' ' + lastName : ''}`
    : user?.displayName || 'User';
  const initials = displayName[0]?.toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-[#14313C] flex">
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
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-[260px] bg-[#0F252E] border-r border-[#C8F5FF]/10 flex flex-col transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style>{`aside::-webkit-scrollbar{display:none}`}</style>

        {/* Logo */}
        <div className="p-5 flex items-center justify-between flex-shrink-0 border-b border-[#C8F5FF]/5">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src="/taskup-logo.png" alt="TaskUp" className="w-8 h-8" />
            <span className="text-lg font-bold text-white">Task<span className="text-[#B9E85C]">Up</span></span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* User Card */}
        <div className="mx-3 mt-3 mb-2 p-3 rounded-2xl bg-gradient-to-br from-[#B9E85C]/20 to-[#C8F5FF]/10 border border-[#C8F5FF]/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#B9E85C] flex items-center justify-center text-[#14313C] font-bold text-sm flex-shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{displayName}</p>
              <p className="text-xs text-[#C8F5FF]/50 truncate">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Nav Links — NO admin panel link */}
        <nav className="flex-1 px-2.5 py-1 space-y-0.5 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link key={link.path} to={link.path} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#B9E85C]/20 text-[#B9E85C] border border-[#B9E85C]/20'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}>
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="flex-1">{link.name}</span>
                {link.name === 'Notifications' && unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 bg-[#FF6B4E] text-white text-[10px] rounded-full font-bold">
                    {unreadCount}
                  </span>
                )}
                {isActive && <ChevronRight className="w-4 h-4 flex-shrink-0" />}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-2.5 flex-shrink-0 border-t border-[#C8F5FF]/5">
          <button onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-[#FF6B4E]/70 hover:text-[#FF6B4E] hover:bg-[#FF6B4E]/10 transition-all">
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#14313C]/80 backdrop-blur-xl border-b border-[#C8F5FF]/10 px-4 sm:px-6 py-3 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-white/10">
            <Menu className="w-5 h-5 text-white" />
          </button>
          <div className="flex items-center gap-3 ml-auto">
            <Link to="/notifications" className="relative p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
              <Bell className="w-5 h-5 text-[#C8F5FF]" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#FF6B4E] rounded-full border-2 border-[#14313C]" />
              )}
            </Link>
            <Link to="/profile" className="w-9 h-9 rounded-full bg-[#B9E85C] flex items-center justify-center text-[#14313C] font-bold text-sm">
              {initials}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      <AdPopunder />
      <AdSocialBar />
    </div>
  );
}
