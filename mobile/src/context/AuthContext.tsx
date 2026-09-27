import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { generateId } from '../lib/id';
import { loadJSON, saveJSON, StorageKeys } from '../lib/storage';
import { generateUniqueUsername } from '../lib/username';
import type { User, UserType } from '../types';

// This is a MOCK auth layer standing in for Supabase Auth / Firebase Auth
// (see design brief). Passwords are stored in plain text in local device
// storage purely so the sign-in flow has something to check against in a
// backend-less demo — this must never ship. Swap `signIn`/`signUp` below for
// real SDK calls when wiring up an auth provider.
interface AuthAccount {
  userId: string;
  password: string;
}

interface AuthBlob {
  users: Record<string, User>;
  accounts: Record<string, AuthAccount>; // keyed by lowercased email
  sessionUserId: string | null;
}

const EMPTY_AUTH_BLOB: AuthBlob = {
  users: {},
  accounts: {},
  sessionUserId: null,
};

export interface SignUpInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
  userType: UserType;
}

export interface SignInInput {
  email: string;
  password: string;
}

export type AuthResult = { ok: true } | { ok: false; error: string };

interface AuthContextValue {
  user: User | null;
  isHydrating: boolean;
  signUp: (input: SignUpInput) => Promise<AuthResult>;
  signIn: (input: SignInInput) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  getUserById: (userId: string) => User | undefined;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [blob, setBlob] = useState<AuthBlob>(EMPTY_AUTH_BLOB);
  const [isHydrating, setIsHydrating] = useState(true);

  useEffect(() => {
    let cancelled = false;
    loadJSON(StorageKeys.auth, EMPTY_AUTH_BLOB).then((loaded) => {
      if (!cancelled) {
        setBlob(loaded);
        setIsHydrating(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback((next: AuthBlob) => {
    setBlob(next);
    saveJSON(StorageKeys.auth, next);
  }, []);

  const signUp = useCallback(
    async (input: SignUpInput): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase();
      if (!email || !input.password || !input.name.trim()) {
        return { ok: false, error: 'Please fill in your name, email and password.' };
      }
      if (input.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      if (blob.accounts[email]) {
        return {
          ok: false,
          error: 'An account with that email already exists — try signing in instead.',
        };
      }

      const userId = generateId('user');
      const takenUsernames = new Set(Object.values(blob.users).map((u) => u.username));
      const user: User = {
        id: userId,
        email,
        phone: input.phone?.trim() || undefined,
        name: input.name.trim(),
        username: generateUniqueUsername(input.name.trim(), takenUsernames),
        userType: input.userType,
        createdAt: new Date().toISOString(),
      };

      persist({
        users: { ...blob.users, [userId]: user },
        accounts: { ...blob.accounts, [email]: { userId, password: input.password } },
        sessionUserId: userId,
      });
      return { ok: true };
    },
    [blob, persist],
  );

  const signIn = useCallback(
    async (input: SignInInput): Promise<AuthResult> => {
      const email = input.email.trim().toLowerCase();
      const account = blob.accounts[email];
      if (!account) {
        return {
          ok: false,
          error: 'No account found with that email — try "I\'m new here" to sign up.',
        };
      }
      if (account.password !== input.password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      persist({ ...blob, sessionUserId: account.userId });
      return { ok: true };
    },
    [blob, persist],
  );

  const signOut = useCallback(async () => {
    persist({ ...blob, sessionUserId: null });
  }, [blob, persist]);

  const user = blob.sessionUserId ? blob.users[blob.sessionUserId] ?? null : null;

  const getUserById = useCallback((userId: string) => blob.users[userId], [blob.users]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isHydrating, signUp, signIn, signOut, getUserById }),
    [user, isHydrating, signUp, signIn, signOut, getUserById],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
