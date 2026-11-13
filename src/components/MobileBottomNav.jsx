import React from 'react';
import { 
  Activity, 
  Globe, 
  Flame, 
  Server, 
  Terminal, 
  Smartphone,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { playKeyClick } from '../utils/audio';

export default function MobileBottomNav({
  activeTab,
  setActiveTab,
  outagesCount = 0,
  attacksCount = 0,
  onOpenTerminal,
  onOpenMobileSimulator,
  uiMode,
  setUiMode
}) {
  const navItems = [
    { id: 'DASHBOARD', retroId: 'COMMAND_CENTER', label: 'Radar', icon: Activity },
    { id: 'MAPS', retroId: 'MAPS', label: 'Harita', icon: Globe },
    { id: 'THREATS', retroId: 'CYBER_INTEL', label: 'DDoS', icon: Flame, badge: attacksCount > 0 ? attacksCount : null },
    { id: 'INFRASTRUCTURE', retroId: 'OUTAGES', label: 'İSS/Bulut', icon: Server, badge: outagesCount > 0 ? outagesCount : null, alert: outagesCount > 0 },
    { id: 'TERMINAL', retroId: 'TERMINAL', label: 'SOC CLI', icon: Terminal, action: onOpenTerminal },
    { id: 'SIMULATOR', label: 'Cihaz Test', icon: Smartphone, action: onOpenMobileSimulator }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#030712]/95 backdrop-blur-2xl border-t border-slate-800/90 px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_25px_rgba(0,0,0,0.8)] font-mono select-none">
      <div className="flex items-center justify-around gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isCurrentActive = uiMode === 'modern' 
            ? activeTab === item.id 
            : activeTab === (item.retroId || item.id);

          return (
            <button
              key={item.id}
              onClick={() => {
                playKeyClick();
                if (item.action) {
                  item.action();
                } else {
                  if (uiMode === 'modern') {
                    setActiveTab(item.id);
                  } else {
                    setActiveTab(item.retroId || item.id);
                  }
                }
              }}
              className={`relative flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all min-w-[52px] ${
                isCurrentActive
                  ? 'text-cyan-400 bg-cyan-950/40 border border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                  : 'text-slate-400 hover:text-slate-200 active:scale-95'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isCurrentActive ? 'scale-110 stroke-[2.5]' : 'stroke-2'}`} />
                {item.badge && (
                  <span className={`absolute -top-1.5 -right-2 text-[9px] font-bold px-1.5 py-0.2 rounded-full font-mono ${
                    item.alert ? 'bg-rose-500 text-white animate-pulse' : 'bg-cyan-500 text-black'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-0.5 tracking-tight font-medium ${isCurrentActive ? 'font-bold text-cyan-300' : 'text-slate-400'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
