"use client";

import { useState, useEffect, useRef } from "react";
import { Mic, Sparkles, FileText, Star, Quote } from "lucide-react";
import styles from "./page.module.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ResumeCreator } from "@/components/ResumeCreator";
import { Navbar } from "@/components/Navbar";
import { DemoSection } from "@/components/DemoSection";
import { Footer } from "@/components/Footer";
import { Chatbot } from "@/components/Chatbot";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import { getUserSubscription } from "@/lib/db";

gsap.registerPlugin(ScrollTrigger);

const testimonials = [
  {
    name: "Aman Gupta",
    role: "Fresher",
    text: "Mera resume 1 minute me ban gaya. Voice input is very helpful for people who are not good with computers.",
    rating: 5
  },
  {
    name: "Priya Sharma",
    role: "Sales Associate",
    text: "The ATS score feature helped me improve my resume keywords. Highly recommended!",
    rating: 5
  }
];

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [showBuilder, setShowBuilder] = useState(false);
  const [subscription, setSubscription] = useState<any>(null);
  
  useEffect(() => {
    if (user) {
      getUserSubscription(user.uid).then(setSubscription).catch(console.error);
    }
  }, [user]);

  const heroRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showBuilder) {
      // Hero Animation only — scroll animations removed to prevent blank sections
      const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 1 } });
      tl.fromTo(badgeRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0 })
        .fromTo(titleRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0 }, "-=0.7")
        .fromTo(descRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0 }, "-=0.7")
        .fromTo(ctaRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0 }, "-=0.7");
    }
  }, [showBuilder]);

  const handleStartClick = () => {
    if (loading) return;
    if (!user) {
      router.push("/login");
    } else {
      setShowBuilder(true);
    }
  };

  const handleUpgrade = async () => {
    if (loading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          amount: "99",
          productInfo: "Resumify AI Pro Plan",
          firstName: user.displayName || "User",
          email: user.email || ""
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const form = document.createElement("form");
      form.method = "POST";
      form.action = data.action;

      const fields = {
        key: data.merchantKey,
        txnid: data.txnId,
        amount: "99",
        productinfo: "Resumify AI Pro Plan",
        firstname: user.displayName || "User",
        email: user.email || "",
        phone: "",
        surl: `${window.location.origin}/api/payment/verify`,
        furl: `${window.location.origin}/api/payment/verify`,
        hash: data.hash,
        service_provider: "payu_paisa"
      };

      for (const [key, value] of Object.entries(fields)) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = key;
        input.value = value;
        form.appendChild(input);
      }

      document.body.appendChild(form);
      form.submit();
    } catch (err: any) {
      alert("Payment initiation failed: " + err.message);
    }
  };

  return (
    <>
      <Navbar />
      <div className={styles.main}>
        {/* Background Glows */}
        <div className={`${styles.glow} ${styles.glowTop}`} />
        <div className={`${styles.glow} ${styles.glowBottom}`} />

        {!showBuilder ? (
          <>
            <section className={`${styles.hero} ${styles.section}`} ref={heroRef}>
              <div className={styles.badge} ref={badgeRef}>
                <Sparkles size={14} style={{ color: "hsl(var(--primary))" }} className="animate-bounce-subtle" />
                <span>AI-Powered Resume Builder</span>
              </div>
              
              <h1 className={styles.title} ref={titleRef}>
                Create Resume Using <br />
                <span style={{ color: "hsl(var(--primary))" }}>Voice</span> in 30 Seconds
              </h1>
              
              <p className={styles.description} ref={descRef}>
                Stop wrestling with templates. Just speak your experience, 
                and our AI will craft a professional, ATS-friendly resume for you.
              </p>

              <div className={styles.ctaContainer} ref={ctaRef}>
                <button className={styles.primaryButton} onClick={handleStartClick}>
                  <Mic size={20} />
                  Start Speaking
                </button>
                <button className={styles.secondaryButton}>
                  View Templates
                </button>
              </div>

              {/* Feature Highlights */}
              <div id="features" className={styles.featuresGrid}>
                <div className="glass" style={{ padding: "2rem", textAlign: "left" }}>
                  <Mic size={32} style={{ marginBottom: "1rem", color: "hsl(var(--primary))" }} />
                  <h3 style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>Voice to Resume</h3>
                  <p style={{ color: "hsl(var(--muted-foreground))" }}>Speak in Hindi, English or Hinglish. Our advanced Llama 3 models extract every detail with precision.</p>
                </div>
                <div className="glass" style={{ padding: "2rem", textAlign: "left" }}>
                  <FileText size={32} style={{ marginBottom: "1rem", color: "hsl(var(--primary))" }} />
                  <h3 style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>ATS Optimized</h3>
                  <p style={{ color: "hsl(var(--muted-foreground))" }}>Our templates are built specifically to pass through Applicant Tracking Systems used by top companies.</p>
                </div>
                <div className="glass" style={{ padding: "2rem", textAlign: "left" }}>
                  <Sparkles size={32} style={{ marginBottom: "1rem", color: "hsl(var(--primary))" }} />
                  <h3 style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>AI Refinement</h3>
                  <p style={{ color: "hsl(var(--muted-foreground))" }}>AI automatically adds action verbs and professional summaries based on your spoken background.</p>
                </div>
              </div>
            </section>

            <DemoSection />

            {/* Testimonials */}
            <section className={`${styles.testimonialSection} ${styles.section}`}>
              <h2 className={styles.sectionTitle}>What Users Say</h2>
              <div className={styles.testimonialGrid}>
                {testimonials.map((t, i) => (
                  <div key={i} className="glass" style={{ padding: "2.5rem", textAlign: "left", position: "relative" }}>
                    <Quote size={40} style={{ position: "absolute", top: "1rem", right: "1rem", opacity: 0.1 }} />
                    <div style={{ display: "flex", gap: "0.25rem", marginBottom: "1rem" }}>
                      {[...Array(t.rating)].map((_, j) => <Star key={j} size={16} fill="gold" color="gold" />)}
                    </div>
                    <p style={{ fontSize: "1.125rem", marginBottom: "1.5rem", fontStyle: "italic" }}>"{t.text}"</p>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--gradient-primary)" }} />
                      <div>
                        <h4 style={{ fontWeight: 700 }}>{t.name}</h4>
                        <p style={{ fontSize: "0.875rem", color: "hsl(var(--muted-foreground))" }}>{t.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className={`${styles.pricingSection} ${styles.section}`}>
              <h2 className={styles.sectionTitle}>Simple Pricing</h2>
              <p className={styles.sectionDesc}>Start for free, upgrade when you're ready.</p>
              
              <div className={styles.pricingGrid}>
                <div className={styles.pricingCard}>
                  <h3>Free</h3>
                  <div className={styles.price}>₹0<span>/mo</span></div>
                  <ul>
                    <li>1 Resume</li>
                    <li>Standard Templates</li>
                    <li>PDF Download</li>
                  </ul>
                  <button className={styles.pricingButton} disabled>
                    {subscription?.plan_type === "pro" ? "Free Tier Included" : "Current Plan"}
                  </button>
                </div>
                <div className={`${styles.pricingCard} ${styles.featured}`}>
                  <div className={styles.popularBadge}>Most Popular</div>
                  <h3>Pro</h3>
                  <div className={styles.price}>₹99<span>/mo</span></div>
                  <ul>
                    <li>Unlimited Resumes</li>
                    <li>Premium Templates</li>
                    <li>ATS Score Analysis</li>
                    <li>Priority Support</li>
                  </ul>
                  <button 
                    className={`${styles.pricingButton} ${styles.primaryBtn}`}
                    onClick={handleUpgrade}
                    disabled={subscription?.plan_type === "pro"}
                  >
                    {subscription?.plan_type === "pro" ? "Active" : "Upgrade Now"}
                  </button>
                </div>
              </div>
            </section>

            <Footer />
          </>
        ) : (
          <div style={{ zIndex: 10, width: "100%", display: "flex", justifyContent: "center" }}>
            <ResumeCreator />
          </div>
        )}
      </div>
      <Chatbot />
    </>
  );
}
