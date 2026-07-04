import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  collection, query, orderBy, onSnapshot, doc, updateDoc,
  getDoc, increment, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import AdminLayout from '../layouts/AdminLayout';
import {
  Wallet, CheckCircle, XCircle, Clock, Search, Filter,
  Building2, Smartphone, Bitcoin,
} from 'lucide-react';

interface Withdrawal {
  id: string;
  userId: string;
  userEmail: string;
  method: string;
  amount: number;
  detail: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: any;
  processedAt?: any;
  note?: string;
}

const methodIcon = (m: string) => {
  if (m === 'bank') return <Building2 className="w-4 h-4" />;
  if (m === 'crypto' || m === 'binance') return <Bitcoin className="w-4 h-4" />;
  return <Smartphone className="w-4 h-4" />;
};

const statusColors = {
  pending:  'bg-yellow-500/20 text-yellow-400 border-yellow-500/20',
  approved: 'bg-green-500/20 text-green-400 border-green-500/20',
  rejected: 'bg-red-500/20 text-red-400 border-red-500/20',
};

export default function AdminWithdrawPage() {
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [noteMap, setNoteMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const q = query(collection(db, 'withdrawals'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      setWithdrawals(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Withdrawal)));
      setLoading(false);
    });
  }, []);

  const handleApprove = async (w: Withdrawal) => {
    if (processing) return;
    setProcessing(w.id);
    try {
      await updateDoc(doc(db, 'withdrawals', w.id), {
        status: 'approved',
        processedAt: serverTimestamp(),
        note: noteMap[w.id] || '',
      });
      // Also update user's totalWithdrawn
      const userRef = doc(db, 'users', w.userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        await updateDoc(userRef, {
          totalWithdrawn: increment(w.amount),
        });
      }
    } catch (e) {
      console.error('Approve error', e);
    }
    setProcessing(null);
  };

  const handleReject = async (w: Withdrawal) => {
    if (processing) return;
    setProcessing(w.id);
    try {
      await updateDoc(doc(db, 'withdrawals', w.id), {
        status: 'rejected',
        processedAt: serverTimestamp(),
        note: noteMap[w.id] || '',
      });
      // Refund balance
      const userRef = doc(db, 'users', w.userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        await updateDoc(userRef, {
          balance: increment(w.amount),
        });
      }
    } catch (e) {
      console.error('Reject error', e);
    }
    setProcessing(null);
  };

  const filtered = withdrawals.filter((w) => {
    const matchFilter = filter === 'all' || w.status === filter;
    const matchSearch = !search ||
      w.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      w.detail.toLowerCase().includes(search.toLowerCase()) ||
      w.method.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const pendingCount  = withdrawals.filter((w) => w.status === 'pending').length;
  const approvedTotal = withdrawals.filter((w) => w.status === 'approved').reduce((s, w) => s + w.amount, 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Withdrawal Requests</h1>
          <p className="text-white/50 text-sm mt-1">Review and process user withdrawal requests</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Pending',       value: pendingCount,           color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
            { label: 'Total Approved (PKR)', value: approvedTotal.toLocaleString(), color: 'text-green-400', bg: 'bg-green-500/10' },
            { label: 'Total Requests', value: withdrawals.length,    color: 'text-[#C8F5FF]',  bg: 'bg-[#C8F5FF]/10' },
          ].map((s) => (
            <div key={s.label} className={`${s.bg} border border-white/5 rounded-2xl p-4`}>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-white/50 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              placeholder="Search by email, method, details…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/30 text-sm"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                  filter === f ? 'bg-[#EC4899] text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'
                }`}>
                {f}
                {f === 'pending' && pendingCount > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 bg-white/20 rounded-full text-[10px]">{pendingCount}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Table / List */}
        {loading ? (
          <div className="flex justify-center py-16">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-8 h-8 border-2 border-[#EC4899] border-t-transparent rounded-full" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-12 text-center">
            <Wallet className="w-10 h-10 text-white/20 mx-auto mb-3" />
            <p className="text-white/40 text-sm">No {filter === 'all' ? '' : filter} withdrawal requests</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filtered.map((w, i) => (
                <motion.div key={w.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }} transition={{ delay: i * 0.03 }}
                  className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-wrap gap-3 items-start justify-between">
                    {/* Left Info */}
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-white/70 text-xs">
                          {methodIcon(w.method)}
                          <span className="capitalize">{w.method}</span>
                        </div>
                        <span className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${statusColors[w.status]}`}>
                          {w.status}
                        </span>
                      </div>
                      <p className="text-lg font-bold text-[#B9E85C]">PKR {w.amount.toLocaleString()}</p>
                      <p className="text-sm text-white/70 truncate">{w.userEmail}</p>
                      <p className="text-xs text-white/40 break-all">{w.detail}</p>
                      {w.createdAt && (
                        <p className="text-[11px] text-white/25">
                          Requested: {w.createdAt.toDate?.()?.toLocaleString('en-PK') || '—'}
                        </p>
                      )}
                      {w.note && (
                        <p className="text-xs text-[#EC4899]/70 italic">Note: {w.note}</p>
                      )}
                    </div>

                    {/* Actions */}
                    {w.status === 'pending' && (
                      <div className="flex flex-col gap-2 min-w-[180px]">
                        <input
                          type="text"
                          placeholder="Optional note…"
                          value={noteMap[w.id] || ''}
                          onChange={(e) => setNoteMap((prev) => ({ ...prev, [w.id]: e.target.value }))}
                          className="w-full px-3 py-2 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white text-xs placeholder-white/30 focus:outline-none focus:border-[#EC4899]/30"
                        />
                        <div className="flex gap-2">
                          <motion.button
                            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                            onClick={() => handleApprove(w)}
                            disabled={processing === w.id}
                            className="flex-1 py-2 bg-green-500/20 text-green-400 border border-green-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-green-500/30 transition-colors disabled:opacity-40">
                            {processing === w.id ? (
                              <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                                className="w-3.5 h-3.5 border-2 border-green-400 border-t-transparent rounded-full" />
                            ) : (
                              <><CheckCircle className="w-3.5 h-3.5" /> Approve</>
                            )}
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                            onClick={() => handleReject(w)}
                            disabled={processing === w.id}
                            className="flex-1 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-red-500/30 transition-colors disabled:opacity-40">
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </motion.button>
                        </div>
                      </div>
                    )}

                    {w.status !== 'pending' && (
                      <div className="text-right">
                        {w.processedAt && (
                          <p className="text-[11px] text-white/25">
                            Processed: {w.processedAt.toDate?.()?.toLocaleString('en-PK') || '—'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
