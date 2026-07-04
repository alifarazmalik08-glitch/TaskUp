import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Users, Copy, CheckCircle, TrendingUp, Gift } from 'lucide-react';
import AdBanner from '../components/ads/AdBanner';

const BANNER_KEY = 'REPLACE_WITH_YOUR_300x250_KEY';

const TIERS = [
  { tasks: 10, rate: 2 },
  { tasks: 20, rate: 5 },
  { tasks: 50, rate: 20 },
  { tasks: 100, rate: 50 },
  { tasks: 150, rate: 50 },
];

const TIERS2 = [
  { tasks: 10, rate: 5 },
  { tasks: 20, rate: 10 },
  { tasks: 50, rate: 30 },
  { tasks: 100, rate: 60 },
  { tasks: 150, rate: 60 },
];

export default function ReferralsPage() {
  const { uid } = useAuth();
  const [copied, setCopied] = useState(false);
  const [referralCount, setReferralCount] = useState(0);
  const referralLink = `${window.location.origin}/?ref=${uid}`;

  useEffect(() => {
    if (!uid) return;
    const q = query(collection(db, 'users'), where('referredBy', '==', uid));
    return onSnapshot(q, (snap) => setReferralCount(snap.size));
  }, [uid]);

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-4 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-3xl font-bold text-white">Referral Program</h1>
          <p className="text-white/50 mt-1">Invite friends and earn commission on every task they complete</p>
        </motion.div>

        {/* Referral Link Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[#7C3AED]/30 to-[#EC4899]/20 border border-[#C8F5FF]/10 rounded-[24px] p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#B9E85C]/20 rounded-2xl flex items-center justify-center">
              <Gift className="w-6 h-6 text-[#B9E85C]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Your Referral Link</h2>
              <p className="text-sm text-white/50">Share this link with friends</p>
            </div>
          </div>
          <div className="flex gap-2">
            <input readOnly value={referralLink}
              className="flex-1 px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white text-sm" />
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleCopy}
              className="px-5 py-3 bg-[#B9E85C] text-[#14313C] font-bold rounded-xl flex items-center gap-2 text-sm">
              {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </motion.button>
          </div>
          {uid && <p className="text-xs text-white/30 mt-2">Your UID: {uid}</p>}
        </motion.div>

        {/* Banner Ad */}
        <div className="flex justify-center">
          <AdBanner adKey={BANNER_KEY} width={300} height={250} />
        </div>

        {/* Cycle 1 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-6">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#B9E85C]" /> Cycle 1 (First Time)
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {TIERS.map((t) => (
              <div key={t.tasks} className="bg-white/5 rounded-2xl p-4 text-center border border-[#C8F5FF]/5">
                <p className="text-2xl font-bold text-white">{t.tasks}</p>
                <p className="text-xs text-white/50">Tasks</p>
                <p className="text-lg font-bold text-[#B9E85C] mt-1">{t.rate}%</p>
                <p className="text-xs text-white/50">Commission</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-white/30 mt-3">After 150 tasks, count resets to 0 and Cycle 2 begins</p>
        </motion.div>

        {/* Cycle 2 */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-6">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#EC4899]" /> Cycle 2 & Beyond
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {TIERS2.map((t) => (
              <div key={t.tasks} className="bg-white/5 rounded-2xl p-4 text-center border border-[#C8F5FF]/5">
                <p className="text-2xl font-bold text-white">{t.tasks}</p>
                <p className="text-xs text-white/50">Tasks</p>
                <p className="text-lg font-bold text-[#EC4899] mt-1">{t.rate}%</p>
                <p className="text-xs text-white/50">Commission</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Total Referrals', value: String(referralCount), icon: Users },
            { label: 'Active Referrals', value: String(referralCount), icon: Users },
            { label: 'Commission Earned', value: 'PKR 0', icon: TrendingUp },
          ].map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-4 text-center">
                <Icon className="w-6 h-6 text-[#B9E85C] mx-auto mb-2" />
                <p className="text-xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-white/50">{s.label}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
