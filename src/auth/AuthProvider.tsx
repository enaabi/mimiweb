import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as fbSignOut, type User } from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc, updateDoc, type Timestamp } from 'firebase/firestore';
import { firebase, googleProvider, isFirebaseConfigured } from '../firebase';

export type Role = 'user' | 'admin';
export type Status = 'pending' | 'active' | 'blocked';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  role: Role;
  status: Status;
  createdAt?: Timestamp;
  lastLoginAt?: Timestamp;
}

type AuthState =
  | { phase: 'loading' }
  | { phase: 'signedOut' }
  | { phase: 'signedIn'; user: User; profile: UserProfile | null; error?: string };

interface AuthContextValue {
  state: AuthState;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(
    isFirebaseConfigured ? { phase: 'loading' } : { phase: 'signedOut' },
  );
  const touchedThisSession = useRef<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const { auth, db } = firebase();
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      unsubProfile?.();
      unsubProfile = null;

      if (!user) {
        touchedThisSession.current = null;
        setState({ phase: 'signedOut' });
        return;
      }

      // Google 로그인만 허용 (규칙에서도 동일하게 강제)
      if (!user.providerData.some((p) => p.providerId === 'google.com')) {
        void fbSignOut(auth);
        return;
      }

      setState({ phase: 'signedIn', user, profile: null });
      const ref = doc(db, 'users', user.uid);

      unsubProfile = onSnapshot(
        ref,
        (snap) => {
          if (!snap.exists()) {
            touchedThisSession.current = user.uid;
            void setDoc(ref, {
              email: user.email ?? '',
              displayName: (user.displayName ?? '').slice(0, 100),
              photoURL: user.photoURL,
              role: 'user',
              status: 'pending',
              createdAt: serverTimestamp(),
              lastLoginAt: serverTimestamp(),
            }).catch((e) => setState({ phase: 'signedIn', user, profile: null, error: String(e?.code ?? e) }));
            return;
          }

          if (touchedThisSession.current !== user.uid) {
            touchedThisSession.current = user.uid;
            void updateDoc(ref, {
              displayName: (user.displayName ?? '').slice(0, 100),
              photoURL: user.photoURL,
              lastLoginAt: serverTimestamp(),
            }).catch(() => {});
          }

          const d = snap.data();
          setState({
            phase: 'signedIn',
            user,
            profile: {
              uid: user.uid,
              email: d.email,
              displayName: d.displayName,
              photoURL: d.photoURL ?? null,
              role: d.role,
              status: d.status,
              createdAt: d.createdAt,
              lastLoginAt: d.lastLoginAt,
            },
          });
        },
        (e) => setState({ phase: 'signedIn', user, profile: null, error: e.code }),
      );
    });

    return () => {
      unsubProfile?.();
      unsubAuth();
    };
  }, []);

  const value: AuthContextValue = {
    state,
    signIn: async () => {
      await signInWithPopup(firebase().auth, googleProvider());
    },
    signOut: async () => {
      await fbSignOut(firebase().auth);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/** 승인된(active) 사용자 프로필. ActiveRoute 안에서만 사용. */
export function useProfile(): UserProfile {
  const { state } = useAuth();
  if (state.phase !== 'signedIn' || !state.profile) throw new Error('No active profile');
  return state.profile;
}
