import { Routes, Route, Navigate, useNavigate } from 'react-router';
import { Suspense, lazy, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';

// ─── Lazy Imports ─────────────────────────────────────────────────────────────
const HomePage          = lazy(() => import('./pages/HomePage'));
const LoginPage         = lazy(() => import('./pages/LoginPage'));
const SignupPage        = lazy(() => import('./pages/SignupPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

const UserDashboard    = lazy(() => import('./pages/UserDashboard'));
const TaskListPage     = lazy(() => import('./pages/TaskListPage'));
const TaskDetailPage   = lazy(() => import('./pages/TaskDetailPage'));
const EarningsPage     = lazy(() => import('./pages/EarningsPage'));
const ReferralsPage    = lazy(() => import('./pages/ReferralsPage'));
const ProfilePage      = lazy(() => import('./pages/ProfilePage'));
const NotificationPage = lazy(() => import('./pages/NotificationPage'));
const SupportPage      = lazy(() => import('./pages/SupportPage'));
const WithdrawPage     = lazy(() => import('./pages/WithdrawPage'));

const AdminLoginPage   = lazy(() => import('./pages/AdminLoginPage'));
const AdminSignupPage  = lazy(() => import('./pages/AdminSignupPage'));
const AdminForgotPage  = lazy(() => import('./pages/AdminForgotPage'));
const AdminDashboard   = lazy(() => import('./pages/AdminDashboard'));
const AdminTaskManage  = lazy(() => import('./pages/AdminTaskManage'));
const AdminUsersPage   = lazy(() => import('./pages/AdminUsersPage'));
const AdminSupportPage = lazy(() => import('./pages/AdminSupportPage'));
const AdminAnalytics   = lazy(() => import('./pages/AdminAnalyticsPage'));
const AdminWithdrawals = lazy(() => import('./pages/AdminWithdrawPage'));
const PrivacyPage      = lazy(() => import('./pages/PrivacyPage'));
const TermsPage        = lazy(() => import('./pages/TermsPage'));

// ─── Loading Screen ───────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#14313C] flex flex-col items-center justify-center z-50">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-6"
      >
        <img src="/taskup-logo.png" alt="TaskUp" className="w-16 h-16 object-contain" />
        <div className="flex items-center gap-2">
          {[0, 0.2, 0.4].map((d, i) => (
            <motion.div key={i} className="w-2.5 h-2.5 rounded-full bg-[#B9E85C]"
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: d }} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Age Gate ─────────────────────────────────────────────────────────────────
const AGE_KEY = 'taskup_age_verified';

function AgeGate({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<'checking' | 'ok' | 'blocked' | 'pending'>('checking');

  useEffect(() => {
    const stored = localStorage.getItem(AGE_KEY);
    if (stored === 'ok') setStatus('ok');
    else if (stored === 'blocked') setStatus('blocked');
    else setStatus('pending');
  }, []);

  const confirm = (isAdult: boolean) => {
    if (isAdult) {
      localStorage.setItem(AGE_KEY, 'ok');
      setStatus('ok');
    } else {
      localStorage.setItem(AGE_KEY, 'blocked');
      setStatus('blocked');
    }
  };

  if (status === 'checking') return <LoadingScreen />;

  if (status === 'blocked') {
    return (
      <div className="fixed inset-0 bg-[#14313C] flex items-center justify-center z-50 px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="max-w-sm w-full text-center space-y-5">
          <div className="text-6xl">🔞</div>
          <h1 className="text-2xl font-bold text-white">Age Restricted</h1>
          <p className="text-white/60 text-sm leading-relaxed">
            TaskUp is only available to users who are 18 years of age or older.
            You have indicated that you do not meet this requirement.
          </p>
          <p className="text-white/30 text-xs">
            If you believe this is a mistake, please clear your browser data and try again.
          </p>
        </motion.div>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <>
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] flex items-center justify-center px-4">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-[#14313C] border border-[#C8F5FF]/15 rounded-[28px] p-8 max-w-sm w-full text-center space-y-6">
            <div className="text-5xl">🎂</div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Age Verification</h2>
              <p className="text-white/60 text-sm leading-relaxed">
                TaskUp is a platform for earning money through tasks. You must be
                <span className="text-[#B9E85C] font-semibold"> 18 years or older</span> to use this platform.
              </p>
            </div>
            <div className="space-y-3">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => confirm(true)}
                className="w-full py-3.5 bg-[#B9E85C] text-[#14313C] font-bold rounded-2xl text-sm">
                ✓ Yes, I am 18 or older
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => confirm(false)}
                className="w-full py-3.5 bg-white/10 text-white/60 font-medium rounded-2xl text-sm hover:bg-white/15 transition-colors">
                No, I am under 18
              </motion.button>
            </div>
            <p className="text-white/25 text-[11px]">
              By continuing, you confirm that you are 18+ and agree to our terms of service.
            </p>
          </motion.div>
        </div>
      </>
    );
  }

  return <>{children}</>;
}

// ─── Guards ───────────────────────────────────────────────────────────────────
function UserGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, adminChecked } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && adminChecked) {
      if (!user) navigate('/login');
      else if (isAdmin) navigate('/admin');
    }
  }, [user, loading, isAdmin, adminChecked, navigate]);
  if (loading || !adminChecked) return <LoadingScreen />;
  if (!user || isAdmin) return null;
  return <AgeGate>{children}</AgeGate>;
}

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, adminChecked } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && adminChecked) {
      if (!user || !isAdmin) navigate('/admin/login');
    }
  }, [user, loading, isAdmin, adminChecked, navigate]);
  if (loading || !adminChecked) return <LoadingScreen />;
  if (!user || !isAdmin) return null;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, adminChecked } = useAuth();
  if (loading || !adminChecked) return <LoadingScreen />;
  if (user && isAdmin) return <Navigate to="/admin" replace />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function AdminPublicRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, adminChecked, loading } = useAuth();
  if (loading || !adminChecked) return <LoadingScreen />;
  if (user && isAdmin) return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

