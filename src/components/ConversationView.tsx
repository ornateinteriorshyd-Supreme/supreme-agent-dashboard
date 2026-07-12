"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Bot, User as UserIcon, Paperclip, Loader2 } from "lucide-react";

export function ConversationView({ activeAgent = "interior" }: { activeAgent?: string }) {
  const [messages, setMessages] = useState([
    { role: "agent", text: `Supreme Core is online. Connecting to ${activeAgent.toUpperCase()} Agent powered by NVIDIA NIM...` },
    { role: "agent", text: "Ready for your instructions." }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getAgentName = () => {
    switch(activeAgent) {
      case 'marketing': return 'Marketing Agent';
      case 'interior': return 'Interior Design Agent';
      case 'admin': return 'Admin Agent';
      default: return 'Supreme Agent';
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch(`https://supreme-agent-backend-production.up.railway.app/api/chat/${activeAgent}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage })
      });

      if (!response.ok) {
        throw new Error("Failed to reach Supreme Backend");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");

      if (!reader) {
        throw new Error("No reader available");
      }

      setMessages(prev => [...prev, { role: "agent", text: "" }]);
      setIsLoading(false);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        
        setMessages(prev => {
          const newMessages = [...prev];
          const lastIndex = newMessages.length - 1;
          newMessages[lastIndex] = {
            ...newMessages[lastIndex],
            text: newMessages[lastIndex].text + chunk
          };
          return newMessages;
        });
      }
    } catch (error: any) {
      setMessages(prev => [...prev, { role: "agent", text: `[SYSTEM ERROR]: ${error.message}` }]);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black/20 rounded-xl border border-white/5 overflow-hidden shadow-lg">
      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center shadow-[0_0_10px_rgba(16,185,129,0.3)]">
            <Bot className="text-emerald-400" size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-white tracking-wide">{getAgentName()}</h3>
            <p className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span> Online & NVIDIA Powered
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-purple-500/20 text-purple-400' : 'bg-white/10 text-emerald-400'}`}>
              {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} />}
            </div>
            <div className={`p-3.5 rounded-2xl ${msg.role === 'user' ? 'bg-gradient-to-br from-purple-600/30 to-blue-600/30 text-blue-50 rounded-tr-none border border-purple-500/20' : 'bg-white/5 text-zinc-200 rounded-tl-none border border-white/5'}`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-white/10 text-emerald-400">
              <Bot size={16} />
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 text-zinc-200 rounded-tl-none border border-white/5 flex items-center gap-2">
              <Loader2 size={16} className="animate-spin text-emerald-400" />
              <span className="text-sm">Agent is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-4 border-t border-white/5 bg-white/5">
        <div className="flex items-center gap-2 bg-black/40 p-2 rounded-xl border border-white/10 focus-within:border-purple-500/50 transition-colors">
          <button className="p-2 text-zinc-400 hover:text-white transition-colors">
            <Paperclip size={20} />
          </button>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Give high-speed instructions to ${getAgentName()}...`} 
            className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-zinc-500"
            disabled={isLoading}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg transition-colors shadow-[0_0_10px_rgba(139,92,246,0.3)]"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
