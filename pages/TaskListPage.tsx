import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import {
  collection, onSnapshot, query, orderBy,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  Search, ArrowRight, DollarSign, Clock, ArrowLeft,
} from 'lucide-react';
import AdBanner from '../components/ads/AdBanner';

const BANNER_KEY = 'REPLACE_WITH_YOUR_300x250_KEY';

const CATEGORIES = ['All', 'Social', 'App', 'Survey', 'Video', 'Website', 'Account Service'];

interface Task {
  id: string;
  title: string;
  price: number;
  category: string;
  difficulty: string;
  description: string;
  proofType: 'text' | 'image' | 'both';
  status: 'active' | 'claimed';
  claimedBy?: string | null;
  submitted?: boolean;
}

export default function TaskListPage() {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [tasks,           setTasks]          = useState<Task[]>([]);
  const [activeCategory,  setActiveCategory] = useState('All');
  const [searchQuery,     setSearchQuery]    = useState('');
  const [loading,         setLoading]        = useState(true);

  // ── Real-time tasks (only active OR claimed by me) ──
  useEffect(() => {
    const q = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Task));
      // Show active tasks + tasks claimed-but-not-yet-submitted by me
      // Once submitted (submitted:true), task vanishes from list for everyone
      // until admin rejects it (submitted → false, status → active)
      const visible = all.filter((t) =>
        (t.status === 'active' && !t.submitted) ||
        (t.status === 'claimed' && t.claimedBy === user?.uid && !t.submitted)
      );
      setTasks(visible);
      setLoading(false);
    });
    return unsub;
  }, [user?.uid]);

  const filtered = tasks.filter((t) => {
    const matchCat    = activeCategory === 'All' || t.category === activeCategory;
    const matchSearch = t.title?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const hasClaimed = tasks.some((t) => t.status === 'claimed' && t.claimedBy === user?.uid);

  const handleClaim = (task: Task) => {
    if (hasClaimed) return;
    navigate(`/tasks/${task.id}`);
  };

  const diffColor = (d: string) => {
    if (d === 'Easy')   return 'bg-green-500/20 text-green-400';
    if (d === 'Hard')   return 'bg-red-500/20 text-red-400';
    return 'bg-yellow-500/20 text-yellow-400';
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-3 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Browse Tasks</h1>
          <p className="text-white/50 text-sm mt-1">Complete tasks and earn rewards</p>
        </motion.div>

        {/* Active task warning */}
        {hasClaimed && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-[#B9E85C]/10 border border-[#B9E85C]/30 rounded-2xl p-4 flex items-center gap-3">
            <Clock className="w-5 h-5 text-[#B9E85C] flex-shrink-0" />
            <p className="text-sm text-[#B9E85C]">You have an active task. Complete or cancel it first to claim another.</p>
            {tasks.filter((t) => t.claimedBy === user?.uid)[0] && (
              <Link to={`/tasks/${tasks.find((t) => t.claimedBy === user?.uid)?.id}`}
                className="ml-auto px-3 py-1.5 bg-[#B9E85C]/20 text-[#B9E85C] rounded-lg text-xs font-semibold flex-shrink-0">
                View Task
              </Link>
            )}
          </motion.div>
        )}

        {/* Search */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#C8F5FF]/40" />
            <input type="text" placeholder="Search tasks..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/30 transition-all text-sm" />
          </div>
        </motion.div>

        {/* Categories */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeCategory === cat ? 'bg-[#B9E85C] text-[#14313C]' : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}>
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Banner Ad between categories and tasks */}
        <div className="flex justify-center">
          <AdBanner adKey={BANNER_KEY} width={300} height={250} />
        </div>

        {/* Task Cards */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1,2,3,4].map((i) => (
              <div key={i} className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 animate-pulse h-40" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-12 text-center">
            <Search className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <p className="text-white/50 text-sm">No tasks available right now.</p>
            <p className="text-white/30 text-xs mt-1">Check back later or contact support.</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map((task, i) => (
              <motion.div key={task.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 hover:border-[#B9E85C]/20 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${diffColor(task.difficulty)}`}>
                    {task.difficulty}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/5 text-white/50">
                    {task.category}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{task.title}</h3>
                <p className="text-xs text-white/50 mb-4 line-clamp-2">{task.description}</p>

                {/* Approval info */}
                <p className="text-[10px] text-[#B9E85C]/70 mb-3 italic">
                  ⏱ Reward delivered within 1–6 hours of submission
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-white/40">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-[#B9E85C]" /> PKR {task.price}
                    </span>
                  </div>
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => handleClaim(task)}
                    disabled={hasClaimed && task.claimedBy !== user?.uid}
                    className={`flex items-center gap-1 px-3 py-2 font-semibold rounded-xl text-xs transition-all ${
                      task.claimedBy === user?.uid
                        ? 'bg-[#B9E85C] text-[#14313C] hover:shadow-lg hover:shadow-[#B9E85C]/20'
                        : hasClaimed
                        ? 'bg-white/5 text-white/30 cursor-not-allowed'
                        : 'bg-[#B9E85C] text-[#14313C] hover:shadow-lg hover:shadow-[#B9E85C]/20'
                    }`}>
                    {task.claimedBy === user?.uid ? 'Continue' : 'Claim'}
                    <ArrowRight className="w-3 h-3" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
