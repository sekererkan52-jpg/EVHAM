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

import { playKeyClick } from '../utils/audio';

export default function Navigation({
  activeTab = 'COMMAND_CENTER',
  setActiveTab,
  searchQuery = '',
  setSearchQuery,
  incidentCount = 0,
  criticalCount = 0,
  threatLevel = 'ELEVATED',
  data = {},
  onSelectIncident,
  onSelectAttack
}) {
  const [searchOpen, setSearchOpen] = React.useState(false);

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
      case 'CRITICAL': return 'border-red-500 bg-red-950/60 text-red-300 shadow-[0_0_12px_rgba(255,42,85,0.3)] animate-pulse';
      case 'HIGH': return 'border-orange-500 bg-orange-950/60 text-orange-300';
      case 'ELEVATED': return 'border-yellow-500 bg-yellow-950/60 text-yellow-300';
      case 'GUARDED': return 'border-blue-500 bg-blue-950/60 text-blue-300';
      default: return 'border-emerald-500 bg-emerald-950/60 text-emerald-300';
    }
  };

  const query = (searchQuery || '').trim().toLowerCase();
  
  const searchResults = React.useMemo(() => {
    if (!query || query.length < 2) return null;

    const matchedNews = (data.news || []).filter(n => 
      (n.title && n.title.toLowerCase().includes(query)) ||
      (n.turkishTitle && n.turkishTitle.toLowerCase().includes(query)) ||
      (n.snippet && n.snippet.toLowerCase().includes(query)) ||
      (n.turkishSnippet && n.turkishSnippet.toLowerCase().includes(query)) ||
      (n.source && n.source.toLowerCase().includes(query))
    ).slice(0, 4);

    const matchedAttacks = (data.cyberThreats?.ddosAttacks || []).filter(a => 
      (a.targetCountry && a.targetCountry.toLowerCase().includes(query)) ||
      (a.originCountry && a.originCountry.toLowerCase().includes(query)) ||
      (a.vector && a.vector.toLowerCase().includes(query)) ||
      (a.targetSector && a.targetSector.toLowerCase().includes(query))
    ).slice(0, 3);

    const matchedLeaks = (data.cyberThreats?.leakReports || []).filter(l => 
      (l.title && l.title.toLowerCase().includes(query)) ||
      (l.turkishTitle && l.turkishTitle.toLowerCase().includes(query)) ||
      (l.organization && l.organization.toLowerCase().includes(query)) ||
      (l.actor && l.actor.toLowerCase().includes(query)) ||
      (l.dataType && l.dataType.toLowerCase().includes(query))
    ).slice(0, 3);

    const matchedCves = (data.cyberThreats?.cves || []).filter(c => 
      (c.id && c.id.toLowerCase().includes(query)) ||
      (c.title && c.title.toLowerCase().includes(query)) ||
      (c.turkishTitle && c.turkishTitle.toLowerCase().includes(query)) ||
      (c.description && c.description.toLowerCase().includes(query)) ||
      (c.turkishDescription && c.turkishDescription.toLowerCase().includes(query))
    ).slice(0, 3);

    const matchedServices = (data.globalServices || []).filter(s => 
      (s.name && s.name.toLowerCase().includes(query)) ||
      (s.category && s.category.toLowerCase().includes(query))
    ).slice(0, 3);

    const matchedIsps = (data.ispStatuses || []).filter(i => 
      (i.name && i.name.toLowerCase().includes(query)) ||
      (i.asNumber && i.asNumber.toLowerCase().includes(query)) ||
      (i.asn && i.asn.toLowerCase().includes(query))
    ).slice(0, 3);

    const totalCount = matchedNews.length + matchedAttacks.length + matchedLeaks.length + matchedCves.length + matchedServices.length + matchedIsps.length;

    return {
      totalCount,
      news: matchedNews,
      attacks: matchedAttacks,
      leaks: matchedLeaks,
      cves: matchedCves,
      services: matchedServices,
      isps: matchedIsps
    };
  }, [query, data]);

  return (
    <div className="border-b border-[var(--border-color)] bg-black/40 px-2.5 sm:px-4 py-2 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 relative z-30">
      
      <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playKeyClick();
                setActiveTab(tab.id);
              }}
              className={`px-3 py-1.5 rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                isActive
                  ? 'bg-[var(--primary-color)] text-black shadow-[0_0_12px_var(--primary-glow)]'
                  : 'bg-black/60 text-[var(--text-muted)] hover:text-white hover:bg-black/80 border border-[var(--border-color)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-0.5 ${
                  tab.alert ? 'bg-red-500 text-white animate-pulse' : isActive ? 'bg-black text-[var(--primary-color)]' : 'bg-gray-800 text-gray-300'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2.5 w-full md:w-auto justify-end relative">
        <div className="relative flex-1 md:w-80">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearchOpen(false);
            }}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Olay, kurum, domain, IP, CVE ara..."
            className="w-full bg-black/80 border border-[var(--border-color)] text-xs text-[var(--text-main)] rounded pl-8 pr-7 py-1.5 outline-none focus:border-[var(--primary-color)] font-mono placeholder:text-gray-600 transition-all shadow-inner"
          />
          {searchQuery && (
            <button 
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(false);
              }}
              className="absolute right-2.5 top-2 text-xs text-gray-400 hover:text-white"
            >
              ✕
            </button>
          )}

          {searchOpen && searchResults && (
            <div className="absolute right-0 top-full mt-1.5 w-full sm:w-[460px] bg-[#05080e]/95 border border-[var(--primary-color)]/70 rounded shadow-[0_10px_30px_rgba(0,0,0,0.9)] backdrop-blur-xl p-3 z-50 font-mono text-xs space-y-2.5 max-h-[420px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="text-[10px] text-[var(--text-muted)] font-bold flex items-center gap-1">
                  <Search className="w-3 h-3 text-[var(--primary-color)]" />
                  ARAMA SONUÇLARI ({searchResults.totalCount} EŞLEŞME)
                </span>
                <button
                  onClick={() => setSearchOpen(false)}
                  className="text-[10px] text-gray-500 hover:text-white"
                >
                  Kapat [ESC]
                </button>
              </div>

              {searchResults.totalCount === 0 ? (
                <div className="py-4 text-center text-[var(--text-muted)] text-[11px]">
                  "{searchQuery}" ile eşleşen canlı istihbarat veya kayıt bulunamadı.
                </div>
              ) : (
                <div className="space-y-3">
                  {(searchResults.leaks.length > 0 || searchResults.attacks.length > 0) && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-red-400 font-bold block">🚨 SİBER SALDIRI & SIZINTILAR</span>
                      {searchResults.leaks.map((leak, idx) => (
                        <div
                          key={leak.id || idx}
                          onClick={() => {
                            playKeyClick();
                            if (onSelectIncident) {
                              onSelectIncident({
                                id: leak.id,
                                title: leak.turkishTitle || leak.title || leak.organization,
                                type: 'VERİ_SIZINTISI',
                                typeLabel: 'Veri Sızıntısı İhbarı',
                                status: leak.status || 'İNCELEMEDE',
                                severity: leak.severity || 'KRİTİK',
                                region: leak.isTurkishEntity ? 'TÜRKİYE' : 'GLOBAL',
                                regionFlag: leak.isTurkishEntity ? '🇹🇷' : '🌐',
                                startedAt: leak.date || new Date().toISOString(),
                                updatedAt: leak.date || new Date().toISOString(),
                                confidenceScore: leak.isDemo ? 50 : 80,
                                confidenceLevel: leak.isDemo ? 'DEMO' : 'ORTA',
                                sourcesCount: 1,
                                sources: [{ name: leak.actor || 'İstihbarat Kaynağı', type: 'SECURITY_RESEARCHER', url: leak.sourceUrl, reliability: 0.75 }],
                                affectedSystems: { services: [leak.organization || 'Kurum'], regions: [leak.isTurkishEntity ? 'Türkiye' : 'Global'] },
                                timeline: [{ time: 'İhbar', event: 'Sızıntı Kaydı', detail: leak.turkishDescription || leak.description || '' }]
                              });
                            }
                            setSearchOpen(false);
                          }}
                          className="p-1.5 rounded bg-black/60 border border-red-900/40 hover:border-red-500 cursor-pointer flex items-center justify-between gap-2"
                        >
                          <span className="text-white font-bold truncate">{leak.turkishTitle || leak.title || leak.organization}</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-red-950 text-red-300 shrink-0">{leak.recordCount || 'İHBAR'}</span>
                        </div>
                      ))}
                      {searchResults.attacks.map((atk, idx) => (
                        <div
                          key={atk.id || idx}
                          onClick={() => {
                            playKeyClick();
                            if (onSelectAttack) onSelectAttack(atk);
                            setSearchOpen(false);
                          }}
                          className="p-1.5 rounded bg-black/60 border border-yellow-900/40 hover:border-yellow-500 cursor-pointer flex items-center justify-between gap-2"
                        >
                          <span className="text-white font-bold truncate">{atk.originCountry} ➔ {atk.targetCountry}</span>
                          <span className="text-[9px] text-yellow-300 shrink-0 font-bold">{atk.peakBandwidth}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.cves.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-orange-400 font-bold block">💥 ZERO-DAY & KRİTİK CVE</span>
                      {searchResults.cves.map((cve, idx) => (
                        <a
                          key={idx}
                          href={cve.link}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded bg-black/60 border border-orange-900/40 hover:border-orange-500 flex items-center justify-between gap-2 block"
                        >
                          <span className="text-orange-300 font-bold">{cve.id}</span>
                          <span className="text-[10px] text-gray-400 truncate">{cve.turkishTitle || cve.turkishDescription || cve.description}</span>
                          <span className="text-[9px] px-1.5 py-0.2 bg-red-950 text-red-300 font-bold shrink-0">{cve.score ?? '?'}</span>
                        </a>
                      ))}
                    </div>
                  )}

                  {searchResults.news.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-cyan-400 font-bold block">📰 İSTİHBARAT & HABERLER</span>
                      {searchResults.news.map((item, idx) => (
                        <a
                          key={idx}
                          href={item.link}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded bg-black/60 border border-cyan-900/40 hover:border-cyan-500 flex items-center justify-between gap-2 block"
                        >
                          <span className="text-gray-200 truncate">{item.title}</span>
                          <span className="text-[9px] text-gray-500 shrink-0">[{item.source}]</span>
                        </a>
                      ))}
                    </div>
                  )}

                  {(searchResults.services.length > 0 || searchResults.isps.length > 0) && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-emerald-400 font-bold block">🌐 BULUT & İSS ALTYAPISI</span>
                      {searchResults.services.map((svc, idx) => (
                        <div
                          key={idx}
                          className="p-1.5 rounded bg-black/60 border border-emerald-900/40 flex items-center justify-between gap-2"
                        >
                          <span className="text-white font-bold">{svc.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${svc.status === 'OPERATIONAL' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}`}>
                            {svc.status}
                          </span>
                        </div>
                      ))}
                      {searchResults.isps.map((isp, idx) => (
                        <div
                          key={isp.id || idx}
                          className="p-1.5 rounded bg-black/60 border border-emerald-900/40 flex items-center justify-between gap-2"
                        >
                          <span className="text-white font-bold">{isp.name} ({isp.asNumber || isp.asn || 'ASN'})</span>
                          <span className="text-[9px] text-cyan-300">{isp.avgLatencyMs != null ? `${isp.avgLatencyMs}ms` : 'Ölçüm yok'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-bold ${getThreatBadgeClass()} shrink-0`}>
          <span className="w-2 h-2 rounded-full bg-current animate-ping" />
          <span>TEHDİT: {getThreatLabel()}</span>
        </div>
      </div>
    </div>
  );
}
