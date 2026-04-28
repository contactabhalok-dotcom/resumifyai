"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import styles from "./Navbar.module.css";
import { Mic, User as UserIcon, LogOut } from "lucide-react";

export const Navbar = () => {
  const { user, logout, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <div className={styles.logo} onClick={() => window.location.href = "/"}>
          <div className={styles.logoIcon}>
            <Mic size={20} color="white" />
          </div>
          <span>Resumify <span className={styles.ai}>AI</span></span>
        </div>

        <div className={styles.links}>
          <a href="/about">About</a>
          <a href="/#features">Features</a>
          <a href="/#pricing">Pricing</a>
          {mounted && !loading && (
            user ? (
              <div className={styles.userProfile}>
                <button onClick={() => window.location.href = "/profile"} className={styles.profileBtn}>
                  <UserIcon size={18} />
                  Profile
                </button>
                <button onClick={logout} className={styles.logoutBtn}>
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            ) : (
              <div className={styles.authLinks}>
                <button 
                  onClick={() => window.location.href = "/login"} 
                  className={styles.loginBtn}
                >
                  <UserIcon size={18} />
                  Login
                </button>
              </div>
            )
          )}
        </div>
      </div>
    </nav>
  );
};
