"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { Mic, Square, Loader2, CheckCircle2, AlertCircle, Volume2 } from "lucide-react";
import styles from "./ResumeCreator.module.css";
import { useAuth } from "@/lib/AuthContext";
import { saveResume, getUserResumes, ensureSubscription } from "@/lib/db";

const QUESTIONS = [
  { key: "name", question: "नमस्ते! मैं हूँ Resumify — मैं आपका professional resume बनाने में मदद करूँगी। चलिए शुरू करते हैं! सबसे पहले, आपका पूरा नाम क्या है?" },
  { key: "education", question: "आपकी पढ़ाई के बारे में बताइये। आपने कहाँ से और क्या पढ़ाई की है?" },
  { key: "experience", question: "क्या आपके पास कोई work experience है? अगर हाँ, तो अपनी पिछली job के बारे में बताइये।" },
  { key: "skills", question: "आपकी कौन-कौन सी skills हैं? जैसे Excel, Coding, Design, या Sales?" },
  { key: "contact", question: "बहुत अच्छा! आखिरी सवाल — आपका email और phone number क्या है?" }
];



export const ResumeCreator = () => {
  const { user, loading } = useAuth();
  const { isRecording, audioBlob, startRecording, stopRecording, resetRecorder } = useAudioRecorder();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"idle" | "interviewing" | "generating" | "done">("idle");
  const [resumeData, setResumeData] = useState<any>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveTranscription, setLiveTranscription] = useState<string>("");

  const recognitionRef = useRef<any>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hasSpokenRef = useRef(false);

  // Global-like storage to prevent GC of utterances
  const activeUtterances = useRef<SpeechSynthesisUtterance[]>([]);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Stop all speech when page is closed / navigated away
  useEffect(() => {
    const stopSpeech = () => {
      window.speechSynthesis?.cancel();
      activeUtterances.current = [];
    };
    
    // Load voices immediately and on change
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length > 0) voicesRef.current = v;
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    window.addEventListener("beforeunload", stopSpeech);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopSpeech();
    });
    return () => {
      window.removeEventListener("beforeunload", stopSpeech);
      stopSpeech();
    };
  }, []);

  // Natural, warm female voice — pre-load voices on mount
  const speak = useCallback((text: string, onDone?: () => void) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    console.log("TTS Speak called with:", text.substring(0, 30));

    // Reset state
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    // Get voices
    let voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) voices = voicesRef.current;

    const voice =
      voices.find(v => v.lang === "hi-IN" && (v.name.includes("Google") || v.name.includes("Natural")) && !v.name.includes("Male")) ||
      voices.find(v => v.lang === "hi-IN" && !v.name.includes("Male")) ||
      voices.find(v => v.lang.startsWith("hi")) ||
      voices.find(v => v.lang === "en-IN" && !v.name.includes("Male")) ||
      voices.find(v => v.name.includes("Google UK English Female")) ||
      voices.find(v => /female|woman|girl/i.test(v.name)) ||
      voices[0];

    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = "hi-IN";
    }
    
    utterance.rate = 1.18; 
    utterance.pitch = 1.1; 
    utterance.volume = 1;
    
    (window as any)._currentUtterance = utterance;
    activeUtterances.current.push(utterance);
    utteranceRef.current = utterance;

    utterance.onstart = () => {
      console.log("TTS started...");
      setIsSpeaking(true);
    };
    utterance.onend = () => {
      console.log("TTS ended.");
      activeUtterances.current = activeUtterances.current.filter(u => u !== utterance);
      if (activeUtterances.current.length === 0) setIsSpeaking(false);
      onDone?.();
    };
    utterance.onerror = (e: any) => {
      if (e.error !== "interrupted" && e.error !== "canceled") {
        console.error("TTS Error:", e.error);
      }
      setIsSpeaking(false);
      onDone?.();
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  // Speak each question as it becomes active (except first which is handled by startInterview)
  useEffect(() => {
    if (step === "interviewing" && currentQuestionIndex > 0 && currentQuestionIndex < QUESTIONS.length) {
      speak(QUESTIONS[currentQuestionIndex].question);
    }
  }, [currentQuestionIndex, step, speak]);

  // Stop speech when user starts recording (clicking mic)
  const handleStartRecording = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    hasSpokenRef.current = false;
    startRecording();
  }, [startRecording]);

  const handleStopRecording = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    stopRecording();
  }, [stopRecording]);

  const startInterview = async () => {
    if (loading) return;
    if (!user) {
      setError("Please sign in to use the AI interview.");
      return;
    }

    // Check Plan Limits
    setIsProcessing(true);
    try {
      const [sub, resumes] = await Promise.all([
        ensureSubscription(user.uid),
        getUserResumes(user.uid).catch(() => [])
      ]);

      if (sub && sub.plan_type === "free" && resumes.length >= 1) {
        setError("Free plan limit reached. Please upgrade to Pro for unlimited resumes.");
        setIsProcessing(false);
        return;
      }
    } catch (err) {
      console.error("Error checking limits:", err);
    } finally {
      setIsProcessing(false);
    }
    
    // Crucial: Unlock audio/TTS context on user gesture
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      
      // Warmup and speak first question synchronously to satisfy browser gesture requirements
      const warmup = new SpeechSynthesisUtterance(" ");
      warmup.volume = 0;
      window.speechSynthesis.speak(warmup);
      
      // We call speak() here synchronously to satisfy browser gesture requirements.
      speak(QUESTIONS[0].question);
    }

    setStep("interviewing");
    setCurrentQuestionIndex(0);
    setError(null);

    if (typeof window !== "undefined") {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SR) {
        const recognition = new SR();
        recognition.lang = "en-IN"; // Changed to en-IN for Hinglish transcription in Latin script
        recognition.interimResults = true;
        recognition.continuous = true;
        recognition.onresult = (e: any) => {
          let interim = "";
          let final = "";
          for (let i = e.resultIndex; i < e.results.length; ++i) {
            const transcript = e.results[i][0].transcript;
            if (e.results[i].isFinal) final += transcript;
            else interim += transcript;
          }
          
          const combined = (interim + final).trim();
          if (combined.length > 0) {
            setLiveTranscription(combined);
            hasSpokenRef.current = true;
            
            // Auto-stop after 10s of silence following any speech
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
              if (isRecordingRef.current && hasSpokenRef.current) {
                console.log("Silence detected, auto-submitting...");
                handleStopRecording();
              }
            }, 10000);
          }
        };
        recognition.onend = () => {
          // Restart if we are still recording and not processing
          if (isRecordingRef.current) {
            try { recognition.start(); } catch {}
          }
        };
        recognitionRef.current = recognition;
      }
    }
  };

  // Need a ref for isRecording to use in callbacks
  const isRecordingRef = useRef(isRecording);
  useEffect(() => { 
    isRecordingRef.current = isRecording; 
    if (!isRecording && silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
  }, [isRecording]);

  // Start/stop recognition with recording
  useEffect(() => {
    if (isRecording && recognitionRef.current) {
      try { recognitionRef.current.start(); } catch {}
    }
    if (!isRecording && recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
  }, [isRecording]);

  const handleNext = async (blob: Blob) => {
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append("file", blob);
      const sttRes = await fetch("/api/stt", { method: "POST", body: formData });
      const sttData = await sttRes.json();
      if (!sttRes.ok) throw new Error(sttData.error || "STT failed");

      const currentKey = QUESTIONS[currentQuestionIndex].key;
      const newAnswers = { ...answers, [currentKey]: sttData.text };
      setAnswers(newAnswers);

      if (currentQuestionIndex < QUESTIONS.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        resetRecorder();
      } else {
        await generateFinalResume(newAnswers);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const generateFinalResume = async (finalAnswers: Record<string, string>) => {
    setStep("generating");
    speak("बहुत बढ़िया! आपका resume बन रहा है — बस एक मिनट!");
    try {
      const combinedText = Object.entries(finalAnswers)
        .map(([key, val]) => `${key}: ${val}`)
        .join("\n");

      const genRes = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: combinedText }),
      });

      const genData = await genRes.json();
      if (!genRes.ok) throw new Error(genData.error || "Generation failed");

      if (user) await saveResume(user.uid, genData);
      setResumeData(genData);
      setStep("done");
      setTimeout(() => speak("आपका professional resume तैयार है! View Resume पर click करें।"), 500);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (audioBlob && step === "interviewing") handleNext(audioBlob);
  }, [audioBlob]);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {step === "idle" && (
          <div className={styles.idleView}>
            <div className={styles.micCircle} onClick={startInterview}>
              <Mic size={48} color="white" />
            </div>
            <h3>AI Interview शुरू करें</h3>
            <p>AI आपसे एक-एक सवाल पूछेगी। बस बोलिए!</p>
          </div>
        )}

        {step === "interviewing" && (
          <div className={styles.interviewView}>
            <div className={`${styles.aiAvatar} ${isSpeaking ? styles.speakingAvatar : ""}`}>
              <Volume2 size={32} className={isSpeaking ? styles.pulseIcon : ""} />
            </div>

            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${((currentQuestionIndex + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
            <p className={styles.progressText}>
              Sawaal {currentQuestionIndex + 1} of {QUESTIONS.length}
            </p>

            <h3 className={styles.questionText}>
              {QUESTIONS[currentQuestionIndex]?.question}
            </h3>

            {isSpeaking && (
              <div className={styles.speakingIndicator}>
                <Volume2 size={20} />
                <span>AI bol rahi hai...</span>
              </div>
            )}

            {liveTranscription && (
              <div className={styles.liveText}>
                <span>🎙️ {liveTranscription}</span>
              </div>
            )}

            {!isSpeaking && !isRecording && !isProcessing && (
              <button 
                className={styles.respeakBtn} 
                onClick={() => speak(QUESTIONS[currentQuestionIndex].question)}
              >
                <Volume2 size={16} /> Re-speak Question
              </button>
            )}

            <div className={styles.controls}>
              {isProcessing ? (
                <Loader2 size={48} className={styles.spinner} />
              ) : isRecording ? (
                <div className={`${styles.micCircle} ${styles.pulse}`} onClick={handleStopRecording}>
                  <Square size={32} color="white" fill="white" />
                </div>
              ) : (
                <div className={styles.micCircle} onClick={!isSpeaking ? handleStartRecording : undefined}>
                  <Mic size={48} color="white" />
                </div>
              )}
            </div>

            <p className={styles.hint}>
              {isProcessing ? "Processing..." : isSpeaking ? "Please wait..." : isRecording ? "🎙️ Listening — Tap square to finish" : "Tap mic to answer"}
            </p>
          </div>
        )}

        {step === "generating" && (
          <div className={styles.processingView}>
            <Loader2 size={48} className={styles.spinner} />
            <h3>Resume बन रहा है...</h3>
            <p>AI आपका professional resume तैयार कर रही है।</p>
          </div>
        )}

        {step === "done" && (
          <div className={styles.doneView}>
            <CheckCircle2 size={48} color="#10b981" />
            <h3>🎉 Resume तैयार है!</h3>
            <button className={styles.previewButton} onClick={() => {
              localStorage.setItem("latestResume", JSON.stringify(resumeData));
              window.location.href = "/preview";
            }}>
              View Resume
            </button>
          </div>
        )}

        {error && (
          <div className={styles.errorView}>
            <AlertCircle size={24} color="#ef4444" />
            <p>{error}</p>
            <button onClick={() => { setStep("idle"); setError(null); }}>Start Over</button>
          </div>
        )}
      </div>
    </div>
  );
};
