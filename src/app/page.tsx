"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send, Bot, User as UserIcon, Loader2, 
  LayoutDashboard, MessageSquare, Zap, Settings,
  Shield, Briefcase, Palette, ClipboardList,
  Activity, ArrowUpRight, ChevronRight, Menu, X,
  Sparkles, Brain, Target, TrendingUp
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────
type Agent = { id: string; name: string; shortName: string; color: string; bg: string; border: string; icon: any; model: string; description: string; };
type Message = { role: "user" | "agent"; text: string; };
type View = "dashboard" | "chat";

// ─── Agents Config ─────────────────────────────────────────────────────
const AGENTS: Agent[] = [
  {
    id: "supreme",
    name: "Supreme Agent",
    shortName: "Supreme",
    color: "text-purple-400",
    bg: "bg-purple-500/20",
    border: "border-purple-500/30",
    icon: Shield,
    model: "GPT-OSS 120B",
    description: "Ultimate Orchestrator. CEO-level intelligence."
  },
  {
    id: "interior",
    name: "Interior Design Agent",
    shortName: "Interior",
    color: "text-emerald-400",
    bg: "bg-emerald-500/20",
    border: "border-emerald-500/30",
    icon: Palette,
    model: "Llama 3.1 70B",
    description: "Ultra-premium interior architect for luxury spaces."
  },
  {
    id: "marketing",
    name: "Marketing Agent",
    shortName: "Marketing",
    color: "text-blue-400",
    bg: "bg-blue-500/20",
    border: "border-blue-500/30",
    icon: TrendingUp,
    model: "Llama 3.1 70B",
    description: "Global brand strategist & campaign architect."
  },
  {
    id: "admin",
    name: "Admin Agent",
    shortName: "Admin",
    color: "text-rose-400",
    bg: "bg-rose-500/20",
    border: "border-rose-500/30",
    icon: ClipboardList,
    model: "Llama 3.1 8B",
    description: "Operations & financial command center."
  },
];

