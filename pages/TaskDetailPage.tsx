import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import {
  doc, getDoc, updateDoc, addDoc, collection, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  ArrowLeft, Star, Upload, Image, Type, CheckCircle, XCircle, Copy, Check, Info,
} from 'lucide-react';

interface AccountServiceFields {
  firstName: string;
  secondName: string;
  gmail: string;
  password: string;
}

interface Task {
  id: string;
  title: string;
  price: number;
  category: string;
  difficulty: string;
  description: string;
  proofType: 'text' | 'image' | 'both';
  status: string;
  claimedBy?: string | null;
  accountService?: AccountServiceFields | null;
}

function CopyField({ label, value, isGmail }: { label: string; value: string; isGmail?: boolean }) {
  const [copied, setCopied] = useState(false);
  const displayVal  = isGmail ? `${value}@gmail.com` : value;
  const copyVal     = isGmail ? value : value; // for gmail copy only the prefix

  const handleCopy = () => {
    navigator.clipboard.writeText(copyVal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!value) return null;
  return (
    <div className="flex items-center justify-between gap-3 p-3 bg-white/5 rounded-xl border border-[#C8F5FF]/10">
      <div className="min-w-0">
        <p className="text-[10px] text-white/40 font-medium mb-0.5">{label}</p>
        <p className="text-sm text-white font-mono truncate">{displayVal}</p>
      </div>
      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={handleCopy}
        className={`p-2 rounded-lg flex-shrink-0 transition-colors ${copied ? 'bg-[#B9E85C]/20 text-[#B9E85C]' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      </motion.button>
    </div>
  );
}

export default function TaskDetailPage() {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const { user, addNotification } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [task,       setTask]       = useState<Task | null>(null);
  const [loadingTask, setLoadingTask] = useState(true);
  const [textProof,  setTextProof]  = useState('');
  const [imageProof, setImageProof] = useState<string | null>(null);
  const [submitted,  setSubmitted]  = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showCancel1, setShowCancel1] = useState(false);
  const [showCancel2, setShowCancel2] = useState(false);

  // ── Load task (with transaction-safe claim) ──
  useEffect(() => {
    if (!id || !user?.uid) return;
    import('firebase/firestore').then(({ runTransaction }) => {
      runTransaction(db, async (tx) => {
        const taskRef  = doc(db, 'tasks', id);
        const taskSnap = await tx.get(taskRef);
        if (!taskSnap.exists()) return null;
        const t = { id: taskSnap.id, ...taskSnap.data() } as Task;
        if (t.status === 'claimed' && t.claimedBy !== user.uid) return 'taken';
        if (t.status === 'active') {
          tx.update(taskRef, { status: 'claimed', claimedBy: user.uid });
          return { ...t, status: 'claimed' as const, claimedBy: user.uid };
        }
        return t;
      }).then((result) => {
        if (!result || result === 'taken') { navigate('/tasks'); return; }
        setTask(result as Task);
        setLoadingTask(false);
      }).catch(() => { navigate('/tasks'); });
    });
  }, [id, user?.uid, navigate]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImageProof(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !user) return;
    setSubmitting(true);

    try {
      const { runTransaction, addDoc: addD } = await import('firebase/firestore');

      // Atomic: increment hold balance + mark task as submitted (idempotent check)
      const taskRef = doc(db, 'tasks', task.id);
      const userRef = doc(db, 'users', user.uid);

      await runTransaction(db, async (tx) => {
        const taskSnap = await tx.get(taskRef);
        const userSnap = await tx.get(userRef);
        if (!taskSnap.exists()) throw new Error('Task not found');
        const taskData = taskSnap.data();
        // Prevent double submission
        if (taskData.submitted) throw new Error('Already submitted');
        tx.update(taskRef, { submitted: true });
        if (userSnap.exists()) {
          const d = userSnap.data();
          tx.update(userRef, { holdBalance: (d.holdBalance || 0) + task.price });
        }
      });

      // Save submission record — always save both proofs; admin sees whatever was provided
      await addDoc(collection(db, 'submissions'), {
        userId:    user.uid,
        userEmail: user.email || '',
        userName:  user.displayName || '',
        taskId:    task.id,
        taskTitle: task.title,
        price:     task.price,
        proofType: task.proofType,
        textProof: textProof || '',
        imageProof: imageProof || null,
        // For Account Service tasks, attach the account credentials used
        accountService: (task.category === 'Account Service' && task.accountService)
          ? task.accountService
          : null,
        status:    'pending',
        submittedAt: serverTimestamp(),
      });

      // Save notification to Firestore
      await addDoc(collection(db, 'users', user.uid, 'notifications'), {
        title:   '📤 Task Submitted',
        message: `"${task.title}" submitted for review. PKR ${task.price} on hold.`,
        type:    'info',
        read:    false,
        createdAt: serverTimestamp(),
      });

      addNotification({
        title:   'Task Submitted',
        message: `${task.title} is under review. PKR ${task.price} on hold.`,
        type:    'info',
        read:    false,
      });

      setSubmitted(true);
    } catch (err) {
      console.error(err);
      addNotification({ title: 'Error', message: 'Failed to submit task. Try again.', type: 'error', read: false });
    }
    setSubmitting(false);
  };

  const handleCancel = async () => {
    if (!task || !id) return;
    try {
      await updateDoc(doc(db, 'tasks', id), { status: 'active', claimedBy: null });
      addNotification({ title: 'Task Cancelled', message: `${task.title} is back in the task pool.`, type: 'info', read: false });
      navigate('/tasks');
    } catch {
      navigate('/tasks');
    }
  };

  if (loadingTask) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto space-y-4">
          {[1,2,3].map((i) => <div key={i} className="h-32 bg-white/5 rounded-2xl animate-pulse" />)}
        </div>
      </DashboardLayout>
    );
  }

  if (!task) return null;

  const isAccountService = task.category === 'Account Service' && task.accountService;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Link to="/tasks" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-3 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Tasks
          </Link>
        </motion.div>

        {/* Task Info */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 sm:p-6">
          <div className="flex items-start justify-between mb-4 gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#B9E85C]/20 text-[#B9E85C]">{task.category}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                  task.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' :
                  task.difficulty === 'Hard' ? 'bg-red-500/20 text-red-400' :
                  'bg-yellow-500/20 text-yellow-400'}`}>{task.difficulty}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">{task.title}</h1>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-xl font-bold text-[#B9E85C]">PKR {task.price}</p>
            </div>
          </div>
          <p className="text-sm text-white/70 leading-relaxed mb-4">{task.description}</p>

          {/* Instructions */}
          <div className="bg-[#B9E85C]/5 border border-[#B9E85C]/20 rounded-xl p-3 mb-3">
            <h4 className="text-xs font-semibold text-[#B9E85C] mb-1.5 flex items-center gap-1">
              <Star className="w-3 h-3" /> Instructions
            </h4>
            <ol className="text-xs text-white/60 space-y-0.5 list-decimal list-inside">
              {isAccountService ? (
                <>
                  <li>Copy the account details below</li>
                  <li>Use the provided credentials to create/access the account</li>
                  <li>Complete the task as described</li>
                  <li>Submit your proof below</li>
                </>
              ) : (
                <>
                  <li>Complete the task as described above</li>
                  <li>Take a screenshot or gather proof</li>
                  <li>Submit your proof below</li>
                  <li>Wait for admin approval (1–6 hours)</li>
                </>
              )}
            </ol>
          </div>

          {/* Approval notice */}
          <div className="flex items-center gap-2 bg-white/5 rounded-xl p-3">
            <Info className="w-4 h-4 text-[#C8F5FF]/60 flex-shrink-0" />
            <p className="text-xs text-white/50">Task will be approved and reward delivered within <span className="text-[#B9E85C] font-semibold">1–6 hours</span> of submission.</p>
          </div>
        </motion.div>

        {/* Account Service Copy Fields */}
        {isAccountService && task.accountService && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-[#EC4899]/5 border border-[#EC4899]/20 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-[#EC4899] mb-3 flex items-center gap-2">
              <Copy className="w-4 h-4" /> Account Details — Copy Before Starting
            </h3>
            <div className="space-y-2">
              {task.accountService.firstName && (
                <CopyField label="First Name" value={task.accountService.firstName} />
              )}
              {task.accountService.secondName && (
                <CopyField label="Second Name (Optional)" value={task.accountService.secondName} />
              )}
              {task.accountService.gmail && (
                <CopyField label="Gmail (copy prefix only)" value={task.accountService.gmail} isGmail />
              )}
              {task.accountService.password && (
                <CopyField label="Password" value={task.accountService.password} />
              )}
            </div>
          </motion.div>
        )}

        {/* Cancel Option */}
        {!submitted && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-[#FF6B4E]/5 border border-[#FF6B4E]/20 rounded-2xl p-4">
            {!showCancel1 ? (
              <button onClick={() => setShowCancel1(true)}
                className="text-sm text-[#FF6B4E] font-medium flex items-center gap-2">
                <XCircle className="w-4 h-4" /> Cancel this task (will go back to task pool)
              </button>
            ) : !showCancel2 ? (
              <div className="space-y-3">
                <p className="text-sm text-white/70">Cancel this task? It will become available for all users again.</p>
                <div className="flex gap-2">
                  <button onClick={() => setShowCancel2(true)}
                    className="px-4 py-2 bg-[#FF6B4E] text-white rounded-xl text-sm font-semibold">Yes, Cancel</button>
                  <button onClick={() => setShowCancel1(false)}
                    className="px-4 py-2 bg-white/10 text-white rounded-xl text-sm">No, Keep It</button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-[#FF6B4E] font-semibold">Final confirmation — this cannot be undone.</p>
                <div className="flex gap-2">
                  <button onClick={handleCancel}
                    className="px-4 py-2 bg-[#FF6B4E] text-white rounded-xl text-sm font-semibold">Confirm Cancel</button>
                  <button onClick={() => { setShowCancel1(false); setShowCancel2(false); }}
                    className="px-4 py-2 bg-white/10 text-white rounded-xl text-sm">Go Back</button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Submit Proof */}
        {!submitted ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 sm:p-6">
            <h2 className="text-lg font-bold text-white mb-4">Submit Your Proof</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Text proof — shown for 'text' or 'both' */}
              {(task.proofType === 'text' || task.proofType === 'both') && (
                <div>
                  <label className="block text-xs font-medium text-white/70 mb-2 flex items-center gap-1.5">
                    <Type className="w-3.5 h-3.5" /> Text Proof {task.proofType === 'both' && <span className="text-white/40">(optional if screenshot provided)</span>}
                  </label>
                  <textarea value={textProof} onChange={(e) => setTextProof(e.target.value)}
                    required={task.proofType === 'text'}
                    placeholder="e.g. Completed task with username @example, screenshot link: ..."
                    className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/30 text-sm min-h-[100px] resize-none" />
                </div>
              )}

              {/* Image proof — shown for 'image' or 'both' */}
              {(task.proofType === 'image' || task.proofType === 'both') && (
                <div>
                  <label className="block text-xs font-medium text-white/70 mb-2 flex items-center gap-1.5">
                    <Image className="w-3.5 h-3.5" /> Screenshot Proof {task.proofType === 'both' && <span className="text-white/40">(optional if text provided)</span>}
                  </label>
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
                  <div onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                      imageProof ? 'border-[#B9E85C] bg-[#B9E85C]/5' : 'border-[#C8F5FF]/20 hover:border-[#B9E85C]/40 bg-white/5'
                    }`}>
                    {imageProof ? (
                      <div>
                        <img src={imageProof} alt="Preview" className="max-h-40 rounded-xl mx-auto" />
                        <p className="text-xs text-[#B9E85C] mt-2">Click to change</p>
                      </div>
                    ) : (
                      <><Upload className="w-8 h-8 text-[#C8F5FF]/40 mx-auto mb-2" />
                        <p className="text-xs text-white/50">Click to upload screenshot</p></>
                    )}
                  </div>
                </div>
              )}

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#B9E85C]/20 transition-all text-sm disabled:opacity-60">
                {submitting ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="w-5 h-5 border-2 border-[#14313C] border-t-transparent rounded-full" />
                ) : (
                  <><CheckCircle className="w-4 h-4" /> Submit for Review</>
                )}
              </motion.button>
            </form>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-[#B9E85C]/10 border border-[#B9E85C]/30 rounded-2xl p-8 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 15 }}>
              <CheckCircle className="w-14 h-14 text-[#B9E85C] mx-auto mb-3" />
            </motion.div>
            <h2 className="text-xl font-bold text-white mb-2">Task Submitted!</h2>
            <p className="text-white/60 text-sm mb-1">Your proof is under review by our admin team.</p>
            <p className="text-[#B9E85C] text-sm font-semibold mb-5">PKR {task.price} has been added to your hold balance.</p>
            <div className="flex gap-3 justify-center">
              <Link to="/earnings" className="px-5 py-2.5 bg-[#B9E85C] text-[#14313C] font-semibold rounded-xl text-sm">View Earnings</Link>
              <Link to="/tasks" className="px-5 py-2.5 bg-white/10 text-white rounded-xl text-sm">More Tasks</Link>
            </div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
