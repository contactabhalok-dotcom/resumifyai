"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { getUserSubscription, getUserResumes, updateResume } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ResumeEditor } from "@/components/ResumeEditor";
import styles from "./profile.module.css";
import { User, Mail, Crown, FileText, Settings, Shield, Clock, Edit3 } from "lucide-react";

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [resumes, setResumes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingResume, setEditingResume] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      if (user) {
        try {
          const [sub, resList] = await Promise.all([
            getUserSubscription(user.uid),
            getUserResumes(user.uid)
          ]);
          setSubscription(sub || { plan_type: "free" });
          setResumes(resList || []);
        } catch (err) {
          console.error("Error loading profile data:", err);
        } finally {
          setLoading(false);
        }
      } else if (!authLoading) {
        setLoading(false);
      }
    }
    loadData();
  }, [user, authLoading]);

  const handleUpdateResume = async (updatedData: any) => {
    if (!editingResume) return;
    try {
      await updateResume(editingResume.id, updatedData);
      setResumes(resumes.map(r => r.id === editingResume.id ? { ...r, data: updatedData } : r));
    } catch (err) {
      console.error("Failed to update resume:", err);
      throw err;
    }
  };

  if (authLoading || loading) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.errorContainer}>
        <h2>Please login to view your profile</h2>
        <button onClick={() => window.location.href = "/login"} className={styles.primaryBtn}>
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        {editingResume && (
          <ResumeEditor 
            initialData={editingResume.data} 
            onSave={handleUpdateResume} 
            onClose={() => setEditingResume(null)} 
          />
        )}
        <div className={styles.container}>
          <div className={styles.header}>
            <div className={styles.profileInfo}>
              <div className={styles.avatar}>
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || "User"} />
                ) : (
                  <User size={40} />
                )}
              </div>
              <div className={styles.userDetails}>
                <h1>{user.displayName || "User"}</h1>
                <p><Mail size={14} /> {user.email}</p>
              </div>
            </div>
            <div className={styles.badge}>
              {subscription?.plan_type === "pro" ? (
                <div className={styles.proBadge}>
                  <Crown size={16} />
                  Pro Member
                </div>
              ) : (
                <div className={styles.freeBadge}>
                  Free Plan
                </div>
              )}
            </div>
          </div>

          <div className={styles.contentGrid}>
            <div className={styles.sidebar}>
              <nav className={styles.sideNav}>
                <button className={styles.navItemActive}>
                  <User size={18} /> Profile Overview
                </button>
                <button className={styles.navItem} onClick={() => window.location.href = "/#pricing"}>
                  <Crown size={18} /> Subscription Plan
                </button>
                <button className={styles.navItem}>
                  <Settings size={18} /> Settings
                </button>
              </nav>
            </div>

            <div className={styles.details}>
              <section className={styles.section}>
                <h3><Shield size={20} /> Account Details</h3>
                <div className={styles.infoCard}>
                  <div className={styles.infoRow}>
                    <span>Display Name</span>
                    <strong>{user.displayName || "Not set"}</strong>
                  </div>
                  <div className={styles.infoRow}>
                    <span>Email Address</span>
                    <strong>{user.email}</strong>
                  </div>
                  <div className={styles.infoRow}>
                    <span>Account Status</span>
                    <strong className={styles.statusActive}>Active</strong>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <h3><Crown size={20} /> Plan Details</h3>
                <div className={styles.planCard}>
                  <div className={styles.planHeader}>
                    <h4>{subscription?.plan_type === "pro" ? "Pro Plan" : "Free Plan"}</h4>
                    <span className={styles.price}>
                      {subscription?.plan_type === "pro" ? "₹99 / Lifetime" : "₹0 / Always Free"}
                    </span>
                  </div>
                  <p className={styles.planDesc}>
                    {subscription?.plan_type === "pro" 
                      ? "You have unlimited access to AI interviews and resume creation."
                      : "You are on the free plan. Upgrade to create more resumes."}
                  </p>
                  {subscription?.plan_type !== "pro" && (
                    <button className={styles.upgradeBtn} onClick={() => window.location.href = "/#pricing"}>
                      Upgrade to Pro
                    </button>
                  )}
                </div>
              </section>

              <section className={styles.section}>
                <h3><FileText size={20} /> My Resumes ({resumes.length})</h3>
                <div className={styles.resumeGrid}>
                  {resumes.length > 0 ? (
                    resumes.map((resume) => (
                      <div key={resume.id} className={styles.resumeCard}>
                        <FileText size={24} className={styles.fileIcon} />
                        <div className={styles.resumeMeta}>
                          <strong>Resume_{resume.id.slice(0,4)}</strong>
                          <span><Clock size={12} /> {new Date(resume.updated_at).toLocaleDateString()}</span>
                        </div>
                        <div className={styles.resumeActions}>
                          <button className={styles.viewBtn} onClick={() => window.location.href = `/preview?id=${resume.id}`}>View</button>
                          <button className={styles.editBtn} onClick={() => setEditingResume(resume)}>
                            <Edit3 size={14} /> Edit
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className={styles.emptyResumes}>
                      <p>No resumes created yet.</p>
                      <button onClick={() => window.location.href = "/"}>Create New Resume</button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
