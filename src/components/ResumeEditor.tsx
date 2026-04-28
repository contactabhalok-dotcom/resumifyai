"use client";

import { useState, useEffect } from "react";
import { X, Plus, Trash2, Save, Loader2, Mic, Square } from "lucide-react";
import styles from "./ResumeEditor.module.css";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";

interface ResumeEditorProps {
  initialData: any;
  onSave: (data: any) => Promise<void>;
  onClose: () => void;
}

export const ResumeEditor = ({ initialData, onSave, onClose }: ResumeEditorProps) => {
  const [data, setData] = useState(initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");

  const { isRecording, audioBlob, startRecording, stopRecording, resetRecorder } = useAudioRecorder();

  useEffect(() => {
    if (audioBlob) {
      handleVoiceEdit(audioBlob);
    }
  }, [audioBlob]);

  const handleVoiceEdit = async (blob: Blob) => {
    setIsProcessingVoice(true);
    setVoiceStatus("Transcribing...");
    try {
      // 1. Transcribe audio
      const formData = new FormData();
      formData.append("file", blob, "command.webm");
      
      const sttRes = await fetch("/api/stt", {
        method: "POST",
        body: formData,
      });
      
      if (!sttRes.ok) throw new Error("Transcription failed");
      const { text: command } = await sttRes.json();
      
      if (!command || command.trim().length < 2) {
        setVoiceStatus("No command detected.");
        setTimeout(() => setVoiceStatus(""), 3000);
        return;
      }

      setVoiceStatus(`Updating: "${command}"`);

      // 2. Process command with AI
      const editRes = await fetch("/api/edit-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentData: data, command }),
      });

      if (!editRes.ok) throw new Error("Edit failed");
      const updatedData = await editRes.json();
      
      setData(updatedData);
      setVoiceStatus("Resume updated!");
      setTimeout(() => setVoiceStatus(""), 3000);
    } catch (err) {
      console.error("Voice edit error:", err);
      setVoiceStatus("Error processing voice command.");
      setTimeout(() => setVoiceStatus(""), 3000);
    } finally {
      setIsProcessingVoice(false);
      resetRecorder();
    }
  };

  const handleChange = (path: string, value: any) => {
    const newData = { ...data };
    const keys = path.split(".");
    let current = newData;
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    setData(newData);
  };

  const handleArrayChange = (path: string, index: number, field: string, value: any) => {
    const newData = { ...data };
    const arr = path.split(".").reduce((o, i) => o[i], newData);
    arr[index][field] = value;
    setData(newData);
  };

  const addItem = (path: string, emptyItem: any) => {
    const newData = { ...data };
    const arr = path.split(".").reduce((o, i) => o[i], newData);
    arr.push(emptyItem);
    setData(newData);
  };

  const removeItem = (path: string, index: number) => {
    const newData = { ...data };
    const arr = path.split(".").reduce((o, i) => o[i], newData);
    arr.splice(index, 1);
    setData(newData);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(data);
      onClose();
    } catch (err) {
      console.error("Save error:", err);
      alert("Failed to save changes.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.headerTitle}>
            <h2>Edit Resume</h2>
            {voiceStatus && <span className={styles.voiceStatus}>{voiceStatus}</span>}
          </div>
          <div className={styles.headerActions}>
            <button 
              className={`${styles.voiceEditBtn} ${isRecording ? styles.recording : ""} ${isProcessingVoice ? styles.processing : ""}`}
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessingVoice}
              title={isRecording ? "Stop Recording" : "Voice Edit (e.g. 'Add Python to skills')"}
            >
              {isProcessingVoice ? (
                <Loader2 size={20} className={styles.spin} />
              ) : isRecording ? (
                <Square size={20} fill="white" />
              ) : (
                <Mic size={20} />
              )}
              <span className={styles.btnText}>
                {isRecording ? "Listening..." : isProcessingVoice ? "Processing..." : "Voice Edit"}
              </span>
            </button>
            <button onClick={onClose} className={styles.closeBtn}><X size={24} /></button>
          </div>
        </div>

        <div className={styles.content}>
          <section className={styles.section}>
            <h3>Personal Information</h3>
            <div className={styles.grid}>
              <div className={styles.field}>
                <label>Full Name</label>
                <input 
                  value={data.name || ""} 
                  onChange={(e) => handleChange("name", e.target.value)} 
                />
              </div>
              <div className={styles.field}>
                <label>Email</label>
                <input 
                  value={data.contact?.email || ""} 
                  onChange={(e) => handleChange("contact.email", e.target.value)} 
                />
              </div>
              <div className={styles.field}>
                <label>Phone</label>
                <input 
                  value={data.contact?.phone || ""} 
                  onChange={(e) => handleChange("contact.phone", e.target.value)} 
                />
              </div>
              <div className={styles.field}>
                <label>Location</label>
                <input 
                  value={data.contact?.location || ""} 
                  onChange={(e) => handleChange("contact.location", e.target.value)} 
                />
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h3>Summary</h3>
            <textarea 
              rows={4} 
              value={data.summary || ""} 
              onChange={(e) => handleChange("summary", e.target.value)}
            />
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3>Skills</h3>
              <button className={styles.addBtn} onClick={() => {
                const newSkills = [...(data.skills || []), ""];
                setData({...data, skills: newSkills});
              }}><Plus size={16} /> Add Skill</button>
            </div>
            <div className={styles.skillsGrid}>
              {data.skills?.map((skill: string, idx: number) => (
                <div key={idx} className={styles.skillItem}>
                  <input 
                    value={skill} 
                    onChange={(e) => {
                      const newSkills = [...data.skills];
                      newSkills[idx] = e.target.value;
                      setData({...data, skills: newSkills});
                    }} 
                  />
                  <button onClick={() => {
                    const newSkills = data.skills.filter((_: any, i: number) => i !== idx);
                    setData({...data, skills: newSkills});
                  }}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3>Experience</h3>
              <button className={styles.addBtn} onClick={() => addItem("experience", { role: "", company: "", duration: "", responsibilities: [""] })}>
                <Plus size={16} /> Add Experience
              </button>
            </div>
            {data.experience?.map((exp: any, idx: number) => (
              <div key={idx} className={styles.itemCard}>
                <div className={styles.itemHeader}>
                  <h4>Experience #{idx + 1}</h4>
                  <button onClick={() => removeItem("experience", idx)} className={styles.removeBtn}><Trash2 size={16} /></button>
                </div>
                <div className={styles.grid}>
                  <div className={styles.field}>
                    <label>Role</label>
                    <input value={exp.role} onChange={(e) => handleArrayChange("experience", idx, "role", e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label>Company</label>
                    <input value={exp.company} onChange={(e) => handleArrayChange("experience", idx, "company", e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label>Duration</label>
                    <input value={exp.duration} onChange={(e) => handleArrayChange("experience", idx, "duration", e.target.value)} />
                  </div>
                </div>
                <div className={styles.subSection}>
                  <label>Responsibilities</label>
                  {exp.responsibilities?.map((resp: string, rIdx: number) => (
                    <div key={rIdx} className={styles.subItem}>
                      <input 
                        value={resp} 
                        onChange={(e) => {
                          const newData = { ...data };
                          newData.experience[idx].responsibilities[rIdx] = e.target.value;
                          setData(newData);
                        }} 
                      />
                      <button onClick={() => {
                        const newData = { ...data };
                        newData.experience[idx].responsibilities.splice(rIdx, 1);
                        setData(newData);
                      }}><Trash2 size={14} /></button>
                    </div>
                  ))}
                  <button className={styles.subAddBtn} onClick={() => {
                    const newData = { ...data };
                    newData.experience[idx].responsibilities.push("");
                    setData(newData);
                  }}>+ Add Bullet Point</button>
                </div>
              </div>
            ))}
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h3>Education</h3>
              <button className={styles.addBtn} onClick={() => addItem("education", { degree: "", institution: "", year: "" })}>
                <Plus size={16} /> Add Education
              </button>
            </div>
            {data.education?.map((edu: any, idx: number) => (
              <div key={idx} className={styles.itemCard}>
                <div className={styles.itemHeader}>
                  <h4>Education #{idx + 1}</h4>
                  <button onClick={() => removeItem("education", idx)} className={styles.removeBtn}><Trash2 size={16} /></button>
                </div>
                <div className={styles.grid}>
                  <div className={styles.field}>
                    <label>Degree</label>
                    <input value={edu.degree} onChange={(e) => handleArrayChange("education", idx, "degree", e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label>Institution</label>
                    <input value={edu.institution} onChange={(e) => handleArrayChange("education", idx, "institution", e.target.value)} />
                  </div>
                  <div className={styles.field}>
                    <label>Year</label>
                    <input value={edu.year} onChange={(e) => handleArrayChange("education", idx, "year", e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </section>
        </div>

        <div className={styles.footer}>
          <button onClick={onClose} className={styles.cancelBtn}>Cancel</button>
          <button onClick={handleSave} className={styles.saveBtn} disabled={isSaving}>
            {isSaving ? <Loader2 size={18} className={styles.spin} /> : <Save size={18} />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};
