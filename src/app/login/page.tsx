"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, Mail, Lock, Globe, Loader2, ArrowRight } from "lucide-react";
import styles from "./login.module.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [localLoading, setLocalLoading] = useState(false);
  
  const { signInWithEmail, signInWithGoogle, isAuthenticating, user, loading } = useAuth();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      router.push("/");
    }
  }, [user, loading, router]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAuthenticating || localLoading) return;
    
    setError("");
    setLocalLoading(true);
    try {
      await signInWithEmail(email, password);
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLocalLoading(false);
    }
  };

  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleLogin = async () => {
    if (googleLoading) return;
    setError("");
    setGoogleLoading(true);
    try {
      const isRedirecting = await signInWithGoogle();
      if (!isRedirecting) {
        router.push("/");
      }
    } catch (err: any) {
      // Don't show error for user-cancelled popups
      if (err?.code !== "auth/popup-closed-by-user") {
        setError("Sign-in failed. Check your connection and try again.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.authCard}>
        <div className={styles.header}>
          <div className={styles.logo} onClick={() => router.push("/")}>
            <div className={styles.logoIcon}>
              <LogIn size={24} color="white" />
            </div>
            <span>Resumify <span className={styles.ai}>AI</span></span>
          </div>
          <h1>Welcome Back</h1>
          <p>Login to your account to continue building your resume.</p>
        </div>

        {error && <div className={styles.errorBadge}>{error}</div>}

        <form className={styles.form} onSubmit={handleEmailLogin}>
          <div className={styles.inputGroup}>
            <label htmlFor="email">Email Address</label>
            <div className={styles.inputWrapper}>
              <Mail size={18} className={styles.inputIcon} />
              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <div className={styles.labelRow}>
              <label htmlFor="password">Password</label>
              <Link href="/forgot-password" className={styles.forgotLink}>Forgot?</Link>
            </div>
            <div className={styles.inputWrapper}>
              <Lock size={18} className={styles.inputIcon} />
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className={styles.submitBtn}
            disabled={localLoading || isAuthenticating}
          >
            {localLoading ? <Loader2 className={styles.spinner} size={18} /> : "Login"}
            {!localLoading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className={styles.divider}>
          <span className={styles.dividerLine} />
          <span className={styles.dividerText}>or continue with</span>
          <span className={styles.dividerLine} />
        </div>

        <button 
          type="button" 
          className={styles.googleBtn}
          onClick={handleGoogleLogin}
          disabled={googleLoading}
        >
          {googleLoading ? <Loader2 className={styles.spinner} size={20} /> : <Globe size={20} />}
          {googleLoading ? "Connecting..." : "Continue with Google"}
        </button>

        <p className={styles.footer}>
          Don't have an account? <Link href="/signup">Sign up for free</Link>
        </p>
      </div>
    </div>
  );
}
