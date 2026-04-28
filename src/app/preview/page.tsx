"use client";

import { useState, useRef, useEffect } from "react";
import { Download, ArrowLeft, Edit3 } from "lucide-react";
import styles from "./preview.module.css";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { ATSScore } from "@/components/ATSScore";
import { ResumeEditor } from "@/components/ResumeEditor";

const sampleResume = {
  name: "Rohan Pandit",
  contact: {
    phone: "+91 9876543210",
    email: "rohan.p@example.com",
    location: "Mumbai, India"
  },
  summary: "Results-oriented professional with a strong background in data entry and office management. Skilled in Microsoft Excel, typing, and customer communication.",
  skills: ["Excel", "Typing", "Data Entry", "Communication", "Tally"],
  education: [
    {
      degree: "12th Pass",
      institution: "Delhi Public School",
      year: "2022"
    }
  ],
  experience: [
    {
      role: "Freelance Data Entry Operator",
      company: "Self-employed",
      duration: "2023 - Present",
      responsibilities: [
        "Managed large datasets for multiple clients with 99% accuracy.",
        "Created custom Excel formulas to automate repetitive tasks.",
        "Delivered projects ahead of schedule consistently."
      ]
    }
  ],
  projects: [
    {
      name: "Inventory Management System",
      description: "Developed a simple Excel-based inventory tracker for a local store."
    }
  ]
};

export default function PreviewPage() {
  const [template, setTemplate] = useState<"minimal" | "professional" | "modern">("minimal");
  const [resumeData, setResumeData] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const resumeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("latestResume");
    if (saved) {
      setResumeData(JSON.parse(saved));
    } else {
      setResumeData(sampleResume);
    }
  }, []);

  if (!resumeData) return <div className={styles.container}>Loading...</div>;

  const handleSave = async (newData: any) => {
    setResumeData(newData);
    localStorage.setItem("latestResume", JSON.stringify(newData));
    // Optionally update DB here if user is logged in
    setIsEditing(false);
  };

  const downloadPDF = async () => {
    if (!resumeRef.current) return;
    const canvas = await html2canvas(resumeRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`${resumeData.name.replace(/\s+/g, "_")}_Resume.pdf`);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button onClick={() => window.location.href = "/"} className={styles.backButton}>
          <ArrowLeft size={18} />
          Back
        </button>
        <div className={styles.actions}>
          <div className={styles.templateSwitcher}>
            {["minimal", "professional", "modern"].map((t) => (
              <button 
                key={t}
                className={template === t ? styles.activeTab : ""} 
                onClick={() => setTemplate(t as any)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <button onClick={() => setIsEditing(true)} className={styles.editButton}>
            <Edit3 size={18} />
            Edit Resume
          </button>
          <button onClick={downloadPDF} className={styles.downloadButton}>
            <Download size={18} />
            Download PDF
          </button>
        </div>
      </header>

      {isEditing && (
        <ResumeEditor 
          initialData={resumeData} 
          onSave={handleSave} 
          onClose={() => setIsEditing(false)} 
        />
      )}

      <main className={styles.previewMain}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", gap: "2rem" }}>
          <ATSScore resumeData={resumeData} />
          
          <div ref={resumeRef} className={`${styles.resumePaper} ${styles[template]}`}>
            <div className={styles.resumeHeader}>
              <h1>{resumeData.name}</h1>
              <div className={styles.contactInfo}>
                <span>{resumeData.contact?.email}</span>
                {resumeData.contact?.phone && <span> • {resumeData.contact.phone}</span>}
                {resumeData.contact?.location && <span> • {resumeData.contact.location}</span>}
              </div>
            </div>

            <section className={styles.resumeSection}>
              <h2>Summary</h2>
              <p>{resumeData.summary}</p>
            </section>

            <section className={styles.resumeSection}>
              <h2>Skills</h2>
              <div className={styles.skillsGrid}>
                {resumeData.skills?.map((skill: string, i: number) => (
                  <span key={i} className={styles.skillBadge}>{skill}</span>
                ))}
              </div>
            </section>

            <section className={styles.resumeSection}>
              <h2>Experience</h2>
              {resumeData.experience?.length > 0 ? resumeData.experience.map((exp: any, i: number) => (
                <div key={i} className={styles.experienceItem}>
                  <div className={styles.expHeader}>
                    <h3>{exp.role}</h3>
                    <span>{exp.duration}</span>
                  </div>
                  <p className={styles.company}>{exp.company}</p>
                  <ul>
                    {exp.responsibilities?.map((resp: string, j: number) => (
                      <li key={j}>{resp}</li>
                    ))}
                  </ul>
                </div>
              )) : <p>Fresh Graduate / No experience listed.</p>}
            </section>

            <section className={styles.resumeSection}>
              <h2>Education</h2>
              {resumeData.education?.map((edu: any, i: number) => (
                <div key={i} className={styles.educationItem}>
                  <div className={styles.eduHeader}>
                    <h3>{edu.degree}</h3>
                    <span>{edu.year}</span>
                  </div>
                  <p>{edu.institution}</p>
                </div>
              ))}
            </section>

            {resumeData.projects?.length > 0 && (
              <section className={styles.resumeSection}>
                <h2>Projects</h2>
                {resumeData.projects.map((proj: any, i: number) => (
                  <div key={i} className={styles.experienceItem}>
                    <div className={styles.expHeader}>
                      <h3>{proj.name}</h3>
                    </div>
                    <p>{proj.description}</p>
                  </div>
                ))}
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
