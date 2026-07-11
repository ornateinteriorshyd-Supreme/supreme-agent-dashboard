"use client";
import { LayoutDashboard, MessageSquare, Plus, Settings, ChevronRight, User, Shield, Briefcase, Bot } from "lucide-react";

interface SidebarProps {
  onNavigate: (view: string) => void;
  activeAgent: string;
  setActiveAgent: (agent: string) => void;
}

export function Sidebar({ onNavigate, activeAgent, setActiveAgent }: SidebarProps) {
  
  const agents = [
    { id: "supreme", name: "Supreme Agent", icon: Shield, color: "text-purple-400" },
    { id: "marketing", name: "Marketing Agent", icon: Briefcase, color: "text-blue-400" },
    { id: "interior", name: "Interior Design Agent", icon: User, color: "text-emerald-400" },
    { id: "admin", name: "Admin Agent", icon: Settings, color: "text-rose-400" },
  ];

  const handleAgentClick = (id: string) => {
    setActiveAgent(id);
    onNavigate('dashboard'); // Always show their dashboard when clicked
  };

  return (
    <div className="w-64 h-[calc(100vh-2rem)] flex flex-col glass-panel m-4 overflow-hidden shadow-2xl flex-shrink-0 z-10">
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.5)]">
          <Bot className="text-white" size={24} />
        </div>
        <div>
          <h2 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">Supreme Core</h2>
          <p className="text-xs text-zinc-500 font-medium tracking-wider">v2.0 Orchestrator</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {agents.map(agent => (
          <div key={agent.id} className="space-y-1">
            <button 
              onClick={() => handleAgentClick(agent.id)}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-300 ${activeAgent === agent.id ? 'bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.05)] border border-white/10' : 'hover:bg-white/5 border border-transparent'}`}
            >
              <div className="flex items-center gap-3">
                <agent.icon className={agent.color} size={20} />
                <span className="font-medium text-sm text-zinc-200">{agent.name}</span>
              </div>
              <ChevronRight size={16} className={`text-zinc-500 transition-transform duration-300 ${activeAgent === agent.id ? 'rotate-90 text-zinc-300' : ''}`} />
            </button>
            
            {activeAgent === agent.id && (
              <div className="pl-11 pr-2 py-2 space-y-2 animate-in slide-in-from-top-2 duration-300">
                <button onClick={() => onNavigate('dashboard')} className="w-full flex items-center gap-3 p-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-colors">
                  <LayoutDashboard size={16} /> Dashboard
                </button>
                <button onClick={() => onNavigate('conversation')} className="w-full flex items-center gap-3 p-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-colors">
                  <MessageSquare size={16} /> New Conversation
                </button>
                <button onClick={() => onNavigate('integrations')} className="w-full flex items-center gap-3 p-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-white/5 transition-colors">
                  <Plus size={16} /> Add Integrations
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="p-4 border-t border-white/5 mt-auto">
        <button className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-zinc-300 transition-colors flex items-center justify-center gap-2 border border-white/5">
          <Settings size={18} /> System Settings
        </button>
      </div>
    </div>
  );
}
