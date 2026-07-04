import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import AdminLayout from '../layouts/AdminLayout';
import {
  Plus, Edit3, Trash2, CheckCircle, XCircle, Search, X, Copy,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type ProofType = 'text' | 'image' | 'both';
type Category  = 'Social' | 'App' | 'Video' | 'Survey' | 'Website' | 'Account Service';
type Difficulty = 'Easy' | 'Medium' | 'Hard';

interface Task {
  id: string;
  title: string;
  description: string;
  price: number;
  category: Category;
  difficulty: Difficulty;
  proofType: ProofType;
  accountService?: AccountServiceFields;
  status: 'active' | 'claimed';
  claimedBy?: string | null;
  createdAt?: any;
}

interface AccountServiceFields {
  firstName: string;
  secondName: string;
  gmail: string;
  password: string;
}

interface Submission {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  taskId: string;
  taskTitle: string;
  price: number;
  proofType: string;
  textProof?: string;
  imageProof?: string | null;
  accountService?: AccountServiceFields | null;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt?: any;
}

const CATEGORIES: Category[] = ['Social', 'App', 'Video', 'Survey', 'Website', 'Account Service'];
const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

const defaultForm = (): Partial<Task> => ({
  title: '', description: '', price: 50, category: 'Social',
  difficulty: 'Easy', proofType: 'text', status: 'active',
  accountService: { firstName: '', secondName: '', gmail: '', password: '' },
});

// ─── Save user notification to Firestore ──────────────────────────────────────
async function saveUserNotification(userId: string, data: {
  title: string; message: string; type: 'success' | 'error' | 'info' | 'warning';
}) {
  try {
    await addDoc(collection(db, 'users', userId, 'notifications'), {
      ...data, read: false, createdAt: serverTimestamp(),
    });
  } catch { /* ignore */ }
}

export default function AdminTaskManage() {
  const [tasks,       setTasks]       = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [activeTab,   setActiveTab]   = useState<'tasks' | 'submissions'>('tasks');
  const [showForm,    setShowForm]    = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [form,        setForm]        = useState<Partial<Task>>(defaultForm());
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  // ── Real-time listeners ──
  useEffect(() => {
    const unsubTasks = onSnapshot(
      query(collection(db, 'tasks'), orderBy('createdAt', 'desc')),
      (snap) => setTasks(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Task)))
    );
    const unsubSubs = onSnapshot(
      query(collection(db, 'submissions'), orderBy('submittedAt', 'desc')),
      (snap) => setSubmissions(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Submission)))
    );
    return () => { unsubTasks(); unsubSubs(); };
  }, []);

  const openCreate = () => { setEditingTask(null); setForm(defaultForm()); setShowForm(true); };
  const openEdit   = (t: Task) => { setEditingTask(t); setForm({ ...t }); setShowForm(true); };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return;
    await deleteDoc(doc(db, 'tasks', id));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      title:       form.title || '',
      description: form.description || '',
      price:       Number(form.price) || 0,
      category:    form.category || 'Social',
      difficulty:  form.difficulty || 'Easy',
      proofType:   form.proofType || 'text',
      status:      'active',
      claimedBy:   null,
    };
    if (form.category === 'Account Service' && form.accountService) {
      payload.accountService = {
        firstName:  form.accountService.firstName || '',
        secondName: form.accountService.secondName || '',
        gmail:      (form.accountService.gmail || '').replace('@gmail.com', ''),
        password:   form.accountService.password || '',
      };
    } else {
      payload.accountService = null;
    }

    if (editingTask) {
      await updateDoc(doc(db, 'tasks', editingTask.id), payload);
    } else {
      payload.createdAt = serverTimestamp();
      await addDoc(collection(db, 'tasks'), payload);
    }
    setShowForm(false);
  };

  const handleSubmissionAction = async (sub: Submission, action: 'approved' | 'rejected') => {
    setLoadingAction(sub.id + action);
    try {
      // ✅ BUG FIX: Do NOT update status before the transaction.
      // The first updateDoc was changing status from 'pending' → action,
      // so the transaction's `status !== 'pending'` check always threw.
      // Now we only update inside the atomic transaction below.

      const { runTransaction } = await import('firebase/firestore');
      const userRef = doc(db, 'users', sub.userId);
      const subRef  = doc(db, 'submissions', sub.id);

      if (action === 'approved') {
        // Atomic: check pending → approved, move hold → main balance
        await runTransaction(db, async (tx) => {
          const subSnap  = await tx.get(subRef);
          const userSnap = await tx.get(userRef);
          if (!subSnap.exists()) throw new Error('Submission not found');
          if (subSnap.data().status !== 'pending') throw new Error('Already processed');
          tx.update(subRef, { status: 'approved' });
          if (userSnap.exists()) {
            const d = userSnap.data();
            tx.update(userRef, {
              holdBalance:    Math.max(0, (d.holdBalance || 0) - sub.price),
              balance:        (d.balance || 0) + sub.price,
              tasksCompleted: (d.tasksCompleted || 0) + 1,
            });
          }
        });
        // Permanently delete task
        deleteDoc(doc(db, 'tasks', sub.taskId)).catch(() => {});
        await saveUserNotification(sub.userId, {
          title:   '✅ Task Approved!',
          message: `"${sub.taskTitle}" approved. PKR ${sub.price} added to your balance.`,
          type:    'success',
        });
      } else {
        // Atomic: check pending → rejected, release hold
        await runTransaction(db, async (tx) => {
          const subSnap  = await tx.get(subRef);
          const userSnap = await tx.get(userRef);
          if (!subSnap.exists()) throw new Error('Submission not found');
          if (subSnap.data().status !== 'pending') throw new Error('Already processed');
          tx.update(subRef, { status: 'rejected' });
          if (userSnap.exists()) {
            const d = userSnap.data();
            tx.update(userRef, { holdBalance: Math.max(0, (d.holdBalance || 0) - sub.price) });
          }
        });
        // Put task back as active
        updateDoc(doc(db, 'tasks', sub.taskId), { status: 'active', claimedBy: null, submitted: false }).catch(() => {});
        await saveUserNotification(sub.userId, {
          title:   '❌ Task Rejected',
          message: `"${sub.taskTitle}" was rejected. The task is available again.`,
          type:    'error',
        });
      }
    } catch (err) {
      console.error(err);
    }
    setLoadingAction(null);
  };

  const filteredTasks = tasks.filter((t) =>
    t.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const pendingCount = submissions.filter((s) => s.status === 'pending').length;

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Task Management</h1>
            <p className="text-white/50 text-sm mt-0.5">Create, edit, and review submissions — Firebase powered</p>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={openCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-semibold rounded-2xl text-sm hover:shadow-lg transition-all">
            <Plus className="w-4 h-4" /> Create Task
          </motion.button>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1.5 bg-white/5 rounded-xl p-1 w-fit">
          {(['tasks', 'submissions'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${activeTab === tab ? 'bg-[#EC4899] text-white' : 'text-white/50 hover:text-white'}`}>
              {tab}
              {tab === 'submissions' && pendingCount > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 bg-[#FF6B4E] text-white text-[10px] rounded-full">{pendingCount}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C8F5FF]/40" />
              <input type="text" placeholder="Search tasks..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/30 text-sm" />
            </div>

            {filteredTasks.length === 0 ? (
              <div className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-10 text-center">
                <p className="text-white/50 text-sm">No tasks yet. Click "Create Task" to add one.</p>
              </div>
            ) : filteredTasks.map((task) => (
              <motion.div key={task.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 hover:border-[#EC4899]/20 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-white">{task.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${task.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{task.status}</span>
                      {task.category === 'Account Service' && <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EC4899]/20 text-[#EC4899]">Account Service</span>}
                    </div>
                    <p className="text-xs text-white/50 mb-2 line-clamp-2">{task.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-white/40">
                      <span className="text-[#B9E85C] font-semibold">PKR {task.price}</span>
                      <span>{task.difficulty}</span>
                      <span className="px-1.5 py-0.5 bg-white/5 rounded">{task.category}</span>
                      <span className="px-1.5 py-0.5 bg-white/5 rounded">{task.proofType}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={() => openEdit(task)}
                      className="p-2 rounded-lg bg-[#2563EB]/20 text-[#2563EB] hover:bg-[#2563EB]/30 transition-colors">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(task.id)}
                      className="p-2 rounded-lg bg-[#FF6B4E]/20 text-[#FF6B4E] hover:bg-[#FF6B4E]/30 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Submissions Tab */}
        {activeTab === 'submissions' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            {submissions.length === 0 ? (
              <div className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-10 text-center">
                <p className="text-white/50 text-sm">No submissions yet.</p>
              </div>
            ) : submissions.map((sub) => (
              <motion.div key={sub.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-white">{sub.userName || sub.userEmail || 'User'}</p>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        sub.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                        sub.status === 'rejected'  ? 'bg-red-500/20 text-red-400' :
                        'bg-yellow-500/20 text-yellow-400'}`}>{sub.status}</span>
                    </div>
                    <p className="text-xs text-white/40">{sub.taskTitle} • PKR {sub.price}</p>
                    <p className="text-xs text-white/30 mt-0.5">{sub.userEmail}</p>
                  </div>
                  {sub.status === 'pending' && (
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button onClick={() => handleSubmissionAction(sub, 'approved')}
                        disabled={loadingAction === sub.id + 'approved'}
                        className="flex items-center gap-1 px-3 py-2 bg-green-500/20 text-green-400 rounded-lg text-xs font-semibold hover:bg-green-500/30 transition-colors disabled:opacity-50">
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => handleSubmissionAction(sub, 'rejected')}
                        disabled={loadingAction === sub.id + 'rejected'}
                        className="flex items-center gap-1 px-3 py-2 bg-red-500/20 text-red-400 rounded-lg text-xs font-semibold hover:bg-red-500/30 transition-colors disabled:opacity-50">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                </div>
                {/* Account Service credentials used by the user */}
                {sub.accountService && (
                  <div className="mb-3 border border-[#EC4899]/20 bg-[#EC4899]/5 rounded-xl p-3 space-y-1.5">
                    <p className="text-[10px] font-semibold text-[#EC4899] mb-2 flex items-center gap-1">
                      <Copy className="w-3 h-3" /> Account Used for This Task
                    </p>
                    {sub.accountService.firstName && (
                      <div className="flex justify-between text-xs">
                        <span className="text-white/40">First Name</span>
                        <span className="text-white font-mono">{sub.accountService.firstName}</span>
                      </div>
                    )}
                    {sub.accountService.secondName && (
                      <div className="flex justify-between text-xs">
                        <span className="text-white/40">Second Name</span>
                        <span className="text-white font-mono">{sub.accountService.secondName}</span>
                      </div>
                    )}
                    {sub.accountService.gmail && (
                      <div className="flex justify-between text-xs">
                        <span className="text-white/40">Gmail</span>
                        <span className="text-white font-mono">{sub.accountService.gmail}@gmail.com</span>
                      </div>
                    )}
                    {sub.accountService.password && (
                      <div className="flex justify-between text-xs">
                        <span className="text-white/40">Password</span>
                        <span className="text-white font-mono">{sub.accountService.password}</span>
                      </div>
                    )}
                  </div>
                )}
                {/* Text proof */}
                {sub.textProof && (
                  <div className="mb-2">
                    <p className="text-[10px] text-white/30 mb-1">Text Proof</p>
                    <p className="text-xs text-white/60 bg-white/5 rounded-xl p-3">{sub.textProof}</p>
                  </div>
                )}
                {/* Image proof */}
                {sub.imageProof && (
                  <div>
                    <p className="text-[10px] text-white/30 mb-1">Screenshot Proof</p>
                    <img src={sub.imageProof} alt="Proof" className="max-h-48 rounded-xl border border-[#C8F5FF]/10" />
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Create / Edit Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              onClick={() => setShowForm(false)}>
              <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
              <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                onClick={(e) => e.stopPropagation()}
                className="relative z-10 w-full max-w-lg bg-[#0D1F26] border border-[#C8F5FF]/10 rounded-[24px] p-6 max-h-[90vh] overflow-y-auto"
                style={{ scrollbarWidth: 'none' }}>

                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold text-white">{editingTask ? 'Edit Task' : 'Create Task'}</h2>
                  <button onClick={() => setShowForm(false)} className="p-2 rounded-xl hover:bg-white/10">
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>

                <form onSubmit={handleSave} className="space-y-3">
                  {/* Title */}
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1.5">Title *</label>
                    <input type="text" required value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/30 text-sm"
                      placeholder="Task title" />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1.5">Description</label>
                    <textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-[#EC4899]/30 text-sm min-h-[70px] resize-none"
                      placeholder="Describe the task..." />
                  </div>

                  {/* Price + Category */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-white/70 mb-1.5">Price (PKR) *</label>
                      <input type="number" required min={1} value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                        className="w-full px-4 py-2.5 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white focus:outline-none focus:border-[#EC4899]/30 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/70 mb-1.5">Category</label>
                      <select value={form.category || 'Social'} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                        className="w-full px-4 py-2.5 bg-[#0D1F26] border border-[#C8F5FF]/10 rounded-xl text-white focus:outline-none focus:border-[#EC4899]/30 text-sm appearance-none">
                        {CATEGORIES.map((c) => <option key={c} value={c} className="bg-[#0D1F26]">{c}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Difficulty */}
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1.5">Difficulty</label>
                    <div className="flex gap-2">
                      {DIFFICULTIES.map((d) => (
                        <button key={d} type="button" onClick={() => setForm({ ...form, difficulty: d })}
                          className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${form.difficulty === d ? 'bg-[#EC4899] text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Proof Type */}
                  <div>
                    <label className="block text-xs font-medium text-white/70 mb-1.5">Proof Required</label>
                    <div className="flex gap-2">
                      {(['text', 'image', 'both'] as ProofType[]).map((pt) => (
                        <button key={pt} type="button" onClick={() => setForm({ ...form, proofType: pt })}
                          className={`flex-1 py-2 rounded-xl text-xs font-medium capitalize transition-all ${form.proofType === pt ? 'bg-[#EC4899] text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
                          {pt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Account Service Fields */}
                  {form.category === 'Account Service' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                      className="border border-[#EC4899]/20 rounded-2xl p-4 space-y-3 bg-[#EC4899]/5">
                      <p className="text-xs font-semibold text-[#EC4899]">Account Service Fields (user will fill these)</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs text-white/50 mb-1">First Name (label)</label>
                          <input type="text" value={form.accountService?.firstName || ''} placeholder="e.g. First Name"
                            onChange={(e) => setForm({ ...form, accountService: { ...form.accountService!, firstName: e.target.value } })}
                            className="w-full px-3 py-2 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white text-xs focus:outline-none focus:border-[#EC4899]/30" />
                        </div>
                        <div>
                          <label className="block text-xs text-white/50 mb-1">Second Name (optional label)</label>
                          <input type="text" value={form.accountService?.secondName || ''} placeholder="e.g. Last Name (optional)"
                            onChange={(e) => setForm({ ...form, accountService: { ...form.accountService!, secondName: e.target.value } })}
                            className="w-full px-3 py-2 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white text-xs focus:outline-none focus:border-[#EC4899]/30" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-white/50 mb-1">Gmail (prefix only — @gmail.com auto added)</label>
                        <div className="flex items-center bg-white/5 border border-[#C8F5FF]/10 rounded-xl overflow-hidden">
                          <input type="text" value={form.accountService?.gmail || ''} placeholder="username"
                            onChange={(e) => setForm({ ...form, accountService: { ...form.accountService!, gmail: e.target.value.replace('@gmail.com', '') } })}
                            className="flex-1 px-3 py-2 bg-transparent text-white text-xs focus:outline-none" />
                          <span className="px-3 text-xs text-white/30 border-l border-[#C8F5FF]/10">@gmail.com</span>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-white/50 mb-1">Password (to be provided by admin)</label>
                        <input type="text" value={form.accountService?.password || ''} placeholder="Password for account"
                          onChange={(e) => setForm({ ...form, accountService: { ...form.accountService!, password: e.target.value } })}
                          className="w-full px-3 py-2 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white text-xs focus:outline-none focus:border-[#EC4899]/30" />
                      </div>
                    </motion.div>
                  )}

                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                    className="w-full py-3 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg transition-all text-sm mt-2">
                    <CheckCircle className="w-4 h-4" /> {editingTask ? 'Update' : 'Create'} Task
                  </motion.button>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AdminLayout>
  );
}
