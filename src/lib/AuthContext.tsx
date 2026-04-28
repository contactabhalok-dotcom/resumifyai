"use client";

import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { auth } from "./firebase";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticating: boolean;
  signInWithGoogle: () => Promise<boolean>;
  signUpWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  // Use a ref so the guard never gets stale across closures
  const authInProgress = useRef(false);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    // Handle redirect result on page load
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          console.log("Redirect sign-in successful");
        }
      })
      .catch((err) => {
        // Silently ignore user-cancelled redirects
        if (err?.code !== "auth/redirect-cancelled-by-user") {
          console.error("getRedirectResult error:", err);
        }
      });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      // Always reset auth state on any state change
      authInProgress.current = false;
      setIsAuthenticating(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (): Promise<boolean> => {
    if (!auth) {
      alert("Firebase is not configured.");
      return false;
    }

    // Use ref for guard — never stale
    if (authInProgress.current) return false;
    authInProgress.current = true;
    setIsAuthenticating(true);

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    try {
      await signInWithPopup(auth, provider);
      return false; // No redirect happened
    } catch (error: any) {
      const code = error?.code ?? "";

      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        return false;
      } else if (
        code === "auth/popup-blocked" ||
        code === "auth/network-request-failed" ||
        code === "auth/internal-error"
      ) {
        // Fallback to redirect
        try {
          console.log("Popup blocked/failed, using redirect...");
          await signInWithRedirect(auth, provider);
          return true; // Redirect is happening
        } catch (redirectErr: any) {
          console.error("Redirect failed:", redirectErr);
          throw redirectErr;
        }
      } else {
        console.error("Google sign-in error:", error);
        throw error;
      }
    } finally {
      // Only reset if we're not redirecting (if we are, the page will reload)
      // Actually, it's safer to always reset here to avoid stuck state if redirect fails to trigger
      authInProgress.current = false;
      setIsAuthenticating(false);
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    if (!auth) return;
    setIsAuthenticating(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      await updateProfile(res.user, { displayName: name });
    } finally {
      setIsAuthenticating(false);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    if (!auth) return;
    setIsAuthenticating(true);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const logout = async () => {
    if (!auth) return;
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, isAuthenticating, signInWithGoogle, signUpWithEmail, signInWithEmail, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
