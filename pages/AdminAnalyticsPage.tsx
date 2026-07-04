import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import AdminLayout from '../layouts/AdminLayout';
import { BarChart3, Users, ClipboardList, Wallet, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState({
    totalUsers: 0, totalTasks: 0,
    totalSubs: 0, pendingSubs: 0, approvedSubs: 0, rejectedSubs: 0,
    totalPayout: 0, totalHold: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u1 = onSnapshot(collection(db, 'users'), (s) => {
      let totalPayout = 0; let totalHold = 0;
      s.docs.forEach((d) => { const data = d.data(); totalPayout += data.balance || 0; totalHold += data.holdBalance || 0; });
      setStats((prev) => ({ ...prev, totalUsers: s.size, totalPayout, totalHold }));
    });
    const u2 = onSnapshot(collection(db, 'tasks'), (s) => {
      setStats((prev) => ({ ...prev, totalTasks: s.size }));
    });
    const u3 = onSnapshot(collection(db, 'submissions'), (s) => {
      const subs = s.docs.map((d) => d.data());
      const pending  = subs.filter((s) => s.status === 'pending').length;
      const approved = subs.filter((s) => s.status === 'approved').length;
      const rejected = subs.filter((s) => s.status === 'rejected').length;
      setStats((prev) => ({ ...prev, totalSubs: s.size, pendingSubs: pending, approvedSubs: approved, rejectedSubs: rejected }));
      setLoading(false);
    });
    return () => { u1(); u2(); u3(); };
  }, []);

  const cards = [
    { label: 'Total Users',     value: stats.totalUsers,    icon: Users,        color: 'from-[#7C3AED] to-[#EC4899]', sub: 'registered' },
    { label: 'Active Tasks',    value: stats.totalTasks,    icon: ClipboardList,color: 'from-[#2563EB] to-[#06B6D4]', sub: 'on platform' },
    { label: 'Submissions',     value: stats.totalSubs,     icon: TrendingUp,   color: 'from-[#FF6B4E] to-[#F59E0B]', sub: 'all time' },
    { label: 'Total Payouts',   value: `PKR ${stats.totalPayout}`, icon: Wallet, color: 'from-[#B9E85C] to-[#10B981]', sub: 'approved balance' },
  ];

  const subCards = [
    { label: 'Pending',  value: stats.pendingSubs,  icon: Clock,       color: 'text-yellow-400 bg-yellow-500/10' },
    { label: 'Approved', value: stats.approvedSubs, icon: CheckCircle, color: 'text-green-400 bg-green-500/10' },
    { label: 'Rejected', value: stats.rejectedSubs, icon: XCircle,     color: 'text-red-400 bg-red-500/10' },
  ];

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Analytics</h1>
          <p className="text-white/50 text-sm mt-0.5">Platform performance — live data</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {cards.map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div key={c.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }} whileHover={{ y: -2 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 hover:border-[#EC4899]/20 transition-all">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-xl font-bold text-white">{loading ? '—' : c.value}</p>
                <p className="text-xs text-white/50 mt-0.5">{c.label}</p>
                <p className="text-[10px] text-[#B9E85C] mt-1 font-semibold">{c.sub}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {subCards.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5">
                <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold text-white">{loading ? '—' : s.value}</p>
                <p className="text-xs text-white/50 mt-1">{s.label} Submissions</p>
              </motion.div>
            );
          })}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5">
          <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#EC4899]" /> Balance Overview
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white/5 rounded-xl">
              <p className="text-xs text-white/40 mb-1">Total Approved Balance (All Users)</p>
              <p className="text-xl font-bold text-[#B9E85C]">PKR {stats.totalPayout}</p>
            </div>
            <div className="p-4 bg-white/5 rounded-xl">
              <p className="text-xs text-white/40 mb-1">Total Hold Balance (Pending)</p>
              <p className="text-xl font-bold text-yellow-400">PKR {stats.totalHold}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
