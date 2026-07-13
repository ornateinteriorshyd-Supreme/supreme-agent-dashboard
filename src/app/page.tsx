"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send, Bot, User as UserIcon, Loader2, 
  LayoutDashboard, MessageSquare, Zap, Settings,
  Shield, Briefcase, Palette, ClipboardList,
  Activity, ArrowUpRight, ChevronRight, Menu, X,
  Sparkles, Brain, Target, TrendingUp, Mic, MicOff, Volume2, VolumeX, Square
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────
type Agent = { id: string; name: string; shortName: string; color: string; bg: string; border: string; icon: any; model: string; description: string; };
type Message = { role: "user" | "agent"; text: string; };
type View = "dashboard" | "chat";

// ─── Agents Config (J.A.R.V.I.S Theme) ─────────────────────────────────
const AGENTS: Agent[] = [
  {
    id: "supreme",
    name: "J.A.R.V.I.S. Core",
    shortName: "J.A.R.V.I.S.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/20",
    border: "border-cyan-500/30",
    icon: Shield,
    model: "NVIDIA NIM Orchestrator",
    description: "Main System Protocol. Awaiting commands, Sir."
  },
  {
    id: "interior",
    name: "Subroutine: Architecture",
    shortName: "Architecture",
    color: "text-cyan-300",
    bg: "bg-cyan-400/20",
    border: "border-cyan-400/30",
    icon: Palette,
    model: "Llama 3.1 70B",
    description: "Spatial design and structural analysis active."
  },
  {
    id: "marketing",
    name: "Subroutine: Comm-Link",
    shortName: "Comm-Link",
    color: "text-cyan-500",
    bg: "bg-cyan-600/20",
    border: "border-cyan-600/30",
    icon: TrendingUp,
    model: "Llama 3.1 70B",
    description: "Global network broadcasting and analytics."
  },
  {
    id: "admin",
    name: "Subroutine: Operations",
    shortName: "Operations",
    color: "text-amber-400",
    bg: "bg-amber-500/20",
    border: "border-amber-500/30",
    icon: ClipboardList,
    model: "Llama 3.1 8B",
    description: "System diagnostics and financial tracking."
  },
];

