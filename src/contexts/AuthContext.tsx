"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  auth,
  onAuthStateChanged,
  firebaseSignOut,
  signInWithGoogle,
  signInWithGithub,
  signInWithFacebook,
  signInWithEmail,
  registerWithEmail,
  signInAsGuest,
  type User,
} from "@/lib/firebase/client";
import toast from "react-hot-toast";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signInGoogle: () => Promise<void>;
  signInGithub: () => Promise<void>;
  signInFacebook: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (email: string, password: string, name: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function syncUserWithBackend(user: User): Promise<void> {
  try {
    const token = await user.getIdToken();
    await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        idToken: token,
        name: user.displayName ?? "User",
      }),
    });
    // Store token in cookie for SSR middleware checks
    document.cookie = `fb_token=${token}; path=/; SameSite=Strict; ${
      process.env.NODE_ENV === "production" ? "Secure;" : ""
    } max-age=3600`;
  } catch {
    // Non-fatal — user is still signed in client-side
  }
}

async function clearBackendSession(): Promise<void> {
  try {
    await fetch("/api/auth/logout", { method: "POST" });
    document.cookie =
      "fb_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  } catch {
    // Best-effort cleanup
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await syncUserWithBackend(firebaseUser);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!user) return null;
    return user.getIdToken();
  }, [user]);

  const handleAuthAction = useCallback(
    async (action: () => Promise<unknown>, successMsg?: string) => {
      try {
        await action();
        if (successMsg) toast.success(successMsg);
      } catch (error) {
        const msg =
          error instanceof Error ? error.message : "Authentication failed";
        toast.error(msg);
        throw error;
      }
    },
    []
  );

  const signInGoogle = () =>
    handleAuthAction(() => signInWithGoogle(), "Signed in with Google");

  const signInGithub = () =>
    handleAuthAction(() => signInWithGithub(), "Signed in with GitHub");

  const signInFacebook = () =>
    handleAuthAction(() => signInWithFacebook(), "Signed in with Facebook");

  const signInEmail = (email: string, password: string) =>
    handleAuthAction(() => signInWithEmail(email, password), "Signed in");

  const signUpEmail = (email: string, password: string, name: string) =>
    handleAuthAction(
      () => registerWithEmail(email, password, name),
      "Account created! Check your email for verification."
    );

  const loginAsGuest = () =>
    handleAuthAction(() => signInAsGuest(), "Browsing as guest");

  const logout = useCallback(async () => {
    await clearBackendSession();
    await firebaseSignOut();
    toast.success("Signed out");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signInGoogle,
        signInGithub,
        signInFacebook,
        signInEmail,
        signUpEmail,
        loginAsGuest,
        logout,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
