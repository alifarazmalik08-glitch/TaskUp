import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import {
  collection, query, orderBy, onSnapshot, doc, writeBatch, getDocs,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { ArrowLeft, Bell, CheckCircle, AlertCircle, Info, CheckCheck } from 'lucide-react';

const ICONS: Record<string, any> = {
  success: CheckCircle,
  error:   AlertCircle,
  info:    Info,
  warning: AlertCircle,
};

const COLORS: Record<string, string> = {
  success: 'text-green-400 bg-green-500/20',
  error:   'text-red-400 bg-red-500/20',
  info:    'text-blue-400 bg-blue-500/20',
  warning: 'text-yellow-400 bg-yellow-500/20',
};

interface FirestoreNotif {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  read: boolean;
  createdAt?: any;
}

export default function NotificationPage() {
  const { user, notifications: localNotifs, markRead, markAllRead } = useAuth();
  const [firestoreNotifs, setFirestoreNotifs] = useState<FirestoreNotif[]>([]);

  // Real-time Firestore notifications
  useEffect(() => {
    if (!user?.uid) return;
    const unsub = onSnapshot(
      query(collection(db, 'users', user.uid, 'notifications'), orderBy('createdAt', 'desc')),
      (snap) => setFirestoreNotifs(snap.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreNotif)))
    );
    return unsub;
  }, [user?.uid]);

  const handleMarkFirestoreRead = async (notifId: string) => {
    if (!user?.uid) return;
    try {
      const { updateDoc } = await import('firebase/firestore');
      await updateDoc(doc(db, 'users', user.uid, 'notifications', notifId), { read: true });
    } catch { /* ignore */ }
  };

  const handleMarkAllFirestoreRead = async () => {
    if (!user?.uid) return;
    const unread = firestoreNotifs.filter((n) => !n.read);
    if (!unread.length) return;
    const batch = writeBatch(db);
    unread.forEach((n) => batch.update(doc(db, 'users', user.uid, 'notifications', n.id), { read: true }));
    await batch.commit().catch(() => {});
    markAllRead();
  };

  // Merge + deduplicate (prefer Firestore, then local)
  const allNotifs: Array<FirestoreNotif & { source: 'firestore' | 'local' }> = [
    ...firestoreNotifs.map((n) => ({ ...n, source: 'firestore' as const })),
    ...localNotifs
      .filter((ln) => !firestoreNotifs.some((fn) => fn.title === ln.title && fn.message === ln.message))
      .map((ln) => ({
        id: ln.id, title: ln.title, message: ln.message,
        type: ln.type, read: !!ln.read,
        createdAt: { toDate: () => new Date(ln.createdAt) },
        source: 'local' as const,
      })),
  ];

  const unreadCount = allNotifs.filter((n) => !n.read).length;

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between gap-4">
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-4 text-sm">
              <ArrowLeft className="w-4 h-4" /> Back
            </Link>
            <h1 className="text-3xl font-bold text-white">Notifications</h1>
            <p className="text-white/50 mt-1 text-sm">
              {unreadCount > 0 ? <span className="text-[#B9E85C] font-semibold">{unreadCount} unread</span> : 'All caught up!'}
            </p>
          </div>
          {allNotifs.length > 0 && (
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={handleMarkAllFirestoreRead}
              className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 bg-white/5 text-white/70 rounded-xl hover:bg-white/10 transition-colors text-sm mt-10">
              <CheckCheck className="w-4 h-4" /> Mark All Read
            </motion.button>
          )}
        </motion.div>

        <div className="space-y-2">
          {allNotifs.length === 0 ? (
            <div className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-12 text-center">
              <Bell className="w-12 h-12 text-white/20 mx-auto mb-3" />
              <p className="text-white/50 text-sm">No notifications yet</p>
              <p className="text-white/30 text-xs mt-1">Task approvals, rejections, and announcements will appear here</p>
            </div>
          ) : (
            allNotifs.map((n, i) => {
              const Icon = ICONS[n.type] || Info;
              return (
                <motion.div key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => { markRead(n.id); handleMarkFirestoreRead(n.id); }}
                  className={`flex items-start gap-4 p-4 rounded-2xl border cursor-pointer transition-all ${
                    n.read ? 'bg-white/[0.02] border-[#C8F5FF]/5' : 'bg-white/5 border-[#C8F5FF]/10'
                  }`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${COLORS[n.type] || COLORS.info}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-semibold ${n.read ? 'text-white/50' : 'text-white'}`}>{n.title}</p>
                      {!n.read && <span className="w-2 h-2 bg-[#B9E85C] rounded-full flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-white/40 mt-0.5">{n.message}</p>
                    <p className="text-xs text-white/20 mt-1">
                      {n.createdAt?.toDate ? new Date(n.createdAt.toDate()).toLocaleString() : ''}
                    </p>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