// ─── Chat View ─────────────────────────────────────────────────────────
function ChatView({ agent }: { agent: Agent }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: "agent", text: `👋 ${agent.name} online. Powered by NVIDIA ${agent.model}.\n\nI have permanent memory of all our past conversations. How can I help you today?` }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch(`https://supreme-agent-backend-production.up.railway.app/api/chat/${agent.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage })
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const reader = response.body?.getReader();
      if (!reader) throw new Error("Stream unavailable");

      const decoder = new TextDecoder("utf-8");
      setMessages(prev => [...prev, { role: "agent", text: "" }]);
      setIsLoading(false);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages(prev => {
          const copy = [...prev];
          const last = copy.length - 1;
          copy[last] = { ...copy[last], text: copy[last].text + chunk };
          return copy;
        });
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { role: "agent", text: `⚠️ Connection error: ${err.message}` }]);
      setIsLoading(false);
    }
  }, [input, isLoading, agent.id]);

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 animate-fade-in ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === "user" ? "bg-purple-500/30 text-purple-300" : `${agent.bg} ${agent.color}`}`}>
              {msg.role === "user" ? <UserIcon size={15} /> : <agent.icon size={15} />}
            </div>
            <div className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === "user"
                ? "bg-gradient-to-br from-purple-600/40 to-blue-600/40 border border-purple-500/25 text-blue-50 rounded-tr-sm"
                : `${agent.bg} border ${agent.border} text-zinc-200 rounded-tl-sm`
            }`}>
              {msg.text || (msg.role === "agent" && (
                <span className="flex gap-1 items-center py-1">
                  {[0,1,2].map(j => (
                    <span key={j} className="w-2 h-2 rounded-full bg-current opacity-60"
                      style={{ animation: `typing-dot 1.2s ease ${j * 0.2}s infinite` }} />
                  ))}
                </span>
              ))}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-2.5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${agent.bg} ${agent.color}`}>
              <agent.icon size={15} />
            </div>
            <div className={`px-4 py-3 rounded-2xl rounded-tl-sm ${agent.bg} border ${agent.border} flex gap-1 items-center`}>
              {[0,1,2].map(j => (
                <span key={j} className={`w-2 h-2 rounded-full ${agent.color.replace("text-","bg-")} opacity-70`}
                  style={{ animation: `typing-dot 1.2s ease ${j * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="px-3 pb-3 pt-2 border-t border-white/5">
        <div className="flex gap-2 items-center bg-white/5 border border-white/10 rounded-2xl px-3 py-2 focus-within:border-purple-500/50 transition-all">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder={`Command ${agent.shortName} Agent...`}
            className="flex-1 bg-transparent outline-none text-sm text-white placeholder-zinc-500 chat-input"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              input.trim() && !isLoading
                ? "bg-purple-600 hover:bg-purple-500 text-white shadow-lg animate-pulse-glow"
                : "bg-white/5 text-zinc-600"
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
        { label: "Tasks Orchestrated", value: "1,284", trend: "+12%" },
        { label: "Active Agents", value: "4", trend: "Online" },
        { label: "Model Power", value: "120B", trend: "GPT-OSS" },
      ],
      logs: [
        { text: "Marketing: New SEO trend identified for 'Hyderabad villas'", time: "Now" },
        { text: "Interior: 3 luxury renders generated for Client #1024", time: "2m" },
        { text: "Admin: Vendor invoice batch processed — ₹2.4L cleared", time: "15m" },
        { text: "System: NVIDIA NIM latency optimized — avg 180ms", time: "1h" },
      ]
    },
    interior: {
      stats: [
        { label: "Renders Generated", value: "120", trend: "+15%" },
        { label: "Active Projects", value: "8", trend: "+1" },
        { label: "AI Model", value: "70B", trend: "Llama 3.1" },
      ],
      logs: [
        { text: "Vastu compliance check passed — Jubilee Hills villa", time: "5m" },
        { text: "Mood board created for Client #89: Modern Minimal theme", time: "30m" },
        { text: "Material cost estimate updated: Italian marble ₹850/sqft", time: "2h" },
      ]
    },
    marketing: {
      stats: [
        { label: "Campaigns Active", value: "15", trend: "+2" },
        { label: "Posts Generated", value: "350", trend: "+24%" },
        { label: "AI Model", value: "70B", trend: "Llama 3.1" },
      ],
      logs: [
        { text: "Instagram Reels scheduled: 5 posts for weekend push", time: "10m" },
        { text: "A/B test: Variant B shows 14% higher CTR", time: "45m" },
        { text: "WhatsApp broadcast: 200 leads re-engaged", time: "2h" },
      ]
    },
    admin: {
      stats: [
        { label: "Invoices Processed", value: "800", trend: "+5%" },
        { label: "Active Vendors", value: "24", trend: "Stable" },
        { label: "AI Model", value: "8B", trend: "Llama 3.1" },
      ],
      logs: [
        { text: "Plywood price alert: +₹1/sqft — Interior team notified", time: "15m" },
        { text: "Payroll generated for 18 contractors", time: "2h" },
        { text: "Vendor quote comparison: Saved ₹45,000 this week", time: "5h" },
      ]
    }
  };

  const data = metrics[agent.id] || metrics.supreme;
  const Icon = agent.icon;

  return (
    <div className="flex flex-col gap-4 pb-4 animate-fade-in">
      {/* Agent Header */}
      <div className={`glass-card p-4 flex items-center justify-between ${agent.border}`} style={{borderWidth:"1px"}}>
        <div className="flex items-center gap-3">
          <div className={`w-11 h-11 rounded-2xl ${agent.bg} flex items-center justify-center`}>
            <Icon className={agent.color} size={22} />
          </div>
          <div>
            <h2 className="font-bold text-white text-base">{agent.name}</h2>
            <p className="text-xs text-zinc-500">{agent.description}</p>
          </div>
        </div>
        <div className={`px-2.5 py-1 rounded-full ${agent.bg} border ${agent.border} flex items-center gap-1.5`}>
          <span className={`w-1.5 h-1.5 rounded-full ${agent.color.replace("text-","bg-")} animate-pulse`}></span>
          <span className={`text-xs font-medium ${agent.color}`}>Live</span>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-2">
        {data.stats.map((stat, i) => (
          <div key={i} className="glass-card p-3 text-center">
            <p className="text-lg font-black text-white">{stat.value}</p>
            <p className="text-[10px] text-zinc-500 mt-0.5 leading-tight">{stat.label}</p>
            <span className={`text-[10px] font-medium ${agent.color} mt-1 block`}>{stat.trend}</span>
          </div>
        ))}
      </div>

      {/* Quick Action */}
      <button
        onClick={onOpenChat}
        className={`w-full py-4 rounded-2xl ${agent.bg} border ${agent.border} flex items-center justify-center gap-3 transition-all active:scale-95`}
      >
        <MessageSquare className={agent.color} size={20} />
        <span className={`font-bold ${agent.color}`}>Start Conversation</span>
        <ChevronRight className={agent.color} size={16} />
      </button>

      {/* Live Activity */}
      <div className="glass-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Activity size={15} className={agent.color} />
          <h3 className="text-sm font-semibold text-white">Live Activity</h3>
        </div>
        <div className="space-y-3">
          {data.logs.map((log, i) => (
            <div key={i} className="flex gap-3 items-start">
              <span className="text-[10px] text-zinc-600 w-6 flex-shrink-0 mt-0.5">{log.time}</span>
              <p className="text-xs text-zinc-400 leading-relaxed">{log.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* NVIDIA Power Card */}
      <div className="glass-card p-4 bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-purple-500/20" style={{border:"1px solid rgba(139,92,246,0.2)"}}>
        <div className="flex items-center gap-2 mb-2">
          <Brain size={16} className="text-purple-400" />
          <span className="text-sm font-semibold text-white">NVIDIA NIM</span>
          <span className="ml-auto text-xs text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full">Ultra-Premium</span>
        </div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Powered by <span className="text-purple-300 font-medium">{agent.model}</span> — 
          Async streaming with permanent memory. Light-speed inference via NVIDIA infrastructure.
        </p>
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
    <div className="flex flex-col h-dvh overflow-hidden bg-[#050505]">
      {/* ── Header ── */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-white/5 flex-shrink-0"
        style={{ paddingTop: "max(env(safe-area-inset-top), 12px)" }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg animate-pulse-glow">
            <Sparkles size={16} className="text-white" />
          </div>
          <div>
            <h1 className="font-black text-sm gradient-text leading-tight">Supreme Agent OS</h1>
            <p className="text-[10px] text-zinc-600">v3.0 · World-Class AI</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {view === "chat" && (
            <button onClick={() => setView("dashboard")} className="px-3 py-1.5 rounded-xl bg-white/5 text-xs text-zinc-400 border border-white/5">
              Dashboard
            </button>
          )}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center border border-white/5"
          >
            {menuOpen ? <X size={18} className="text-zinc-300" /> : <Menu size={18} className="text-zinc-300" />}
          </button>
        </div>
      </header>

      {/* ── Slide-down Agent Menu ── */}
      {menuOpen && (
        <div className="absolute top-0 left-0 right-0 z-50 animate-fade-in"
          style={{ paddingTop: "max(env(safe-area-inset-top), 60px)" }}>
          <div className="mx-3 mt-1 glass-panel p-4 shadow-2xl">
            <p className="text-xs text-zinc-500 font-medium mb-3 uppercase tracking-wider">Select Agent</p>
            <div className="space-y-2">
              {AGENTS.map(agent => {
                const Icon = agent.icon;
                const isActive = activeAgent.id === agent.id;
                return (
                  <button
                    key={agent.id}
                    onClick={() => switchAgent(agent)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                      isActive ? `${agent.bg} border ${agent.border}` : "hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl ${agent.bg} flex items-center justify-center`}>
                      <Icon className={agent.color} size={18} />
                    </div>
                    <div className="text-left flex-1">
                      <p className={`text-sm font-semibold ${isActive ? agent.color : "text-zinc-200"}`}>{agent.name}</p>
                      <p className="text-[11px] text-zinc-500">{agent.model}</p>
                    </div>
                    {isActive && <ChevronRight size={14} className={agent.color} />}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="fixed inset-0 -z-10" onClick={() => setMenuOpen(false)} />
        </div>
      )}

      {/* ── Active Agent Tab Bar ── */}
      <div className="flex gap-2 px-3 py-2 overflow-x-auto flex-shrink-0 border-b border-white/5 scrollbar-hide">
        {AGENTS.map(agent => {
          const Icon = agent.icon;
          const isActive = activeAgent.id === agent.id;
          return (
            <button
              key={agent.id}
              onClick={() => switchAgent(agent)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full whitespace-nowrap transition-all text-xs font-medium flex-shrink-0 ${
                isActive ? `${agent.bg} ${agent.color} border ${agent.border}` : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Icon size={12} />
              {agent.shortName}
            </button>
          );
        })}
      </div>

      {/* ── Content Area ── */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="px-3 pt-3">
          {view === "dashboard" ? (
            <DashboardView agent={activeAgent} onOpenChat={() => setView("chat")} />
          ) : (
            <div className="h-[calc(100dvh-130px)] flex flex-col">
              <ChatView agent={activeAgent} />
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Nav ── */}
      <nav className="flex justify-around border-t border-white/5 bg-black/40 backdrop-blur-xl flex-shrink-0 bottom-nav">
        {[
          { icon: LayoutDashboard, label: "Dashboard", v: "dashboard" as View },
          { icon: MessageSquare, label: "Chat", v: "chat" as View },
        ].map(item => {
          const Icon = item.icon;
          const isActive = view === item.v;
          return (
            <button
              key={item.v}
              onClick={() => setView(item.v)}
              className={`flex flex-col items-center py-3 px-6 gap-1 transition-colors ${
                isActive ? "text-purple-400" : "text-zinc-600 hover:text-zinc-400"
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
