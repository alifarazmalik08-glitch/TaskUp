import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { doc, onSnapshot, collection, orderBy, query, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  Wallet, ClipboardCheck, Users, TrendingUp, ArrowRight,
  Sparkles, Target, Zap, Award, Bell, Copy, Check, ShieldAlert,
} from 'lucide-react';
import AdBanner from '../components/ads/AdBanner';
import AdVideoInterstitial from '../components/ads/AdVideoInterstitial';

const BANNER_300x250 = 'REPLACE_WITH_YOUR_300x250_KEY';
const BANNER_728x90  = 'REPLACE_WITH_YOUR_728x90_KEY';

export default function UserDashboard() {
  const { user, uid, firstName, lastName, addNotification } = useAuth();
  const [greeting, setGreeting] = useState('');
  const [balance, setBalance]   = useState({ main: 0, hold: 0 });
  const [stats, setStats]       = useState({ completed: 0, referrals: 0 });
  const [notifications, setNotifications] = useState<any[]>([]);
  const [uidCopied, setUidCopied] = useState(false);

  const displayName = firstName
    ? `${firstName}${lastName ? ' ' + lastName : ''}`
    : user?.displayName || 'User';
  const emailVerified = user?.emailVerified ?? false;

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening');
  }, []);

  // ── Real-time user balance from Firestore ──
  useEffect(() => {
    if (!user?.uid) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setBalance({ main: d.balance || 0, hold: d.holdBalance || 0 });
        setStats({ completed: d.tasksCompleted || 0, referrals: d.referrals || 0 });
      }
    });
    return unsub;
  }, [user?.uid]);

  // ── Real-time notifications from Firestore ──
  useEffect(() => {
    if (!user?.uid) return;
    const unsub = onSnapshot(
      query(collection(db, 'users', user.uid, 'notifications'), orderBy('createdAt', 'desc'), limit(5)),
      (snap) => setNotifications(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return unsub;
  }, [user?.uid]);

  const handleCopyUID = () => {
    navigator.clipboard.writeText(uid);
    setUidCopied(true);
    setTimeout(() => setUidCopied(false), 2000);
  };

  const statCards = [
    { label: 'Main Balance',  value: `PKR ${balance.main}`, icon: Wallet,       color: 'bg-[#B9E85C]/20 text-[#B9E85C]',   sub: `Hold: PKR ${balance.hold}` },
    { label: 'Tasks Done',    value: stats.completed.toString(),  icon: ClipboardCheck, color: 'bg-[#C8F5FF]/20 text-[#C8F5FF]', sub: 'completed' },
    { label: 'Referrals',     value: stats.referrals.toString(),  icon: Users,          color: 'bg-purple-500/20 text-purple-400', sub: 'invited' },
    { label: 'Hold Balance',  value: `PKR ${balance.hold}`,       icon: TrendingUp,     color: 'bg-yellow-500/20 text-yellow-400', sub: 'pending review' },
  ];

  const quickActions = [
    { name: 'Browse Tasks',  path: '/tasks',     icon: Target, desc: 'Find tasks to earn',   color: 'from-[#B9E85C]/30 to-[#B9E85C]/5' },
    { name: 'View Earnings', path: '/earnings',  icon: Wallet, desc: 'Track your income',    color: 'from-[#C8F5FF]/30 to-[#C8F5FF]/5' },
    { name: 'Invite Friends',path: '/referrals', icon: Users,  desc: 'Earn commission',      color: 'from-purple-500/30 to-purple-500/5' },
    { name: 'Watch Ads',     path: '/ads',       icon: Zap,    desc: 'Coming soon',          color: 'from-[#FF6B4E]/30 to-[#FF6B4E]/5' },
  ];

  const notifColors: Record<string, string> = {
    success: 'bg-green-500/20 text-green-400',
    error:   'bg-red-500/20 text-red-400',
    info:    'bg-blue-500/20 text-blue-400',
    warning: 'bg-yellow-500/20 text-yellow-400',
  };

  return (
    <DashboardLayout>
      <AdVideoInterstitial triggerAfterSeconds={8} />
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Email verify banner */}
        {!emailVerified && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-yellow-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-yellow-400">Email Not Verified</p>
              <p className="text-xs text-white/50">Verify your email to claim tasks. Check your inbox or spam folder.</p>
            </div>
            <Link to="/profile" className="px-3 py-1.5 bg-yellow-500/20 text-yellow-400 rounded-lg text-xs font-semibold hover:bg-yellow-500/30 transition-colors flex-shrink-0">
              Verify Now
            </Link>
          </motion.div>
        )}

        {/* Welcome Banner */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#7C3AED] via-[#2563EB] to-[#06B6D4] p-6 sm:p-8">
          <div className="absolute inset-0 opacity-20">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
              className="absolute -top-20 -right-20 w-60 h-60 border border-white/20 rounded-full" />
            <motion.div animate={{ rotate: -360 }} transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
              className="absolute -bottom-10 -left-10 w-40 h-40 border border-white/10 rounded-full" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-[#B9E85C]" />
              <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">Welcome Back</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-1 truncate">
              {greeting}, {displayName}!
            </h1>
            <p className="text-white/70 text-sm max-w-sm">Complete tasks daily and watch your earnings grow!</p>

            {/* UID copy */}
            {uid && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-white/40 font-mono">{uid}</span>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={handleCopyUID}
                  className={`p-1.5 rounded-lg transition-colors ${uidCopied ? 'bg-[#B9E85C]/30 text-[#B9E85C]' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>
                  {uidCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </motion.button>
                {uidCopied && <span className="text-xs text-[#B9E85C]">Copied!</span>}
              </div>
            )}
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }} whileHover={{ y: -2 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-4 hover:border-[#B9E85C]/20 transition-all">
                <div className={`w-9 h-9 ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <p className="text-xl font-bold text-white mb-0.5">{stat.value}</p>
                <p className="text-xs text-white/50">{stat.label}</p>
                <p className="text-[10px] text-[#B9E85C] mt-1 font-medium">{stat.sub}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Banner Ad — 300×250 (mobile) / 728×90 (desktop) */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
          className="flex justify-center">
          <div className="block sm:hidden">
            <AdBanner adKey={BANNER_300x250} width={300} height={250} />
          </div>
          <div className="hidden sm:block">
            <AdBanner adKey={BANNER_728x90} width={728} height={90} />
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-lg font-bold text-white mb-3">Quick Actions</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <motion.div key={action.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.08 }}>
                  <Link to={action.path}
                    className={`block bg-gradient-to-br ${action.color} border border-[#C8F5FF]/10 rounded-2xl p-4 hover:border-[#B9E85C]/20 transition-all group`}>
                    <Icon className="w-6 h-6 text-white mb-3 group-hover:scale-110 transition-transform" />
                    <h3 className="text-sm font-semibold text-white mb-0.5">{action.name}</h3>
                    <p className="text-xs text-white/50">{action.desc}</p>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Recent Notifications */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-white">Recent Updates</h2>
            <Link to="/notifications" className="text-xs text-[#B9E85C] hover:text-[#C8F5FF] transition-colors flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl overflow-hidden">
            {notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-8 h-8 text-white/20 mx-auto mb-2" />
                <p className="text-sm text-white/50">No updates yet</p>
                <p className="text-xs text-white/30 mt-1">Your task approvals, rejections and announcements appear here</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div key={n.id} className="flex items-center gap-3 p-4 border-b border-[#C8F5FF]/5 last:border-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${notifColors[n.type] || 'bg-[#B9E85C]/20 text-[#B9E85C]'}`}>
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{n.title}</p>
                    <p className="text-xs text-white/40 truncate">{n.message}</p>
                  </div>
                  {!n.read && <span className="w-2 h-2 bg-[#B9E85C] rounded-full flex-shrink-0" />}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
