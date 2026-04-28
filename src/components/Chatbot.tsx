"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { MessageCircle, X, Send, Mic, Square, Volume2, Bot } from "lucide-react";
import styles from "./Chatbot.module.css";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_QUESTIONS = [
  "Resume kaise banate hain?",
  "Pricing kya hai?",
  "ATS score kya hota hai?",
  "Konsi languages supported hain?",
];


export const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "नमस्ते! 👋 मैं हूँ Resumify Assistant। मैं आपकी resume बनाने या features समझने में मदद कर सकती हूँ। आप क्या पूछना चाहेंगे?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasNew, setHasNew] = useState(true);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const activeUtterances = useRef<SpeechSynthesisUtterance[]>([]);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  // Stop all speech when component unmounts
  useEffect(() => {
    const loadVoices = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length > 0) voicesRef.current = v;
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis?.cancel();
      activeUtterances.current = [];
    };
  }, []);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setHasNew(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const speakResponse = useCallback((text: string, onDone?: () => void) => {
    if (typeof window === "undefined" || !window.speechSynthesis || !text.trim()) return;
    
    console.log("Chatbot TTS Speak called:", text.substring(0, 30));

    // Resume engine
    window.speechSynthesis.resume();

    const voices = window.speechSynthesis.getVoices();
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

    (window as any)._lastChatUtterance = utterance;
    activeUtterances.current.push(utterance);

    utterance.onstart = () => {
      console.log("Chatbot TTS started...");
      setIsSpeaking(true);
    };
    utterance.onend = () => {
      console.log("Chatbot TTS ended.");
      activeUtterances.current = activeUtterances.current.filter(u => u !== utterance);
      if (activeUtterances.current.length === 0) setIsSpeaking(false);
      onDone?.();
    };
    utterance.onerror = (e: any) => {
      if (e.error !== "interrupted" && e.error !== "canceled") {
        console.error("Chatbot TTS Error:", e.error);
      }
      setIsSpeaking(false);
      onDone?.();
    };
    window.speechSynthesis.speak(utterance);
  }, []);

  const handleToggle = () => {
    const nextOpen = !open;
    if (nextOpen && typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const warmup = new SpeechSynthesisUtterance(" ");
      warmup.volume = 0;
      window.speechSynthesis.speak(warmup);
    }
    setOpen(nextOpen);
  };

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;
    
    // Explicitly unlock/reset on every send gesture
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const warmup = new SpeechSynthesisUtterance(" ");
      warmup.volume = 0;
      window.speechSynthesis.speak(warmup);
    }

    activeUtterances.current = [];
    setIsSpeaking(false);

    const userMsg: Message = { role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content }))
        }),
      });

      if (!res.ok) throw new Error("API error");

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let fullReply = "";
      let sentenceBuffer = "";
      
      // Add empty assistant message to be updated
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);
      setLoading(false); // Hide loading once we start receiving stream

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullReply += chunk;
        sentenceBuffer += chunk;

        // Update last message in UI
        setMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1].content = fullReply;
          return newMsgs;
        });
      }

      // Speak the entire response at once for a continuous "one line" feel
      if (fullReply.trim()) {
        // Clean up text for smoother speech
        const cleanText = fullReply.trim().replace(/[\n*]/g, " ").replace(/\s+/g, " ");
        speakResponse(cleanText);
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [...prev, { role: "assistant", content: "Oops! Connection issue. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }, [messages, loading, speakResponse]);

  const startVoiceInput = () => {
    if (typeof window === "undefined") return;
    window.speechSynthesis?.cancel();
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice not supported in this browser."); return; }

    const recognition = new SR();
    recognition.lang = "hi-IN";
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const stopVoiceInput = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        className={`${styles.fab} ${open ? styles.fabOpen : ""}`}
        onClick={handleToggle}
        aria-label="Open chatbot"
        id="chatbot-toggle-btn"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
        {hasNew && !open && <span className={styles.badge}>1</span>}
      </button>

      {/* Chat window */}
      {open && (
        <div className={styles.window} role="dialog" aria-label="Resumify AI Chatbot">
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.headerInfo}>
              <div className={styles.avatarDot}>
                <Bot size={18} color="white" />
              </div>
              <div>
                <div className={styles.headerName}>Resumify AI</div>
                <div className={styles.headerStatus}>
                  {isSpeaking ? (
                    <><span className={styles.statusDot} style={{ background: "#a855f7" }} />Speaking...</>
                  ) : (
                    <><span className={styles.statusDot} />Online</>
                  )}
                </div>
              </div>
            </div>
            <button className={styles.closeBtn} onClick={() => setOpen(false)}><X size={18} /></button>
          </div>

          {/* Messages */}
          <div className={styles.messages}>
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`${styles.bubble} ${msg.role === "user" ? styles.userBubble : styles.aiBubble}`}
              >
                {msg.role === "assistant" && (
                  <div className={styles.aiIcon}><Bot size={14} /></div>
                )}
                <div className={styles.bubbleText}>{msg.content}</div>
                {msg.role === "assistant" && (
                  <button
                    className={styles.speakBtn}
                    onClick={() => speakResponse(msg.content)}
                    title="Listen"
                  >
                    <Volume2 size={13} />
                  </button>
                )}
              </div>
            ))}
            {loading && (
              <div className={`${styles.bubble} ${styles.aiBubble}`}>
                <div className={styles.aiIcon}><Bot size={14} /></div>
                <div className={styles.typing}>
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick questions */}
          <div className={styles.quickQuestions}>
            {QUICK_QUESTIONS.map((q, i) => (
              <button key={i} className={styles.quickBtn} onClick={() => sendMessage(q)}>
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className={styles.inputRow}>
            <input
              ref={inputRef}
              className={styles.textInput}
              placeholder={isListening ? "🎙️ सुन रहा हूँ..." : "Kuch bhi puchho..."}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading || isListening}
              id="chatbot-text-input"
            />
            <button
              className={`${styles.voiceBtn} ${isListening ? styles.voiceBtnActive : ""}`}
              onClick={isListening ? stopVoiceInput : startVoiceInput}
              title={isListening ? "Stop" : "Voice input"}
            >
              {isListening ? <Square size={16} fill="white" /> : <Mic size={16} />}
            </button>
            <button
              className={styles.sendBtn}
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              id="chatbot-send-btn"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
