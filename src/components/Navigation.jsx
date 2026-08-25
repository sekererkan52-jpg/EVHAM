import React from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Terminal, 
  Globe, 
  Server, 
  Radio, 
  Layers, 
  Search,
  MapPin,
  Flame,
  Clock
} from 'lucide-react';

export default function Navigation({
  activeTab = 'COMMAND_CENTER',
  setActiveTab,
  searchQuery = '',
  setSearchQuery,
  incidentCount = 0,
  criticalCount = 0,
  threatLevel = 'ELEVATED',
  onSelectIncident
}) {
  const tabs = [
    { id: 'COMMAND_CENTER', label: 'KOMUTA MERKEZİ', icon: Terminal, count: null },
    { id: 'INCIDENTS', label: 'OLAYLAR & İNCİDENT', icon: Activity, count: incidentCount, alert: criticalCount > 0 },
    { id: 'CYBER_INTEL', label: 'SİBER İSTİHBARAT', icon: ShieldAlert, count: null },
    { id: 'OUTAGES', label: 'KESİNTİLER & İSS', icon: Server, count: null },
    { id: 'MAPS', label: 'HARİTALAR (TR & GLOBAL)', icon: Globe, count: null }
  ];

  const getThreatLabel = () => {
    switch (threatLevel) {
      case 'CRITICAL': return 'KRİTİK TEHDİT';
      case 'HIGH': return 'YÜKSEK TEHDİT';
      case 'ELEVATED': return 'YÜKSELTİLMİŞ';
      case 'GUARDED': return 'NÖBET / DİKKAT';
      default: return 'NORMAL / DÜŞÜK';
    }
  };

  const getThreatBadgeClass = () => {
    switch (threatLevel) {
      case 'CRITICAL': return 'bg-red-500/20 border-red-500 text-red-400 animate-pulse';
      case 'HIGH': return 'bg-orange-500/20 border-orange-500 text-orange-400';
      case 'ELEVATED': return 'bg-yellow-500/20 border-yellow-500 text-yellow-400';
      case 'GUARDED': return 'bg-blue-500/20 border-blue-500 text-blue-400';
      default: return 'bg-emerald-500/20 border-emerald-500 text-emerald-400';
    }
  };

  return (
    <div className="w-full bg-[#05080c] border-b border-[var(--border-color)] px-2.5 sm:px-4 lg:px-6 py-2 flex flex-col md:flex-row items-center justify-between gap-2.5 font-mono">
      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto scrollbar-none">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs tracking-wider font-bold transition-all shrink-0 ${
                isActive
                  ? 'bg-[var(--primary-color)]/20 text-[var(--primary-color)] border border-[var(--primary-color)] shadow-[0_0_10px_var(--primary-glow)]'
                  : 'text-[var(--text-muted)] hover:text-white border border-transparent hover:border-gray-800'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[var(--primary-color)]' : 'text-gray-400'}`} />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                  tab.alert 
                    ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' 
                    : 'bg-black/60 text-gray-400 border border-gray-800'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Global Quick Search Input & Threat Status */}
      <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
        {/* Global Search Bar */}
        <div className="relative flex-1 md:w-72">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Olay, kurum, domain, IP, CVE ara..."
            className="w-full bg-black/60 border border-[var(--border-color)] text-xs text-[var(--text-main)] rounded pl-8 pr-2.5 py-1.5 outline-none focus:border-[var(--primary-color)] font-mono placeholder:text-gray-600 transition-all"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1.5 text-xs text-gray-500 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* Global Threat Level Pill */}
        <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-bold ${getThreatBadgeClass()}`}>
          <span className="w-2 h-2 rounded-full bg-current animate-ping" />
          <span>TEHDİT: {getThreatLabel()}</span>
        </div>
      </div>
    </div>
  );
}
