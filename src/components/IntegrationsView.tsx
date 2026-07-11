"use client";
import { useState } from "react";
import { QrCode, MessageCircle, Camera, Mail, Key, Globe, Plus, Trash2 } from "lucide-react";

export function IntegrationsView() {
  const [customSites, setCustomSites] = useState<{ id: number; url: string; user: string; pass: string }[]>([]);

  const addCustomSite = () => {
    setCustomSites([...customSites, { id: Date.now(), url: "", user: "", pass: "" }]);
  };

  const removeCustomSite = (id: number) => {
    setCustomSites(customSites.filter(site => site.id !== id));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
      {/* WhatsApp QR Section */}
      <div className="bg-black/20 border border-white/5 rounded-xl p-8 flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden">
        <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-50"></div>
        <div className="w-16 h-16 bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
          <QrCode className="text-emerald-400" size={32} />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">WhatsApp Web Link</h3>
        <p className="text-sm text-zinc-400 mb-8 max-w-sm leading-relaxed">
          Scan this QR code from your WhatsApp. No complex API keys required. Agents will automatically read and reply to your customers at light speed.
        </p>
        
        <div className="w-56 h-56 bg-white p-3 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.2)]">
          {/* Mock QR Code Pattern */}
          <div className="w-full h-full bg-[url('https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg')] bg-cover mix-blend-luminosity opacity-90 rounded-xl"></div>
        </div>
        <p className="text-sm font-medium text-emerald-400 mt-6 animate-pulse flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-400 rounded-full"></span> Waiting for scan...
        </p>
      </div>

      {/* Social Media Login Section */}
      <div className="bg-black/20 border border-white/5 rounded-xl p-8 shadow-lg overflow-y-auto">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <Key className="text-purple-400" size={20} /> Secure Credential Vault
        </h3>
        <p className="text-xs text-zinc-400 mb-6 leading-relaxed">
          Enter your credentials. Passwords are AES-256 encrypted immediately. Agents will use these to post autonomously across all platforms.
        </p>

        <div className="space-y-5">
          {/* Facebook Form */}
          <div className="space-y-2">
            <label className="text-xs font-semibold tracking-wide text-zinc-300 flex items-center gap-2 uppercase">
              <MessageCircle size={14} className="text-blue-500" /> Facebook
            </label>
            <div className="flex gap-3">
              <input type="text" placeholder="Username" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white outline-none focus:border-purple-500/50 transition-colors" />
              <input type="password" placeholder="Password" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white outline-none focus:border-purple-500/50 transition-colors" />
            </div>
          </div>

          {/* Instagram Form */}
          <div className="space-y-2">
            <label className="text-xs font-semibold tracking-wide text-zinc-300 flex items-center gap-2 uppercase">
              <Camera size={14} className="text-pink-500" /> Instagram
            </label>
            <div className="flex gap-3">
              <input type="text" placeholder="Username" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white outline-none focus:border-purple-500/50 transition-colors" />
              <input type="password" placeholder="Password" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white outline-none focus:border-purple-500/50 transition-colors" />
            </div>
          </div>
          
          {/* Mail Form */}
          <div className="space-y-2 pb-2 border-b border-white/5">
            <label className="text-xs font-semibold tracking-wide text-zinc-300 flex items-center gap-2 uppercase">
              <Mail size={14} className="text-amber-500" /> Email (SMTP)
            </label>
            <div className="flex gap-3">
              <input type="email" placeholder="Email Address" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white outline-none focus:border-purple-500/50 transition-colors" />
              <input type="password" placeholder="App Password" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2.5 text-sm text-white outline-none focus:border-purple-500/50 transition-colors" />
            </div>
          </div>

          {/* Dynamic Custom Websites */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold tracking-wide text-zinc-300 flex items-center gap-2 uppercase">
                <Globe size={14} className="text-emerald-500" /> Custom Websites
              </label>
              <button 
                onClick={addCustomSite}
                className="text-xs flex items-center gap-1 text-purple-400 hover:text-purple-300 transition-colors bg-purple-500/10 px-2 py-1 rounded-md"
              >
                <Plus size={12} /> Add Website
              </button>
            </div>

            {customSites.map((site) => (
              <div key={site.id} className="flex flex-col gap-2 p-3 bg-black/40 border border-white/5 rounded-lg animate-in slide-in-from-top-2 duration-200">
                <div className="flex gap-2">
                  <input type="url" placeholder="https://yourwebsite.com/admin" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white outline-none focus:border-purple-500/50" />
                  <button onClick={() => removeCustomSite(site.id)} className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex gap-2">
                  <input type="text" placeholder="Username" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white outline-none focus:border-purple-500/50" />
                  <input type="password" placeholder="Password" className="flex-1 bg-white/5 border border-white/10 rounded-lg p-2 text-sm text-white outline-none focus:border-purple-500/50" />
                </div>
              </div>
            ))}
            {customSites.length === 0 && (
              <p className="text-xs text-zinc-500 italic">No custom websites added yet.</p>
            )}
          </div>

          <button className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold p-3 rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(139,92,246,0.3)] hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] hover:-translate-y-0.5">
            Encrypt & Secure Details
          </button>
        </div>
      </div>
    </div>
  );
}