// ─── Chat View ─────────────────────────────────────────────────────────
function ChatView({ agent }: { agent: Agent }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "agent", text: `System initialized. ${agent.name} protocol engaged.\n\nGood day, Sir. I am online and ready for your directives.` }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInput(transcript);
          // Auto-send after a short delay
          setTimeout(() => {
            handleSend(transcript);
          }, 500);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  // Preload voices
  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === "undefined" || !window.speechSynthesis) return;
    
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    
    const femaleKeywords = ["heera", "neerja", "zira", "hazel", "samantha", "victoria", "karen", "tessa", "female", "woman", "girl"];
    const maleKeywords = ["david", "ravi", "mark", "george", "male", "boy"];
    
    // 1. Indian Female
    let jarvisVoice = voices.find(v => v.lang.includes('IN') && femaleKeywords.some(k => v.name.toLowerCase().includes(k)));
    // 2. Any English Female
    if (!jarvisVoice) jarvisVoice = voices.find(v => v.lang.includes('en') && femaleKeywords.some(k => v.name.toLowerCase().includes(k)));
    // 3. Any Female globally
    if (!jarvisVoice) jarvisVoice = voices.find(v => femaleKeywords.some(k => v.name.toLowerCase().includes(k)));
    // 4. Any English voice that is NOT explicitly male
    if (!jarvisVoice) jarvisVoice = voices.find(v => v.lang.includes('en') && !maleKeywords.some(m => v.name.toLowerCase().includes(m)));
    // 5. Fallback
    if (!jarvisVoice) jarvisVoice = voices.find(v => v.lang.includes('IN')) || voices[0];
    
    if (jarvisVoice) utterance.voice = jarvisVoice;
    utterance.pitch = 1.15; // Slightly higher pitch for a young 22-year-old woman's voice
    utterance.rate = 1.05;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (forcedText?: string) => {
    const userMessage = (forcedText || input).trim();
    if (!userMessage || isLoading) return;
    
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch(`https://supreme-agent-backend-production.up.railway.app/api/chat/${agent.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: `Reply as J.A.R.V.I.S: ${userMessage}` })
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Stream unavailable");

      const decoder = new TextDecoder("utf-8");
      setMessages(prev => [...prev, { role: "agent", text: "" }]);
      setIsLoading(false);

      let fullReply = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullReply += chunk;
        
        setMessages(prev => {
          const copy = [...prev];
          const last = copy.length - 1;
          copy[last] = { ...copy[last], text: copy[last].text + chunk };
          return copy;
        });
      }
      
      // Speak the final reply
      speakText(fullReply);

    } catch (err: any) {
      setMessages(prev => [...prev, { role: "agent", text: `⚠️ System failure: ${err.message}` }]);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3 z-10">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 animate-fade-in ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === "user" ? "bg-amber-500/20 text-amber-400 border border-amber-500/50" : `${agent.bg} ${agent.color} border border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]`}`}>
              {msg.role === "user" ? <UserIcon size={15} /> : <agent.icon size={15} />}
            </div>
            <div className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap font-mono ${
              msg.role === "user"
                ? "bg-amber-900/20 border border-amber-500/30 text-amber-100 rounded-tr-sm"
                : `${agent.bg} border ${agent.border} text-cyan-50 rounded-tl-sm shadow-[inset_0_0_15px_rgba(6,182,212,0.1)]`
            }`}>
              {msg.text || (msg.role === "agent" && (
                <span className="flex gap-1 items-center py-1">
                  {[0,1,2].map(j => (
                     <span key={j} className="w-1.5 h-4 bg-cyan-400 opacity-60"
                      style={{ animation: `waveform 1.2s ease ${j * 0.2}s infinite` }} />
                  ))}
                </span>
              ))}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-2.5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${agent.bg} ${agent.color} border border-cyan-500/50`}>
              <agent.icon size={15} />
            </div>
            <div className={`px-4 py-3 rounded-2xl rounded-tl-sm ${agent.bg} border ${agent.border} flex gap-1 items-center`}>
              {[0,1,2].map(j => (
                <span key={j} className={`w-1.5 h-4 bg-cyan-400 opacity-70`}
                  style={{ animation: `waveform 1.2s ease ${j * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* J.A.R.V.I.S Audio Visualizer Overlay (When Speaking) */}
      {isSpeaking && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-20">
          <div className="w-64 h-64 rounded-full border-2 border-cyan-400/30 animate-[spin_10s_linear_infinite] flex items-center justify-center">
            <div className="w-48 h-48 rounded-full border border-cyan-300/40 animate-[spin_5s_linear_infinite_reverse] flex items-center justify-center">
              <div className="w-32 h-32 bg-cyan-500/10 rounded-full animate-pulse-glow" />
            </div>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-3 pb-3 pt-2 border-t border-cyan-500/20 bg-black/50 backdrop-blur-md z-10">
        <div className="flex gap-2 items-center bg-cyan-950/30 border border-cyan-500/30 rounded-2xl px-2 py-2 focus-within:border-cyan-400/80 transition-all shadow-[inset_0_0_10px_rgba(6,182,212,0.1)]">
          <button 
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`p-2 rounded-xl transition-all ${voiceEnabled ? "text-cyan-400" : "text-zinc-600"}`}
          >
            {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          
          {isSpeaking && (
            <button 
              onClick={() => {
                if (typeof window !== "undefined" && window.speechSynthesis) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                }
              }}
              className="p-2 rounded-xl text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-all"
              title="Stop Speaking"
            >
              <Square size={14} fill="currentColor" />
            </button>
          )}
          
          <button
            onClick={toggleListening}
            className={`p-2 rounded-xl transition-all ${
              isListening 
                ? "bg-red-500/20 text-red-400 animate-pulse border border-red-500/50" 
                : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20"
            }`}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder={isListening ? "Listening..." : `Command ${agent.shortName}...`}
            className="flex-1 bg-transparent outline-none text-sm text-cyan-100 placeholder-cyan-800 chat-input font-mono"
            disabled={isLoading}
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              input.trim() && !isLoading
                ? "bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.5)]"
                : "bg-cyan-950/50 text-cyan-900 border border-cyan-900/50"
            }`}
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard View ────────────────────────────────────────────────────
function DashboardView({ agent, onOpenChat }: { agent: Agent; onOpenChat: () => void }) {
  const metrics: Record<string, { stats: {label: string; value: string; trend: string}[]; logs: {text: string; time: string}[] }> = {
    supreme: {
      stats: [
        { label: "Protocols Active", value: "1,284", trend: "Optimal" },
        { label: "Subroutines", value: "4", trend: "Online" },
        { label: "Core Power", value: "120B", trend: "NVIDIA NIM" },
      ],
      logs: [
        { text: "Comm-Link: Satellite connection established.", time: "Now" },
        { text: "Architecture: Blueprint rendering complete.", time: "2m" },
        { text: "Operations: Security protocols verified.", time: "15m" },
        { text: "System: Core temperature nominal.", time: "1h" },
      ]
    },
    interior: {
      stats: [
        { label: "Simulations", value: "120", trend: "Running" },
        { label: "Spatial Grids", value: "8", trend: "Active" },
        { label: "Logic Core", value: "70B", trend: "Llama 3.1" },
      ],
      logs: [
        { text: "Structural integrity check passed.", time: "5m" },
        { text: "Material composition rendered.", time: "30m" },
        { text: "Lighting simulation updated.", time: "2h" },
      ]
    }
  };

  const data = metrics[agent.id] || metrics.supreme;
  const Icon = agent.icon;

  return (
    <div className="flex flex-col gap-4 pb-4 animate-fade-in font-mono">
      {/* Agent Header */}
      <div className={`glass-card p-4 flex items-center justify-between border-l-4 border-l-cyan-400`}>
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-full border border-cyan-400/50 bg-cyan-950/50 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.2)]`}>
            <Icon className={agent.color} size={22} />
          </div>
          <div>
            <h2 className="font-bold text-cyan-50 text-base">{agent.name}</h2>
            <p className="text-xs text-cyan-600/80">{agent.description}</p>
          </div>
        </div>
        <div className={`px-2.5 py-1 rounded-sm bg-cyan-950 border border-cyan-500/50 flex items-center gap-1.5`}>
          <span className={`w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse`}></span>
          <span className={`text-[10px] font-bold text-cyan-400 tracking-wider`}>ONLINE</span>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2">
        {data.stats.map((stat, i) => (
          <div key={i} className="glass-card p-3 text-center border-t-2 border-t-cyan-500/20">
            <p className="text-lg font-black text-cyan-100">{stat.value}</p>
            <p className="text-[9px] text-cyan-600 mt-1 leading-tight uppercase tracking-widest">{stat.label}</p>
            <span className={`text-[10px] font-bold ${agent.color} mt-1 block`}>{stat.trend}</span>
          </div>
        ))}
      </div>

      {/* Quick Action */}
      <button
        onClick={onOpenChat}
        className={`w-full py-4 rounded-sm bg-cyan-950/40 border border-cyan-500/30 flex items-center justify-center gap-3 transition-all active:scale-95 hover:bg-cyan-900/40 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)]`}
      >
        <MessageSquare className={agent.color} size={20} />
        <span className={`font-bold ${agent.color} tracking-widest uppercase text-sm`}>Initialize Link</span>
        <ChevronRight className={agent.color} size={16} />
      </button>

      {/* Live Activity */}
      <div className="glass-card p-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500/50"></div>
        <div className="flex items-center gap-2 mb-3 pl-2">
          <Activity size={15} className={agent.color} />
          <h3 className="text-xs font-bold text-cyan-100 tracking-widest uppercase">System Logs</h3>
        </div>
        <div className="space-y-3 pl-2">
          {data.logs.map((log, i) => (
            <div key={i} className="flex gap-3 items-start border-b border-cyan-900/30 pb-2">
              <span className="text-[10px] text-cyan-700 w-8 flex-shrink-0 mt-0.5">{log.time}</span>
              <p className="text-[11px] text-cyan-300/80 leading-relaxed">{log.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────
export default function App() {
  const [activeAgent, setActiveAgent] = useState<Agent>(AGENTS[0]);
  const [view, setView] = useState<View>("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const switchAgent = (agent: Agent) => {
    setActiveAgent(agent);
    setView("dashboard");
    setMenuOpen(false);
  };

  return (
    <div className="flex flex-col h-dvh overflow-hidden bg-[#020813] relative selection:bg-cyan-500/30">
      <div className="scanline-overlay"></div>
      
      {/* ── Header ── */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-cyan-900/50 flex-shrink-0 bg-cyan-950/20 backdrop-blur-md z-20"
        style={{ paddingTop: "max(env(safe-area-inset-top), 12px)" }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-cyan-400 bg-cyan-950 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)] animate-[pulse_4s_ease-in-out_infinite]">
            <div className="w-6 h-6 rounded-full border border-cyan-300 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-cyan-100 animate-ping"></div>
            </div>
          </div>
          <div>
            <h1 className="font-black text-sm text-cyan-50 tracking-widest uppercase">J.A.R.V.I.S. OS</h1>
            <p className="text-[9px] text-cyan-500 tracking-widest">MARK III · ONLINE</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {view === "chat" && (
            <button onClick={() => setView("dashboard")} className="px-3 py-1.5 rounded-sm bg-cyan-950 text-[10px] font-bold text-cyan-400 border border-cyan-800 uppercase tracking-wider">
              SYS_DASH
            </button>
          )}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-9 h-9 rounded-sm bg-cyan-950 flex items-center justify-center border border-cyan-800 text-cyan-400"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* ── Slide-down Agent Menu ── */}
      {menuOpen && (
        <div className="absolute top-0 left-0 right-0 z-50 animate-fade-in"
          style={{ paddingTop: "max(env(safe-area-inset-top), 60px)" }}>
          <div className="mx-3 mt-1 glass-panel p-4 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-cyan-500/30">
            <p className="text-[10px] text-cyan-500 font-bold mb-3 uppercase tracking-widest border-b border-cyan-900/50 pb-2">Select Subroutine</p>
            <div className="space-y-2">
              {AGENTS.map(agent => {
                const Icon = agent.icon;
                const isActive = activeAgent.id === agent.id;
                return (
                  <button
                    key={agent.id}
                    onClick={() => switchAgent(agent)}
                    className={`w-full flex items-center gap-3 p-3 rounded-sm transition-all font-mono ${
                      isActive ? `bg-cyan-950 border border-cyan-400 shadow-[inset_0_0_10px_rgba(6,182,212,0.2)]` : "hover:bg-cyan-950/50 border border-transparent"
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full ${agent.bg} border border-cyan-800 flex items-center justify-center`}>
                      <Icon className={agent.color} size={16} />
                    </div>
                    <div className="text-left flex-1">
                      <p className={`text-xs font-bold uppercase tracking-wider ${isActive ? "text-cyan-300" : "text-cyan-700"}`}>{agent.name}</p>
                    </div>
                    {isActive && <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="fixed inset-0 -z-10 bg-black/60 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
        </div>
      )}

      {/* ── Content Area ── */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden z-10 relative">
        <div className="px-3 pt-3">
          {view === "dashboard" ? (
            <DashboardView agent={activeAgent} onOpenChat={() => setView("chat")} />
          ) : (
            <div className="h-[calc(100dvh-70px)] flex flex-col pb-4">
              <ChatView agent={activeAgent} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
