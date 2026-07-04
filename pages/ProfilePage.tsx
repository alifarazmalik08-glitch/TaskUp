import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider, deleteUser } from 'firebase/auth';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  ArrowLeft, User, Mail, Shield, LogOut, AlertTriangle, Copy, Check,
  Edit3, Lock, CheckCircle, ExternalLink, Send, Timer, KeyRound,
} from 'lucide-react';

export default function ProfilePage() {
  const { user, uid, firstName, lastName, logout, sendVerification, refreshUserData } = useAuth();

  // Name edit
  const [editingName, setEditingName] = useState(false);
  const [newFirst,    setNewFirst]    = useState(firstName);
  const [newLast,     setNewLast]     = useState(lastName);
  const [nameSaving,  setNameSaving]  = useState(false);
  const [nameMsg,     setNameMsg]     = useState('');

  // Password change
  const [showPassSection, setShowPassSection] = useState(false);
  const [oldPass,    setOldPass]    = useState('');
  const [newPass,    setNewPass]    = useState('');
  const [confirmNew, setConfirmNew] = useState('');
  const [passSaving, setPassSaving] = useState(false);
  const [passMsg,    setPassMsg]    = useState('');

  // Email verify
  const [sendingVerify, setSendingVerify] = useState(false);
  const [verifyMsg,     setVerifyMsg]     = useState('');
  const [verifySuccess, setVerifySuccess] = useState(false);
  const [cooldown,      setCooldown]      = useState(0);   // seconds remaining
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // UID copy
  const [uidCopied, setUidCopied] = useState(false);

  // Delete
  const [deleteStep, setDeleteStep] = useState(0);

  const displayName = firstName
    ? `${firstName}${lastName ? ' ' + lastName : ''}`
    : user?.displayName || 'User';

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setNameSaving(true);
    setNameMsg('');
    try {
      const display = `${newFirst} ${newLast}`.trim();
      await updateProfile(user, { displayName: display });
      await updateDoc(doc(db, 'users', user.uid), { firstName: newFirst, lastName: newLast, displayName: display });
      await refreshUserData();
      setNameMsg('Name updated successfully!');
      setEditingName(false);
    } catch { setNameMsg('Failed to update name.'); }
    setNameSaving(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    setPassSaving(true);
    setPassMsg('');
    if (newPass !== confirmNew) { setPassMsg('New passwords do not match.'); setPassSaving(false); return; }
    if (newPass.length < 6)    { setPassMsg('Password must be at least 6 characters.'); setPassSaving(false); return; }
    try {
      const cred = EmailAuthProvider.credential(user.email, oldPass);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPass);
      setPassMsg('Password changed successfully!');
      setOldPass(''); setNewPass(''); setConfirmNew('');
      setShowPassSection(false);
    } catch (err: any) {
      if (err.code === 'auth/wrong-password') setPassMsg('Current password is incorrect.');
      else setPassMsg('Failed to change password. Try again.');
    }
    setPassSaving(false);
  };

  // cleanup cooldown timer on unmount
  useEffect(() => () => { if (cooldownRef.current) clearInterval(cooldownRef.current); }, []);

  const startCooldown = (seconds = 60) => {
    setCooldown(seconds);
    cooldownRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) { clearInterval(cooldownRef.current!); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendVerify = async () => {
    if (cooldown > 0) return;
    setSendingVerify(true);
    setVerifyMsg('');
    setVerifySuccess(false);
    try {
      await sendVerification();
      setVerifyMsg('Verification email sent!');
      setVerifySuccess(true);
      startCooldown(60);
    } catch (err: any) {
      setVerifyMsg(err.message || 'Failed to send. Try again later.');
      setVerifySuccess(false);
    }
    setSendingVerify(false);
  };

  const handleCopyUID = () => {
    navigator.clipboard.writeText(uid);
    setUidCopied(true);
    setTimeout(() => setUidCopied(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-4 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <h1 className="text-3xl font-bold text-white">My Profile</h1>
        </motion.div>

        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[#7C3AED]/20 to-[#2563EB]/20 border border-[#C8F5FF]/10 rounded-[24px] p-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#B9E85C] flex items-center justify-center text-[#14313C] font-bold text-2xl flex-shrink-0">
            {displayName[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-white truncate">{displayName}</h2>
            <p className="text-sm text-white/50 flex items-center gap-1 truncate"><Mail className="w-3 h-3" />{user?.email}</p>
            {uid && (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-[#B9E85C] font-mono">{uid}</span>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={handleCopyUID}
                  className={`p-1 rounded-lg transition-colors ${uidCopied ? 'text-[#B9E85C] bg-[#B9E85C]/20' : 'text-white/40 hover:text-white bg-white/10'}`}>
                  {uidCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </motion.button>
              </div>
            )}
          </div>
          {user?.emailVerified && (
            <div className="flex items-center gap-1 px-2.5 py-1.5 bg-green-500/20 text-green-400 rounded-xl text-xs font-semibold flex-shrink-0">
              <CheckCircle className="w-3 h-3" /> Verified
            </div>
          )}
        </motion.div>

        {/* Edit Name */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2"><User className="w-4 h-4" /> Edit Name</h3>
            {!editingName && (
              <button onClick={() => { setEditingName(true); setNewFirst(firstName); setNewLast(lastName); }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 text-white rounded-xl text-xs hover:bg-white/20 transition-colors">
                <Edit3 className="w-3 h-3" /> Edit
              </button>
            )}
          </div>

          {editingName ? (
            <form onSubmit={handleSaveName} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/50 mb-1.5">First Name</label>
                  <input type="text" required value={newFirst} onChange={(e) => setNewFirst(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-white/50 mb-1.5">Last Name</label>
                  <input type="text" value={newLast} onChange={(e) => setNewLast(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
                </div>
              </div>
              {nameMsg && <p className={`text-xs ${nameMsg.includes('success') ? 'text-[#B9E85C]' : 'text-[#FF6B4E]'}`}>{nameMsg}</p>}
              <div className="flex gap-2">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                  disabled={nameSaving}
                  className="flex-1 py-2.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-xl text-sm disabled:opacity-50">
                  {nameSaving ? 'Saving…' : 'Save Name'}
                </motion.button>
                <button type="button" onClick={() => setEditingName(false)}
                  className="px-4 py-2.5 bg-white/10 text-white rounded-xl text-sm">Cancel</button>
              </div>
            </form>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2 border-b border-[#C8F5FF]/5">
                <span className="text-xs text-white/50">First Name</span>
                <span className="text-sm text-white">{firstName || '—'}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs text-white/50">Last Name</span>
                <span className="text-sm text-white">{lastName || '—'}</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Email Verification */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className={`border rounded-[24px] p-6 ${user?.emailVerified ? 'bg-green-500/5 border-green-500/20' : 'bg-yellow-500/5 border-yellow-500/30'}`}>
          <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4" /> Email Verification
          </h3>
          {user?.emailVerified ? (
            <div className="flex items-center gap-2 text-green-400">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">Your email is verified ✓</span>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-white/60">
                Your email is not verified. You need to verify it to claim tasks.
              </p>

              {/* Status message */}
              {verifyMsg && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                  className={`flex items-start gap-2 px-3 py-2.5 rounded-xl text-xs font-medium ${
                    verifySuccess
                      ? 'bg-[#B9E85C]/10 border border-[#B9E85C]/30 text-[#B9E85C]'
                      : 'bg-[#FF6B4E]/10 border border-[#FF6B4E]/30 text-[#FF6B4E]'
                  }`}>
                  {verifySuccess ? <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" /> : <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />}
                  {verifyMsg}
                </motion.div>
              )}

              {/* After success — prominent spam notice */}
              {verifySuccess && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3 space-y-1.5">
                  <p className="text-xs font-semibold text-yellow-400">⚠️ Email not in inbox?</p>
                  <p className="text-xs text-white/50">
                    Verification emails often land in <strong className="text-white/70">spam / junk</strong> folder.
                    Check it before clicking "Send" again.
                  </p>
                  <a href="https://mail.google.com/mail/u/0/#spam" target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-yellow-400 font-semibold hover:underline mt-1">
                    <ExternalLink className="w-3 h-3" /> Open Gmail Spam Folder
                  </a>
                </motion.div>
              )}

              {/* Buttons */}
              <div className="flex flex-wrap gap-2">
                <motion.button
                  whileHover={{ scale: cooldown > 0 ? 1 : 1.02 }}
                  whileTap={{ scale: cooldown > 0 ? 1 : 0.98 }}
                  onClick={handleSendVerify}
                  disabled={sendingVerify || cooldown > 0}
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-xl text-sm disabled:opacity-60 transition-all">
                  {sendingVerify ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-3.5 h-3.5 border-2 border-[#14313C] border-t-transparent rounded-full" />
                  ) : cooldown > 0 ? (
                    <Timer className="w-3.5 h-3.5" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  {sendingVerify ? 'Sending…' : cooldown > 0 ? `Resend in ${cooldown}s` : 'Send Verification Email'}
                </motion.button>

                <a href="https://mail.google.com/mail/u/0/#spam" target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-yellow-500/20 text-yellow-400 rounded-xl text-sm font-medium hover:bg-yellow-500/30 transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" /> Check Gmail Spam
                </a>
              </div>

              <p className="text-[11px] text-white/30">
                After verifying, refresh the page or re-login to update your status.
              </p>
            </div>
          )}
        </motion.div>

        {/* Change Password */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2"><Lock className="w-4 h-4" /> Change Password</h3>
            {!showPassSection && (
              <button onClick={() => setShowPassSection(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 text-white rounded-xl text-xs hover:bg-white/20 transition-colors">
                <Edit3 className="w-3 h-3" /> Change
              </button>
            )}
          </div>

          {showPassSection && (
            <form onSubmit={handleChangePassword} className="space-y-3">
              {/* Current Password with forgot link */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-white/50">Current Password</label>
                  <Link to="/reset-password"
                    className="text-[10px] text-[#B9E85C] hover:underline flex items-center gap-1">
                    <KeyRound className="w-2.5 h-2.5" /> Forgot password?
                  </Link>
                </div>
                <input type="password" required value={oldPass} onChange={(e) => setOldPass(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs text-white/50 mb-1.5">New Password</label>
                <input type="password" required value={newPass} onChange={(e) => setNewPass(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Confirm New Password</label>
                <input type="password" required value={confirmNew} onChange={(e) => setConfirmNew(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-[#C8F5FF]/10 rounded-xl text-white focus:outline-none focus:border-[#B9E85C]/30 text-sm" />
              </div>

              {/* Spam notice — reset link emails go to spam */}
              <div className="bg-yellow-500/8 border border-yellow-500/20 rounded-xl px-3 py-2.5 flex items-start gap-2">
                <ExternalLink className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] text-yellow-400 font-medium">
                    If you forgot your current password, use "Forgot password?" above.
                  </p>
                  <p className="text-[11px] text-white/40 mt-0.5">
                    Reset emails may land in spam —{' '}
                    <a href="https://mail.google.com/mail/u/0/#spam" target="_blank" rel="noopener noreferrer"
                      className="text-yellow-400 hover:underline">
                      check Gmail spam folder
                    </a>
                  </p>
                </div>
              </div>

              {passMsg && (
                <p className={`text-xs font-medium ${passMsg.includes('success') ? 'text-[#B9E85C]' : 'text-[#FF6B4E]'}`}>
                  {passMsg}
                </p>
              )}

              <div className="flex gap-2">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                  disabled={passSaving}
                  className="flex-1 py-2.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-xl text-sm disabled:opacity-50">
                  {passSaving ? 'Saving…' : 'Change Password'}
                </motion.button>
                <button type="button" onClick={() => { setShowPassSection(false); setPassMsg(''); }}
                  className="px-4 py-2.5 bg-white/10 text-white rounded-xl text-sm">Cancel</button>
              </div>
            </form>
          )}
          {!showPassSection && (
            <p className="text-xs text-white/40">
              Click "Change" to update your password. Don't know your current password?{' '}
              <Link to="/reset-password" className="text-[#B9E85C] hover:underline">Reset it here</Link>
            </p>
          )}
        </motion.div>

        {/* Account Info */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white/5 border border-[#C8F5FF]/10 rounded-[24px] p-6">
          <h3 className="text-base font-bold text-white mb-4">Account Info</h3>
          <div className="space-y-3 text-sm">
            {[
              { label: 'Email',       value: user?.email || '—' },
              { label: 'Member Since',value: user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : '—' },
              { label: 'Referral UID', value: uid || '—' },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2.5 border-b border-[#C8F5FF]/5 last:border-0">
                <span className="text-white/50 text-xs">{label}</span>
                <span className="text-white font-medium font-mono text-xs max-w-[60%] truncate text-right">{value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-[#FF6B4E]/5 border border-[#FF6B4E]/20 rounded-[24px] p-6 space-y-3">
          <h3 className="text-base font-bold text-[#FF6B4E] flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Danger Zone</h3>

          {deleteStep === 0 && (
            <button onClick={() => setDeleteStep(1)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#FF6B4E]/10 text-[#FF6B4E] rounded-xl hover:bg-[#FF6B4E]/20 transition-colors text-sm font-medium">
              Delete Account
            </button>
          )}
          {deleteStep === 1 && (
            <div className="space-y-3">
              <p className="text-sm text-white/70">Are you sure? This action cannot be undone and all your data will be lost.</p>
              <div className="flex gap-2">
                <button onClick={() => setDeleteStep(2)} className="flex-1 py-2.5 bg-[#FF6B4E] text-white font-bold rounded-xl text-sm">Yes, Continue</button>
                <button onClick={() => setDeleteStep(0)} className="flex-1 py-2.5 bg-white/10 text-white rounded-xl text-sm">Cancel</button>
              </div>
            </div>
          )}
          {deleteStep === 2 && (
            <div className="space-y-3">
              <p className="text-sm text-white/70">Final confirmation — all earnings, tasks, and data will be permanently deleted.</p>
              <div className="flex gap-2">
                <button onClick={async () => {
                  try {
                    const currentUser = auth.currentUser;
                    if (!currentUser) return;
                    await deleteDoc(doc(db, 'users', currentUser.uid));
                    await deleteUser(currentUser);
                  } catch {
                    logout();
                  }
                }} className="flex-1 py-2.5 bg-[#FF6B4E] text-white font-bold rounded-xl text-sm">Permanently Delete</button>
                <button onClick={() => setDeleteStep(0)} className="flex-1 py-2.5 bg-white/10 text-white rounded-xl text-sm">Cancel</button>
              </div>
            </div>
          )}

          <button onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/5 text-white/70 rounded-xl hover:bg-white/10 transition-colors text-sm font-medium">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
