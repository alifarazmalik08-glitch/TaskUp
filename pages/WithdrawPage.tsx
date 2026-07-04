import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router';
import {
  collection, addDoc, onSnapshot, query, where, orderBy, doc, onSnapshot as onSnap,
  serverTimestamp, updateDoc, increment,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  ArrowLeft, Wallet, Building2, Smartphone, Bitcoin,
  ChevronDown, CheckCircle, Clock, XCircle, AlertCircle, Send,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type MethodType = 'bank' | 'jazzcash' | 'easypaisa' | 'binance' | 'crypto';

const BANKS = [
  'HBL (Habib Bank)', 'Meezan Bank', 'UBL (United Bank)', 'Allied Bank',
  'MCB Bank', 'Bank Alfalah', 'Bank Al Habib', 'Faysal Bank',
  'Standard Chartered', 'Askari Bank', 'Soneri Bank', 'JS Bank',
  'National Bank (NBP)', 'Silk Bank', 'Summit Bank',
];

const CRYPTO_NETWORKS = [
  { id: 'usdt_bep20',  label: 'USDT — BEP20 (BSC / Binance Smart Chain)' },
  { id: 'usdt_erc20',  label: 'USDT — ERC20 (Ethereum)' },
  { id: 'usdt_trc20',  label: 'USDT — TRC20 (Tron)' },
  { id: 'usdt_ton',    label: 'USDT — TON Network' },
  { id: 'litecoin',    label: 'Litecoin (LTC)' },
];

const MIN_WITHDRAW = 500; // PKR

interface Withdrawal {
  id: string;
  method: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  detail: string;
  createdAt?: any;
}

// ─── Method Selector Card ─────────────────────────────────────────────────────
function MethodCard({
  id, icon, label, desc, selected, onClick,
}: {
  id: MethodType; icon: React.ReactNode; label: string; desc: string;
  selected: boolean; onClick: () => void;
}) {
  return (
    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
      onClick={onClick} type="button"
      className={`w-full flex items-center gap-3 p-4 rounded-2xl border transition-all text-left ${
        selected
          ? 'bg-[#B9E85C]/10 border-[#B9E85C]/50'
          : 'bg-white/5 border-[#C8F5FF]/10 hover:border-[#C8F5FF]/20'
      }`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
        selected ? 'bg-[#B9E85C]/20' : 'bg-white/10'}`}>
        <span className={selected ? 'text-[#B9E85C]' : 'text-white/60'}>{icon}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${selected ? 'text-[#B9E85C]' : 'text-white'}`}>{label}</p>
        <p className="text-xs text-white/40 truncate">{desc}</p>
      </div>
      {selected && <CheckCircle className="w-4 h-4 text-[#B9E85C] flex-shrink-0" />}
    </motion.button>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  if (status === 'approved') return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-500/20 text-green-400">
      <CheckCircle className="w-3 h-3" /> Approved
    </span>
  );
  if (status === 'rejected') return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-500/20 text-red-400">
      <XCircle className="w-3 h-3" /> Rejected
    </span>
  );
  return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-yellow-500/20 text-yellow-400">
      <Clock className="w-3 h-3" /> Pending
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function WithdrawPage() {
  const { user } = useAuth();

  const [balance, setBalance] = useState(0);
  const [method, setMethod]   = useState<MethodType>('jazzcash');
  const [amount, setAmount]   = useState('');
  const [bankName, setBankName]     = useState('');
  const [accountNo, setAccountNo]   = useState('');
  const [accountTitle, setAccountTitle] = useState('');
  const [mobileNo, setMobileNo]     = useState('');
  const [binanceId, setBinanceId]   = useState('');
  const [cryptoNet, setCryptoNet]   = useState(CRYPTO_NETWORKS[0].id);
  const [walletAddr, setWalletAddr] = useState('');
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]       = useState(false);
  const [error, setError]           = useState('');

  // Real-time balance
  useEffect(() => {
    if (!user?.uid) return;
    return onSnap(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) setBalance(snap.data().balance || 0);
    });
  }, [user?.uid]);

  // Real-time withdrawal history
  useEffect(() => {
    if (!user?.uid) return;
    const q = query(
      collection(db, 'withdrawals'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
    );
    return onSnapshot(q, (snap) => {
      setWithdrawals(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Withdrawal)));
    });
  }, [user?.uid]);

  const getDetail = (): string => {
    if (method === 'bank')       return `${bankName} | ${accountNo} | ${accountTitle}`;
    if (method === 'jazzcash')   return `JazzCash: ${mobileNo}`;
    if (method === 'easypaisa')  return `EasyPaisa: ${mobileNo}`;
    if (method === 'binance')    return `Binance Pay ID: ${binanceId}`;
    if (method === 'crypto') {
      const net = CRYPTO_NETWORKS.find((n) => n.id === cryptoNet)?.label || cryptoNet;
      return `${net} | ${walletAddr}`;
    }
    return '';
  };

  const isFormValid = (): boolean => {
    const amt = Number(amount);
    if (!amt || amt < MIN_WITHDRAW || amt > balance) return false;
    if (method === 'bank')       return !!(bankName && accountNo && accountTitle);
    if (method === 'jazzcash' || method === 'easypaisa') return mobileNo.length >= 10;
    if (method === 'binance')    return binanceId.length >= 3;
    if (method === 'crypto')     return walletAddr.length >= 10;
    return false;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!user?.uid) return;
    const amt = Number(amount);
    if (amt > balance) { setError('Insufficient balance'); return; }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'withdrawals'), {
        userId:    user.uid,
        userEmail: user.email || '',
        method,
        amount:    amt,
        detail:    getDetail(),
        status:    'pending',
        createdAt: serverTimestamp(),
      });
      // Deduct from user's balance immediately
      await updateDoc(doc(db, 'users', user.uid), {
        balance: increment(-amt),
      });
      setSuccess(true);
      setAmount('');
      setTimeout(() => setSuccess(false), 4000);
    } catch {
      setError('Failed to submit. Please try again.');
    }
    setSubmitting(false);
  };

  const inputCls = "w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl text-white placeholder-white/30 focus:outline-none focus:border-[#B9E85C]/40 text-sm transition-all";
  const labelCls = "block text-xs font-medium text-white/60 mb-1.5";

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-3 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Withdraw</h1>
          <p className="text-white/50 text-sm mt-1">Transfer your earnings to your account</p>
        </motion.div>

        {/* Balance Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-gradient-to-br from-[#B9E85C]/10 to-[#B9E85C]/5 border border-[#B9E85C]/20 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-white/50 mb-1">Available Balance</p>
            <p className="text-3xl font-bold text-[#B9E85C]">PKR {balance.toLocaleString()}</p>
            <p className="text-xs text-white/40 mt-1">Minimum withdrawal: PKR {MIN_WITHDRAW}</p>
          </div>
          <Wallet className="w-10 h-10 text-[#B9E85C]/30" />
        </motion.div>

        {/* Withdraw Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-white mb-4">Select Withdrawal Method</h2>

          {/* Method Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
            <MethodCard id="jazzcash"  selected={method==='jazzcash'}  onClick={()=>setMethod('jazzcash')}
              icon={<Smartphone className="w-5 h-5"/>} label="JazzCash" desc="Mobile account transfer" />
            <MethodCard id="easypaisa" selected={method==='easypaisa'} onClick={()=>setMethod('easypaisa')}
              icon={<Smartphone className="w-5 h-5"/>} label="EasyPaisa" desc="Mobile account transfer" />
            <MethodCard id="bank"      selected={method==='bank'}      onClick={()=>setMethod('bank')}
              icon={<Building2 className="w-5 h-5"/>} label="Bank Transfer" desc="HBL, Meezan, UBL & more" />
            <MethodCard id="binance"   selected={method==='binance'}   onClick={()=>setMethod('binance')}
              icon={<Bitcoin className="w-5 h-5"/>} label="Binance Pay" desc="Binance Pay ID" />
            <MethodCard id="crypto"    selected={method==='crypto'}    onClick={()=>setMethod('crypto')}
              icon={<Bitcoin className="w-5 h-5"/>} label="Crypto Wallet" desc="USDT, LTC & more" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Method-specific fields */}
            <AnimatePresence mode="wait">
              {/* JazzCash / EasyPaisa */}
              {(method === 'jazzcash' || method === 'easypaisa') && (
                <motion.div key={method} initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}>
                  <label className={labelCls}>
                    {method === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'} Mobile Number
                  </label>
                  <input type="tel" value={mobileNo} onChange={(e) => setMobileNo(e.target.value)}
                    placeholder="03XX-XXXXXXX" required className={inputCls} />
                  <p className="text-[10px] text-white/30 mt-1">Enter the registered mobile number</p>
                </motion.div>
              )}

              {/* Bank Transfer */}
              {method === 'bank' && (
                <motion.div key="bank" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}
                  className="space-y-3">
                  {/* Bank Name */}
                  <div>
                    <label className={labelCls}>Bank Name</label>
                    <div className="relative">
                      <select value={bankName} onChange={(e) => setBankName(e.target.value)} required
                        className={`${inputCls} appearance-none pr-10 bg-[#0D1F26]`}>
                        <option value="" className="bg-[#0D1F26]">Select bank...</option>
                        {BANKS.map((b) => <option key={b} value={b} className="bg-[#0D1F26]">{b}</option>)}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                    </div>
                  </div>
                  {/* Account Number */}
                  <div>
                    <label className={labelCls}>Account Number / IBAN</label>
                    <input type="text" value={accountNo} onChange={(e) => setAccountNo(e.target.value)}
                      placeholder="Account number or IBAN" required className={inputCls} />
                  </div>
                  {/* Account Title */}
                  <div>
                    <label className={labelCls}>Account Title (Name)</label>
                    <input type="text" value={accountTitle} onChange={(e) => setAccountTitle(e.target.value)}
                      placeholder="Full name as on bank account" required className={inputCls} />
                  </div>
                </motion.div>
              )}

              {/* Binance Pay */}
              {method === 'binance' && (
                <motion.div key="binance" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}>
                  <label className={labelCls}>Binance Pay ID</label>
                  <input type="text" value={binanceId} onChange={(e) => setBinanceId(e.target.value)}
                    placeholder="Your Binance Pay ID (numeric)" required className={inputCls} />
                  <p className="text-[10px] text-white/30 mt-1">Found in Binance app → Pay → Receive → Pay ID</p>
                </motion.div>
              )}

              {/* Crypto Wallet */}
              {method === 'crypto' && (
                <motion.div key="crypto" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-10 }}
                  className="space-y-3">
                  {/* Network */}
                  <div>
                    <label className={labelCls}>Network / Coin</label>
                    <div className="relative">
                      <select value={cryptoNet} onChange={(e) => setCryptoNet(e.target.value)}
                        className={`${inputCls} appearance-none pr-10 bg-[#0D1F26]`}>
                        {CRYPTO_NETWORKS.map((n) => (
                          <option key={n.id} value={n.id} className="bg-[#0D1F26]">{n.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
                    </div>
                  </div>
                  {/* Wallet Address */}
                  <div>
                    <label className={labelCls}>Wallet Address</label>
                    <input type="text" value={walletAddr} onChange={(e) => setWalletAddr(e.target.value)}
                      placeholder="Your wallet address" required className={`${inputCls} font-mono text-xs`} />
                    <p className="text-[10px] text-[#FF6B4E]/70 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Double-check your address — crypto transfers are irreversible
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Amount */}
            <div>
              <label className={labelCls}>Amount (PKR)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm font-medium">PKR</span>
                <input type="number" min={MIN_WITHDRAW} max={balance} step={1} value={amount}
                  onChange={(e) => setAmount(e.target.value)} placeholder={`Min ${MIN_WITHDRAW}`} required
                  className={`${inputCls} pl-14`} />
              </div>
              <div className="flex justify-between mt-1">
                <p className="text-[10px] text-white/30">Minimum: PKR {MIN_WITHDRAW}</p>
                <button type="button" onClick={() => setAmount(String(balance))}
                  className="text-[10px] text-[#B9E85C] hover:text-[#B9E85C]/70 transition-colors">
                  Withdraw all
                </button>
              </div>
            </div>

            {/* Processing notice */}
            <div className="flex items-center gap-2 bg-white/5 rounded-xl p-3">
              <Clock className="w-4 h-4 text-[#C8F5FF]/40 flex-shrink-0" />
              <p className="text-xs text-white/40">Withdrawals are processed within <span className="text-white/60 font-medium">24–48 hours</span> after approval.</p>
            </div>

            {error && (
              <motion.div initial={{ opacity:0, y:-5 }} animate={{ opacity:1, y:0 }}
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
              </motion.div>
            )}

            <AnimatePresence>
              {success && (
                <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} exit={{ opacity:0 }}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#B9E85C]/10 border border-[#B9E85C]/20 text-[#B9E85C] text-sm">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" /> Withdrawal request submitted! We'll process it soon.
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
              disabled={submitting || !isFormValid()}
              className="w-full py-3.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-2xl flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-[#B9E85C]/20 transition-all text-sm disabled:opacity-40 disabled:cursor-not-allowed">
              {submitting ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-[#14313C] border-t-transparent rounded-full" />
              ) : (
                <><Send className="w-4 h-4" /> Submit Withdrawal Request</>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Withdrawal History */}
        {withdrawals.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-5">
            <h2 className="text-base font-bold text-white mb-4">Withdrawal History</h2>
            <div className="space-y-3">
              {withdrawals.map((w) => (
                <div key={w.id} className="flex items-start justify-between gap-3 p-3 bg-white/5 rounded-xl">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <p className="text-sm font-semibold text-white">PKR {w.amount.toLocaleString()}</p>
                      <StatusBadge status={w.status} />
                    </div>
                    <p className="text-xs text-white/40 truncate">{w.detail}</p>
                    {w.createdAt && (
                      <p className="text-[10px] text-white/25 mt-0.5">
                        {w.createdAt.toDate?.()?.toLocaleDateString('en-PK', { day:'numeric', month:'short', year:'numeric' }) || ''}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}
