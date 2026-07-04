import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { doc, onSnapshot, collection, query, where, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { Wallet, ArrowLeft, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react';
import AdBanner from '../components/ads/AdBanner';

const BANNER_KEY = 'REPLACE_WITH_YOUR_300x250_KEY';

interface EarningRecord {
  id: string;
  task: string;
  amount: number;
  status: 'hold' | 'approved' | 'rejected';
  date: string;
}

export default function EarningsPage() {
  const { user } = useAuth();
  const [balance, setBalance]   = useState({ main: 0, hold: 0 });
  const [earnings, setEarnings] = useState<EarningRecord[]>([]);
  const [filter, setFilter]     = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [loading, setLoading]   = useState(true);

  // Real-time balance from Firestore
  useEffect(() => {
    if (!user?.uid) return;
    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        const d = snap.data();
        setBalance({ main: d.balance || 0, hold: d.holdBalance || 0 });
      }
      setLoading(false);
    });
    return unsub;
  }, [user?.uid]);

  // Earnings from submissions
  useEffect(() => {
    if (!user?.uid) return;
    const qRef = query(
      collection(db, 'submissions'),
      where('userId', '==', user.uid),
      orderBy('submittedAt', 'desc')
    );
    const unsub = onSnapshot(qRef, (snap) => {
      const records: EarningRecord[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id:     d.id,
          task:   data.taskTitle || 'Task',
          amount: data.price || 0,
          status: data.status === 'approved' ? 'approved' : data.status === 'rejected' ? 'rejected' : 'hold',
          date:   data.submittedAt?.toDate?.()?.toISOString() || new Date().toISOString(),
        };
      });
      setEarnings(records);
    });
    return unsub;
  }, [user?.uid]);

  const approvedCount = earnings.filter((e) => e.status === 'approved').length;
  const rejectedCount = earnings.filter((e) => e.status === 'rejected').length;

  const filteredEarnings = earnings.filter((e) => {
    if (filter === 'all') return true;
    const d   = new Date(e.date);
    const now = new Date();
    if (filter === 'today') return d.toDateString() === now.toDateString();
    if (filter === 'week')  { const ago = new Date(); ago.setDate(ago.getDate() - 7); return d >= ago; }
    if (filter === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return true;
  });

  const statusStyle = (s: string) =>
    s === 'approved' ? 'bg-green-500/20 text-green-400' :
    s === 'rejected' ? 'bg-red-500/20 text-red-400' :
    'bg-yellow-500/20 text-yellow-400';

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-4 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-white">My Earnings</h1>
          <p className="text-white/50 mt-1">Track your balance and task history</p>
        </motion.div>

        {/* Balance Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Main Balance',  value: loading ? '—' : `PKR ${balance.main}`,  icon: Wallet,       color: 'text-[#B9E85C]', bg: 'bg-[#B9E85C]/10' },
            { label: 'Hold Balance',  value: loading ? '—' : `PKR ${balance.hold}`,  icon: Clock,        color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
            { label: 'Approved',      value: approvedCount.toString(),                icon: CheckCircle,  color: 'text-green-400',  bg: 'bg-green-500/10' },
            { label: 'Rejected',      value: rejectedCount.toString(),                icon: XCircle,      color: 'text-[#FF6B4E]',  bg: 'bg-[#FF6B4E]/10' },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-4">
                <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center mb-2`}>
                  <Icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-white/50 mt-0.5">{s.label}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Banner Ad */}
        <div className="flex justify-center">
          <AdBanner adKey={BANNER_KEY} width={300} height={250} />
        </div>

        {/* Hold balance notice */}
        {balance.hold > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="bg-yellow-500/5 border border-yellow-500/20 rounded-2xl p-4 flex items-start gap-3">
            <Clock className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-yellow-400">PKR {balance.hold} in Hold</p>
              <p className="text-xs text-white/50 mt-0.5">
                This amount is pending admin review. Once approved, it moves to your main balance.
                Rejected tasks release the hold without payment.
              </p>
            </div>
          </motion.div>
        )}

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap">
          {(['all', 'today', 'week', 'month'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                filter === f ? 'bg-[#B9E85C] text-[#14313C]' : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}>
              {f === 'all' ? 'All Time' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Earnings List */}
        <div className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] overflow-hidden">
          {filteredEarnings.length === 0 ? (
            <div className="p-12 text-center">
              <Wallet className="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p className="text-white/50 text-sm">No earnings yet. Start completing tasks!</p>
              <Link to="/tasks" className="inline-block mt-3 text-sm text-[#B9E85C] hover:underline">Browse Tasks</Link>
            </div>
          ) : (
            filteredEarnings.map((e, i) => (
              <motion.div key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                className="flex items-center justify-between p-4 border-b border-[#C8F5FF]/5 last:border-0">
                <div>
                  <p className="text-sm font-medium text-white">{e.task}</p>
                  <p className="text-xs text-white/40 mt-0.5">{new Date(e.date).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#B9E85C]">PKR {e.amount}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusStyle(e.status)}`}>{e.status}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Withdraw CTA */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-[#B9E85C]/10 to-[#C8F5FF]/10 border border-[#B9E85C]/20 rounded-2xl p-5 flex items-center gap-4">
          <TrendingUp className="w-8 h-8 text-[#B9E85C] flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-bold text-white">Ready to Withdraw?</p>
            <p className="text-xs text-white/50">Minimum withdrawal is PKR 500. Processed within 24–48 hours.</p>
          </div>
          <Link to="/withdraw"
            className="px-4 py-2 bg-[#B9E85C] text-[#14313C] font-bold rounded-xl text-sm hover:shadow-lg transition-all flex-shrink-0">
            Withdraw
          </Link>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