function ComingSoon({ title }: { title: string }) {
  return (
    <div className="min-h-screen bg-[#14313C] flex items-center justify-center">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-4">
        <h1 className="text-2xl font-bold text-white mb-2">{title}</h1>
        <p className="text-white/40 text-sm">Coming in next update</p>
      </motion.div>
    </div>
  );
}

// ─── Routes ───────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route path="/dashboard"     element={<UserGuard><UserDashboard /></UserGuard>} />
        <Route path="/tasks"         element={<UserGuard><TaskListPage /></UserGuard>} />
        <Route path="/tasks/:id"     element={<UserGuard><TaskDetailPage /></UserGuard>} />
        <Route path="/earnings"      element={<UserGuard><EarningsPage /></UserGuard>} />
        <Route path="/referrals"     element={<UserGuard><ReferralsPage /></UserGuard>} />
        <Route path="/profile"       element={<UserGuard><ProfilePage /></UserGuard>} />
        <Route path="/notifications" element={<UserGuard><NotificationPage /></UserGuard>} />
        <Route path="/support"       element={<UserGuard><SupportPage /></UserGuard>} />
        <Route path="/ads"           element={<UserGuard><ComingSoon title="Watch Ads" /></UserGuard>} />
        <Route path="/withdraw"      element={<UserGuard><WithdrawPage /></UserGuard>} />

        <Route path="/admin/login"   element={<AdminPublicRoute><AdminLoginPage /></AdminPublicRoute>} />
        <Route path="/admin/signup"  element={<AdminPublicRoute><AdminSignupPage /></AdminPublicRoute>} />
        <Route path="/admin/forgot"  element={<AdminForgotPage />} />

        <Route path="/admin"              element={<AdminGuard><AdminDashboard /></AdminGuard>} />
        <Route path="/admin/tasks"        element={<AdminGuard><AdminTaskManage /></AdminGuard>} />
        <Route path="/admin/users"        element={<AdminGuard><AdminUsersPage /></AdminGuard>} />
        <Route path="/admin/support"      element={<AdminGuard><AdminSupportPage /></AdminGuard>} />
        <Route path="/admin/analytics"    element={<AdminGuard><AdminAnalytics /></AdminGuard>} />
        <Route path="/admin/withdrawals"  element={<AdminGuard><AdminWithdrawals /></AdminGuard>} />

        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms"   element={<TermsPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
