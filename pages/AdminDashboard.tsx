import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { collection, onSnapshot, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import AdminLayout from '../layouts/AdminLayout';
import { ClipboardList, Wallet, ArrowRight, Eye, BarChart3, Users } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, tasks: 0, pending: 0, payouts: 0 });
  const [recentSubs, setRecentSubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real-time tasks count
    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snap) => {
      setStats((prev) => ({ ...prev, tasks: snap.size }));
    });

    // Real-time pending submissions
    const unsubSubs = onSnapshot(
      query(collection(db, 'submissions'), orderBy('submittedAt', 'desc'), limit(20)),
      (snap) => {
        const subs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const pending = subs.filter((s: any) => s.status === 'pending').length;
        const payouts = subs
          .filter((s: any) => s.status === 'approved')
          .reduce((sum: number, s: any) => sum + (s.price || 0), 0);
        setStats((prev) => ({ ...prev, pending, payouts }));
        setRecentSubs(subs.slice(0, 5));
        setLoading(false);
      }
    );

    // Real-time user count
    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setStats((prev) => ({ ...prev, users: snap.size }));
    });

    return () => { unsubTasks(); unsubSubs(); unsubUsers(); };
  }, []);

  const statCards = [
    { label: 'Total Users',    value: stats.users.toString(),       change: 'registered',   icon: Users,         color: 'from-[#7C3AED] to-[#EC4899]' },
    { label: 'Active Tasks',   value: stats.tasks.toString(),       change: 'on platform',  icon: ClipboardList, color: 'from-[#2563EB] to-[#06B6D4]' },
    { label: 'Pending Review', value: stats.pending.toString(),     change: 'need action',  icon: Eye,           color: 'from-[#FF6B4E] to-[#F59E0B]' },
    { label: 'Total Payouts',  value: `PKR ${stats.payouts}`,       change: 'approved',     icon: Wallet,        color: 'from-[#B9E85C] to-[#10B981]' },
  ];

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-white/50 text-sm mt-0.5">Platform overview — real-time</p>
          </div>
          <Link to="/admin/tasks"
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-semibold rounded-2xl text-sm hover:shadow-lg transition-all">
            <ClipboardList className="w-4 h-4" /> Manage Tasks
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {statCards.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }} whileHover={{ y: -2 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 hover:border-[#EC4899]/20 transition-all">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mb-3`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-xl font-bold text-white">{loading ? '—' : s.value}</p>
                <p className="text-xs text-white/50 mt-0.5">{s.label}</p>
                <p className="text-[10px] text-[#B9E85C] mt-1 font-semibold">{s.change}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Recent Submissions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-white">Recent Submissions</h2>
            <Link to="/admin/tasks" className="text-xs text-[#EC4899] hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-2">
              {[1,2,3].map((i) => (
                <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentSubs.length === 0 ? (
            <p className="text-sm text-white/50 text-center py-8">No submissions yet</p>
          ) : (
            <div className="space-y-2">
              {recentSubs.map((sub: any) => (
                <div key={sub.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-white">{sub.userName || sub.userEmail || 'User'}</p>
                    <p className="text-xs text-white/40">{sub.taskTitle} • PKR {sub.price}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    sub.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                    sub.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>{sub.status}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { name: 'Create Task',   path: '/admin/tasks',     icon: ClipboardList, desc: 'Add new tasks' },
            { name: 'Review Work',   path: '/admin/tasks',     icon: Eye,           desc: 'Approve/reject' },
            { name: 'Analytics',     path: '/admin/analytics', icon: BarChart3,     desc: 'View stats' },
          ].map((a) => {
            const Icon = a.icon;
            return (
              <Link key={a.name} to={a.path}
                className="flex items-center gap-3 p-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl hover:border-[#EC4899]/20 transition-all group">
                <Icon className="w-6 h-6 text-white/50 group-hover:text-[#EC4899] transition-colors" />
                <div>
                  <h3 className="text-sm font-semibold text-white">{a.name}</h3>
                  <p className="text-xs text-white/40">{a.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-white/20 ml-auto group-hover:text-[#EC4899] transition-colors" />
              </Link>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}
