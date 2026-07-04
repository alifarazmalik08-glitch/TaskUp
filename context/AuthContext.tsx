import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import {
  doc, setDoc, getDoc, serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';

// ─── Types ───────────────────────────────────────────────────────────────────
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  read?: boolean;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  adminChecked: boolean;
  uid: string;               // math-words style uid
  firstName: string;
  lastName: string;
  notifications: Notification[];
  unreadCount: number;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, firstName: string, lastName: string, referredBy?: string) => Promise<void>;
  /** Admin-only signup — creates Firebase Auth + admins doc ONLY. No users doc created. */
  adminSignup: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  googleSignIn: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  sendVerification: () => Promise<void>;
  addNotification: (notif: Omit<Notification, 'id' | 'createdAt'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  refreshUserData: () => Promise<void>;
}

// ─── UID Generator (math-words style: swift-fox-42) ──────────────────────────
const ADJECTIVES = [
  'swift','bold','calm','dark','fast','gold','jade','keen','mild','neat',
  'pure','rare','rich','safe','slim','tall','vast','warm','wild','wise',
  'agile','brave','crisp','deft','epic','glow','haze','just','kind','lush',
  'nova','peak','rush','true','vibe','wave','iron','neon','onyx','aqua',
  'azure','blaze','coral','dawn','ember','frost','grove','haven','indigo','lunar',
];
const NOUNS = [
  'fox','hawk','wolf','bear','lion','lynx','owl','sage','star','moon',
  'byte','code','core','edge','flow','grid','hub','iris','key','link',
  'mesh','node','orb','path','ray','root','sync','tree','wave','zone',
  'leaf','fire','storm','cloud','tide','spark','prism','ridge','bolt','arc',
  'base','crest','drift','echo','flare','gate','helix','axis','cycle','pulse',
];

export function generateMathUID(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(Math.random() * 90) + 10;
  return `${adj}-${noun}-${num}`;
}

// ─── Context ─────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecked, setAdminChecked] = useState(false);
  const [uid, setUid] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try { return JSON.parse(localStorage.getItem('taskup_notifications') || '[]'); } catch { return []; }
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    localStorage.setItem('taskup_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // ── Load user data from Firestore ──
  const loadUserData = async (u: User) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', u.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setUid(data.referralCode || '');
        setFirstName(data.firstName || '');
        setLastName(data.lastName || '');
      }
      // Check admin
      const adminDoc = await getDoc(doc(db, 'admins', u.uid));
      setIsAdmin(adminDoc.exists());
      setAdminChecked(true);
    } catch {
      setAdminChecked(true);
    }
  };

  const refreshUserData = async () => {
    if (user) await loadUserData(user);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await loadUserData(u);
      } else {
        setIsAdmin(false);
        setAdminChecked(true);
        setUid('');
        setFirstName('');
        setLastName('');
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  // ── Notifications ──
  const addNotification = (notif: Omit<Notification, 'id' | 'createdAt'>) => {
    const newNotif: Notification = {
      ...notif,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev].slice(0, 50));
  };

  const markRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // ── Auth Functions ──
  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  // ── Admin-only signup (no users doc, no email verification) ──
  const adminSignup = async (
    email: string,
    password: string,
    fName: string,
    lName: string,
  ) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const displayName = `${fName} ${lName}`.trim();
    await updateProfile(cred.user, { displayName });
    // Only create the admins doc — absolutely no users doc
    await setDoc(doc(db, 'admins', cred.user.uid), {
      email,
      displayName,
      firstName: fName,
      lastName: lName,
      createdAt: serverTimestamp(),
    });
    // Force-refresh auth state AFTER admins doc is written, so guards
    // see isAdmin=true immediately without waiting for onAuthStateChanged race.
    await loadUserData(cred.user);
  };

  const signup = async (
    email: string,
    password: string,
    fName: string,
    lName: string,
    referredBy?: string,
  ) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const displayName = `${fName} ${lName}`.trim();
    await updateProfile(cred.user, { displayName });

    const referralCode = generateMathUID();

    // Save to Firestore
    await setDoc(doc(db, 'users', cred.user.uid), {
      firstName: fName,
      lastName: lName,
      email,
      displayName,
      referralCode,
      balance: 0,
      holdBalance: 0,
      tasksCompleted: 0,
      totalWithdrawn: 0,
      referredBy: referredBy || null,
      createdAt: serverTimestamp(),
    });

    setUid(referralCode);
    setFirstName(fName);
    setLastName(lName);

    // Send email verification
    try { await sendEmailVerification(cred.user); } catch { /* ignore */ }
  };

  const googleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const result = await signInWithPopup(auth, provider);
      const u = result.user;
      // Check if user already in Firestore
      const userDoc = await getDoc(doc(db, 'users', u.uid));
      if (!userDoc.exists()) {
        const nameParts = (u.displayName || '').split(' ');
        const fName = nameParts[0] || '';
        const lName = nameParts.slice(1).join(' ') || '';
        const referralCode = generateMathUID();
        await setDoc(doc(db, 'users', u.uid), {
          firstName: fName,
          lastName: lName,
          email: u.email,
          displayName: u.displayName || '',
          referralCode,
          balance: 0,
          holdBalance: 0,
          tasksCompleted: 0,
          totalWithdrawn: 0,
          referredBy: null,
          createdAt: serverTimestamp(),
        });
        setUid(referralCode);
        setFirstName(fName);
        setLastName(lName);
      }
    } catch (err: any) {
      if (err.code === 'auth/popup-blocked') throw new Error('Popup was blocked. Please allow popups for this site.');
      else if (err.code === 'auth/popup-closed-by-user') throw new Error('Sign-in was cancelled.');
      else if (err.code === 'auth/unauthorized-domain') throw new Error('This domain is not authorized. Add it in Firebase Console > Authentication > Authorized domains.');
      else throw err;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setIsAdmin(false);
    setAdminChecked(false);
    setNotifications([]);
    setUid('');
    setFirstName('');
    setLastName('');
    localStorage.removeItem('taskup_notifications');
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const sendVerification = async () => {
    if (!user) throw new Error('Not logged in');
    try {
      await sendEmailVerification(user);
    } catch (err: any) {
      if (err.code === 'auth/too-many-requests') {
        throw new Error('Too many requests. Please wait a few minutes before trying again.');
      }
      throw new Error(err.message?.replace('Firebase: ', '') || 'Failed to send verification email.');
    }
  };

  return (
    <AuthContext.Provider value={{
      user, loading, isAdmin, adminChecked, uid, firstName, lastName,
      notifications, unreadCount,
      login, signup, adminSignup, googleSignIn, logout, resetPassword, sendVerification,
      addNotification, markRead, markAllRead, refreshUserData,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
