"use client";

import styles from "./DemoSection.module.css";
import { PlayCircle, Mic, FileText, Sparkles } from "lucide-react";

export const DemoSection = () => {
  return (
    <section className={styles.demoSection}>
      <div className={styles.container}>
        <div className={styles.textSide}>
          <div className={styles.badge}>Live Demo</div>
          <h2>See the Magic in Action</h2>
          <p>
            Watch how our AI converts a simple 30-second voice note into 
            a professional resume that gets you hired. No more staring at a blank page.
          </p>
          <div className={styles.steps}>
            <div className={styles.step}>
              <div className={styles.stepIcon}><Mic size={18} /></div>
              <span>Speak your details</span>
            </div>
            <div className={styles.stepArrow}>→</div>
            <div className={styles.step}>
              <div className={styles.stepIcon}><Sparkles size={18} /></div>
              <span>AI processes</span>
            </div>
            <div className={styles.stepArrow}>→</div>
            <div className={styles.step}>
              <div className={styles.stepIcon}><FileText size={18} /></div>
              <span>Get resume</span>
            </div>
          </div>
          <button className={styles.playButton}>
            <PlayCircle size={20} />
            Watch Tutorial
          </button>
        </div>
        <div className={styles.animationSide}>
          <div className={styles.voiceViz}>
            <div className={styles.vizGlow} />
            <div className={styles.micRing}>
              <Mic size={40} color="white" />
            </div>
            <div className={styles.waveContainer}>
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className={styles.bar}
                  style={{ animationDelay: `${i * 0.08}s` }}
                />
              ))}
            </div>
            <div className={styles.resumePreview}>
              <div className={styles.previewLine} style={{ width: "60%", opacity: 1 }} />
              <div className={styles.previewLine} style={{ width: "80%", opacity: 0.7 }} />
              <div className={styles.previewLine} style={{ width: "45%", opacity: 0.5 }} />
              <div className={styles.previewLine} style={{ width: "70%", opacity: 0.4 }} />
              <div className={styles.previewLine} style={{ width: "55%", opacity: 0.3 }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
