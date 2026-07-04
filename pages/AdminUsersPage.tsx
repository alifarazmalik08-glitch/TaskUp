import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  collection, onSnapshot, query, orderBy, doc, updateDoc, increment, getDocs,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import AdminLayout from '../layouts/AdminLayout';
import { Search, Users, Wallet, Plus, CheckCircle, X } from 'lucide-react';

interface UserDoc {
  id: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  email?: string;
  balance?: number;
  holdBalance?: number;
  tasksCompleted?: number;
  referralCode?: string;
  createdAt?: any;
}

export default function AdminUsersPage() {
  const [users,   setUsers]   = useState<UserDoc[]>([]);
  const [search,  setSearch]  = useState('');
  const [loading, setLoading] = useState(true);
  const [balModal, setBalModal] = useState<{ user: UserDoc; amount: string } | null>(null);
  const [saving,  setSaving]  = useState(false);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    let mounted = true;

    // ✅ BUG FIX: Await admin UIDs BEFORE subscribing to users so the first
    // snapshot is always filtered correctly (no race condition).
    // Admin accounts create a users/ doc via signup(), so without this filter
    // the logged-in admin shows up in the user list.
    getDocs(collection(db, 'admins'))
      .then((adminSnap) => {
        if (!mounted) return;
        const adminSet = new Set(adminSnap.docs.map((d) => d.id));

        unsub = onSnapshot(
          query(collection(db, 'users'), orderBy('createdAt', 'desc')),
          (snap) => {
            if (!mounted) return;
            const allUsers = snap.docs.map((d) => ({ id: d.id, ...d.data() } as UserDoc));
            // Exclude admin accounts from the list
            setUsers(allUsers.filter((u) => !adminSet.has(u.id)));
            setLoading(false);
          }
        );
      })
      .catch(() => {
        if (!mounted) return;
        // If admins fetch fails, still show users (graceful degradation)
        unsub = onSnapshot(
          query(collection(db, 'users'), orderBy('createdAt', 'desc')),
          (snap) => {
            if (!mounted) return;
            setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() } as UserDoc)));
            setLoading(false);
          }
        );
      });

    return () => {
      mounted = false;
      unsub?.();
    };
  }, []);

  const handleAddBalance = async () => {
    if (!balModal || !balModal.amount) return;
    const amount = Number(balModal.amount);
    if (isNaN(amount) || amount <= 0) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', balModal.user.id), { balance: increment(amount) });
      // Save notification
      const { addDoc, serverTimestamp } = await import('firebase/firestore');
      await addDoc(collection(db, 'users', balModal.user.id, 'notifications'), {
        title:   '💰 Balance Added',
        message: `Admin added PKR ${amount} to your main balance.`,
        type:    'success',
        read:    false,
        createdAt: serverTimestamp(),
      });
      setBalModal(null);
    } catch { /* ignore */ }
    setSaving(false);
  };

  const filtered = users.filter((u) => {
    const name  = `${u.firstName || ''} ${u.lastName || ''} ${u.displayName || ''}`.toLowerCase();
    const email = (u.email || '').toLowerCase();
    const s     = search.toLowerCase();
    return name.includes(s) || email.includes(s);
  });

  const getName = (u: UserDoc) =>
    u.firstName ? `${u.firstName}${u.lastName ? ' ' + u.lastName : ''}` : u.displayName || u.email || 'User';

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Users</h1>
            <p className="text-white/50 text-sm mt-0.5">{users.length} registered users</p>
          </div>
        </motion.div>

        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
          <input type="text" placeholder="Search by name or email..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/30 text-sm" />
        </div>

        {loading ? (
          <div className="space-y-2">{[1,2,3,4].map((i) => (
            <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse" />
          ))}</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-10 text-center">
            <Users className="w-10 h-10 text-white/20 mx-auto mb-2" />
            <p className="text-white/50 text-sm">No users found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((u, i) => (
              <motion.div key={u.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-4 hover:border-[#EC4899]/20 transition-all">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {getName(u)[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white">{getName(u)}</p>
                      {u.referralCode && (
                        <span className="text-[10px] font-mono text-[#B9E85C]/70 bg-[#B9E85C]/10 px-1.5 py-0.5 rounded">{u.referralCode}</span>
                      )}
                    </div>
                    <p className="text-xs text-white/40 truncate">{u.email}</p>
                  </div>
                  <div className="text-right flex-shrink-0 mr-2">
                    <p className="text-sm font-bold text-[#B9E85C]">PKR {u.balance || 0}</p>
                    <p className="text-xs text-white/40">Hold: PKR {u.holdBalance || 0}</p>
                    <p className="text-xs text-white/30">Tasks: {u.tasksCompleted || 0}</p>
                  </div>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => setBalModal({ user: u, amount: '' })}
                    className="p-2 rounded-xl bg-[#B9E85C]/20 text-[#B9E85C] hover:bg-[#B9E85C]/30 transition-colors flex-shrink-0">
                    <Plus className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Add Balance Modal */}
        {balModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            onClick={() => setBalModal(null)}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-sm bg-[#0D1F26] border border-[#C8F5FF]/10 rounded-[24px] p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Add Balance</h3>
                <button onClick={() => setBalModal(null)} className="p-2 rounded-xl hover:bg-white/10">
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl mb-4">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#EC4899] flex items-center justify-center text-white font-bold text-sm">
                  {getName(balModal.user)[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{getName(balModal.user)}</p>
                  <p className="text-xs text-white/40">Current: PKR {balModal.user.balance || 0}</p>
                </div>
              </div>
              <div className="relative mb-4">
                <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#B9E85C]/60" />
                <input type="number" placeholder="Amount (PKR)" min={1}
                  value={balModal.amount}
                  onChange={(e) => setBalModal({ ...balModal, amount: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={handleAddBalance} disabled={saving}
                className="w-full py-3 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm disabled:opacity-50">
                {saving ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <><CheckCircle className="w-4 h-4" /> Add PKR {balModal.amount || '0'}</>
                )}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </AdminLayout>
  );
}
