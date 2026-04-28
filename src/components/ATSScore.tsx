"use client";

import { useEffect, useState } from "react";
import styles from "./ATSScore.module.css";

export const ATSScore = ({ resumeData }: { resumeData: any }) => {
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (!resumeData) return;

    let calculatedScore = 0;
    
    // 1. Length/Completeness (40 points)
    if (resumeData.name) calculatedScore += 5;
    if (resumeData.contact?.email) calculatedScore += 5;
    if (resumeData.summary) calculatedScore += 10;
    if (resumeData.skills?.length > 3) calculatedScore += 10;
    if (resumeData.experience?.length > 0) calculatedScore += 10;

    // 2. Formatting/Keywords (60 points)
    const keywords = ["responsible", "managed", "developed", "achieved", "skilled", "proficient"];
    const text = JSON.stringify(resumeData).toLowerCase();
    let keywordCount = 0;
    keywords.forEach(word => {
      if (text.includes(word)) keywordCount++;
    });
    
    calculatedScore += Math.min(keywordCount * 5, 30);
    
    // 3. Section Variety
    if (resumeData.projects?.length > 0) calculatedScore += 10;
    if (resumeData.education?.length > 0) calculatedScore += 10;
    if (resumeData.contact?.location) calculatedScore += 10;

    setScore(Math.min(calculatedScore, 100));
  }, [resumeData]);

  return (
    <div className={styles.scoreCard}>
      <div className={styles.circle}>
        <svg viewBox="0 0 36 36" className={styles.circularChart}>
          <path className={styles.circleBg}
            d="M18 2.0845
              a 15.9155 15.9155 0 0 1 0 31.831
              a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path className={styles.circleFill}
            strokeDasharray={`${score}, 100`}
            d="M18 2.0845
              a 15.9155 15.9155 0 0 1 0 31.831
              a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <div className={styles.percentage}>{score}</div>
      </div>
      <div className={styles.info}>
        <h3>ATS Score</h3>
        <p>{score > 70 ? "Excellent! Your resume is highly optimized." : "Good, but you can add more details."}</p>
      </div>
    </div>
  );
};
