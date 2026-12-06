import React, { useState, useMemo } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Terminal, 
  Globe, 
  Server, 
  Radio, 
  Zap, 
  Wifi, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Download, 
  Bell, 
  Sliders, 
  RefreshCw, 
  ExternalLink, 
  Lock, 
  Database, 
  Layers, 
  ChevronRight,
  TrendingUp,
  Cpu,
  MapPin,
  Flame,
  Clock,
  Sparkles,
  ArrowUpRight,
  Eye,
  Crosshair,
  Maximize2,
  Smartphone
} from 'lucide-react';
import TurkeyThreatMap from './TurkeyThreatMap';
import GlobalThreatMapBox from './GlobalThreatMapBox';
import TurkeyStatusPanel from './TurkeyStatusPanel';
import CyberAttackBox from './CyberAttackBox';
import CveRadarBox from './CveRadarBox';
import CloudStatusBox from './CloudStatusBox';
import IspStatusBox from './IspStatusBox';
import TechNewsBox from './TechNewsBox';
import SelfHealingConsole from './SelfHealingConsole';
import LiveFeedStream from './LiveFeedStream';
import IncidentManagementView from './IncidentManagementView';
import CyberIntelligencePanel from './CyberIntelligencePanel';
import SocCommandTerminal from './SocCommandTerminal';
import { playKeyClick } from '../utils/audio';

export default function ModernPortalView({
  data = {},
  allIncidents = [],
  allCorrelations = [],
  onSelectIncident,
  onSelectAttack,
  onHealSource,
  healingSourceId,
  onOpenDefconModal,
  onOpenProvenanceModal,
  onOpenWebhookModal,
  onOpenTerminal,
  onOpenMobileSimulator,
  onExportSitrep,
  onSimulateThreat,
  onRefresh,
  isRefreshing,
  countdown,
  refreshInterval,
  wsConnected,
  uiMode,
  setUiMode
}) {
  const [activeTab, setActiveTab] = useState('DASHBOARD'); // 'DASHBOARD', 'MAPS', 'THREATS', 'INFRASTRUCTURE', 'INCIDENTS', 'TERMINAL'
  const [searchQuery, setSearchQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState('ALL');

  const meta = data?.meta || {};
  const defcon = meta?.defconLevel || 5;

  const defconStyles = {
    1: { bg: 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-rose-500/20', badge: 'bg-rose-500 text-white', label: 'DEFCON 1 // KRİTİK ALARM' },
    2: { bg: 'bg-orange-500/20 text-orange-300 border-orange-500/50 shadow-orange-500/20', badge: 'bg-orange-500 text-white', label: 'DEFCON 2 // YÜKSEK TEHDİT' },
    3: { bg: 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-amber-500/20', badge: 'bg-amber-500 text-black', label: 'DEFCON 3 // ANOMALİ İZLEME' },
    4: { bg: 'bg-blue-500/20 text-blue-300 border-blue-500/50 shadow-blue-500/20', badge: 'bg-blue-500 text-white', label: 'DEFCON 4 // NÖBET MODU' },
    5: { bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-emerald-500/20', badge: 'bg-emerald-500 text-black', label: 'DEFCON 5 // SAKİN / NORMAL' }
  };

  const currentDefcon = defconStyles[defcon] || defconStyles[5];

  // Global KPIs from live telemetry
  const ddosList = data?.cyberThreats?.ddosAttacks || [];
  const cveList = data?.cyberThreats?.cves || [];
  const leakList = data?.cyberThreats?.leakReports || [];
  const ispList = data?.ispStatuses || [];
  const serviceList = data?.globalServices || [];
  const incidentList = data?.incidentLogs || [];
  const effectiveIncidents = allIncidents && allIncidents.length > 0 ? allIncidents : incidentList;

  const topAttack = ddosList[0] || null;
  const criticalCves = cveList.filter(c => (c.score && c.score >= 9.0) || (c.cvssScore && c.cvssScore >= 9.0) || c.severity === 'CRITICAL');
  const trOutages = ispList.filter(i => i.status !== 'OPERATIONAL').length + serviceList.filter(s => s.status !== 'OPERATIONAL').length;
  const totalMonitoredInfra = ispList.length + serviceList.length;
  const operationalInfra = ispList.filter(i => i.status === 'OPERATIONAL').length + serviceList.filter(s => s.status === 'OPERATIONAL').length;
  const infraHealthPct = totalMonitoredInfra > 0 ? Math.round((operationalInfra / totalMonitoredInfra) * 100) : 0;
  const healthySources = meta.healthySourcesCount ?? (data?.sourcesHealth || []).filter(s => s.status === 'HEALTHY').length;
  const totalSources = meta.totalSourcesCount ?? (data?.sourcesHealth || []).length;
  const sourceHealthPct = totalSources > 0 ? Math.round((healthySources / totalSources) * 100) : 0;

  // Real-time Search Query Filter
  const query = (searchQuery || '').trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!query || query.length < 2) return null;
    const matchedNews = (data.news || []).filter(n => 
      (n.title && n.title.toLowerCase().includes(query)) ||
      (n.snippet && n.snippet.toLowerCase().includes(query))
    ).slice(0, 3);
    const matchedAttacks = (ddosList || []).filter(a =>
      (a.targetCountry && a.targetCountry.toLowerCase().includes(query)) ||
      (a.originCountry && a.originCountry.toLowerCase().includes(query)) ||
      (a.vector && a.vector.toLowerCase().includes(query))
    ).slice(0, 3);
    const matchedCves = (cveList || []).filter(c =>
      (c.id && c.id.toLowerCase().includes(query)) ||
      (c.title && c.title.toLowerCase().includes(query)) ||
      (c.turkishTitle && c.turkishTitle.toLowerCase().includes(query))
    ).slice(0, 3);
    const matchedIsps = (ispList || []).filter(i =>
      (i.name && i.name.toLowerCase().includes(query)) ||
      (i.asNumber && i.asNumber.toLowerCase().includes(query)) ||
      (i.asn && i.asn.toLowerCase().includes(query))
    ).slice(0, 3);

    return {
      total: matchedNews.length + matchedAttacks.length + matchedCves.length + matchedIsps.length,
      news: matchedNews,
      attacks: matchedAttacks,
      cves: matchedCves,
      isps: matchedIsps
    };
  }, [query, data.news, ddosList, cveList, ispList]);

  const tabs = [
    { id: 'DASHBOARD', label: 'Komuta Paneli', icon: Activity },
    { id: 'MAPS', label: 'Taktik Haritalar', icon: Globe, badge: 'TR & Global' },
    { id: 'THREATS', label: 'Siber İstihbarat & DDoS', icon: Flame, badge: `${ddosList.length + cveList.length}` },
    { id: 'INFRASTRUCTURE', label: 'Altyapı & İSS Kesintileri', icon: Server, badge: trOutages > 0 ? `${trOutages} Kesinti` : '100% Aktif' },
    { id: 'INCIDENTS', label: 'Olay Yönetimi & SOC', icon: ShieldAlert, badge: effectiveIncidents.length > 0 ? `${effectiveIncidents.length}` : null },
    { id: 'TERMINAL', label: 'SOC Terminali', icon: Terminal }
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* 1. TOP MODERN NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#030712]/80 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
          
          {/* Logo & Platform Info */}
          <div className="flex items-center gap-3.5">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl overflow-hidden bg-[#030812] border border-cyan-500/40 shadow-lg shadow-cyan-500/15">
              <img src="/icons/evham-logo.svg" alt="EVHAM Logo" className="w-full h-full object-contain" />
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#030712]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-400 bg-clip-text text-transparent">
                  EVHAM
                </h1>
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-800 text-cyan-300 font-mono font-bold tracking-wider">
                  OMNI-INTEL V2
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-950/80 border border-red-800 text-red-300 font-mono text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                  🇹🇷 TR ÖNCELİKLİ
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-2">
                <span>Ulusal Siber Tehdit & Sızıntı İstihbaratı Platformu</span>
                <span>•</span>
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {wsConnected ? 'Gerçek Zamanlı WebSocket' : 'Otomatik Canlı Akış'}
                </span>
              </p>
            </div>
          </div>

          {/* Center DEFCON Status & Live Timer HUD */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => {
                playKeyClick();
                onOpenDefconModal && onOpenDefconModal();
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 tracking-wider transition-all hover:scale-105 shadow-md ${currentDefcon.bg}`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>{currentDefcon.label}</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-black/40 rounded border border-white/10">YÖNET</span>
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono">
              <span className="text-slate-400 text-[11px]">Yenileme:</span>
              <span className="font-bold text-cyan-400 min-w-[24px] text-right">{countdown}s</span>
              <div className="w-8 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-1000"
                  style={{ width: `${Math.min(100, Math.max(0, (countdown / (refreshInterval || 30)) * 100))}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Action Tools & Theme Switcher */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* View Mode Toggle: Modern vs Retro */}
            <button
              onClick={() => {
                playKeyClick();
                setUiMode(uiMode === 'modern' ? 'retro' : 'modern');
              }}
              title="Görünüm Modunu Değiştir (Modern Portal ⇋ Retro Terminal)"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 text-xs font-mono font-bold transition-all shadow-md shadow-cyan-500/10"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{uiMode === 'modern' ? 'MODERN PORTAL' : 'RETRO TERMİNAL'}</span>
            </button>

            {/* Direct Switch to Mobile App */}
            <button
              onClick={() => {
                playKeyClick();
                setUiMode('mobile');
              }}
              title="Özel Tasarlanmış Mobil Uygulama Deneyimine Geç"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-500/20 to-indigo-500/20 border border-purple-500/40 text-purple-300 hover:bg-purple-500/30 text-xs font-mono font-bold transition-all shadow-md shadow-purple-500/10"
            >
              <Smartphone className="w-3.5 h-3.5 text-purple-400" />
              <span>MOBİL APP</span>
            </button>

            {/* Provenance / Data Sources Inspector */}
            <button
              onClick={() => {
                playKeyClick();
                onOpenProvenanceModal && onOpenProvenanceModal();
              }}
              title="Veri Kaynakları Kökeni ve Denetim İzi"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-mono transition-all"
            >
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden xl:inline">KAYNAKLAR</span>
            </button>

            {/* Webhook Settings */}
            <button
              onClick={() => {
                playKeyClick();
                onOpenWebhookModal && onOpenWebhookModal();
              }}
              title="Webhook & Telegram Bildirim Ayarları"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 text-slate-300 hover:text-white text-xs font-mono transition-all"
            >
              <Bell className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden xl:inline">WEBHOOK</span>
            </button>

            {/* SITREP Download */}
            <button
              onClick={() => {
                playKeyClick();
                onExportSitrep();
              }}
              title="SITREP Durum Raporunu İndir"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-mono transition-all"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">SİTREP</span>
            </button>

            {/* CLI Terminal */}
            <button
              onClick={() => {
                playKeyClick();
                onOpenTerminal();
              }}
              title="Siber Güvenlik Komut Satırını Aç"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-mono transition-all"
            >
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>CLI</span>
            </button>

            {/* Mobile App Simulator Launch Button */}
            <button
              onClick={() => {
                playKeyClick();
                onOpenMobileSimulator && onOpenMobileSimulator();
              }}
              title="Mobil Cihaz Test Laboratuvarı ve Gerçek Telefon Bağlantısı"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-950/40 border border-purple-800/60 hover:bg-purple-900/60 text-purple-300 text-xs font-mono font-bold transition-all shadow-sm"
            >
              <Smartphone className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span className="hidden sm:inline">MOBİL TEST</span>
            </button>

            {/* Test Simulation Protected Action */}
            <button
              onClick={() => {
                playKeyClick();
                if (window.confirm('⚠️ SİBER TAARRUZ TESTİ:\n\n1.42 Tbps tepe hacimli test saldırısı simüle edilecek. Onaylıyor musunuz?')) {
                  onSimulateThreat();
                }
              }}
              title="Kritik Tehdit Alarmı Test Simülasyonu"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-950/40 border border-rose-800/60 hover:bg-rose-900/60 text-rose-300 text-xs font-mono font-bold transition-all shadow-sm"
            >
              <Zap className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>TEST</span>
            </button>

            {/* Refresh Button */}
            <button
              onClick={() => {
                playKeyClick();
                onRefresh();
              }}
              disabled={isRefreshing}
              title="Verileri Canlı Yenile"
              className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          </div>

        </div>

        {/* 2. MODERN NAVIGATION TABS */}
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 pt-1 pb-2 flex items-center justify-between gap-4 border-t border-slate-800/40 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    playKeyClick();
                    setActiveTab(t.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold shadow-lg shadow-cyan-500/20'
                      : 'bg-slate-900/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{t.label}</span>
                  {t.badge && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                      isActive ? 'bg-black/30 text-white' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative hidden md:flex items-center w-80">
            <Search className="w-3.5 h-3.5 absolute left-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Olay, IP, CVE veya Kurum ara..."
              className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 focus:border-cyan-500 text-xs text-slate-100 placeholder-slate-500 outline-none transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 text-xs text-slate-500 hover:text-white"
              >
                ✕
              </button>
            )}

            {/* Live Search Results Dropdown */}
            {searchResults && (
              <div className="absolute top-full mt-2 right-0 w-96 bg-[#030712]/95 border border-cyan-500/40 rounded-2xl shadow-2xl z-50 p-3 max-h-96 overflow-y-auto font-mono text-xs space-y-2.5 backdrop-blur-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 text-[11px] text-slate-400">
                  <span>Arama Sonuçları ({searchResults.total})</span>
                  <span className="text-cyan-400 font-bold">"{searchQuery}"</span>
                </div>

                {searchResults.total === 0 ? (
                  <div className="py-4 text-center text-slate-500 text-xs">Eşleşen sonuç bulunamadı</div>
                ) : (
                  <>
                    {searchResults.attacks.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-rose-400 font-bold uppercase">Siber Saldırılar</span>
                        {searchResults.attacks.map((a, i) => (
                          <div 
                            key={i} 
                            onClick={() => {
                              onSelectAttack && onSelectAttack(a);
                              setSearchQuery('');
                            }}
                            className="p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-800 cursor-pointer flex items-center justify-between"
                          >
                            <span className="text-white truncate">{a.originCountry} ➔ {a.targetCountry}</span>
                            <span className="text-rose-400 text-[10px] font-bold shrink-0">{a.peakBandwidth}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {searchResults.cves.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-amber-400 font-bold uppercase">Zafiyetler (CVE)</span>
                        {searchResults.cves.map((c, i) => (
                          <div 
                            key={i} 
                            onClick={() => setSearchQuery('')}
                            className="p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-800 cursor-pointer flex items-center justify-between"
                          >
                            <span className="text-cyan-300 font-bold">{c.id}</span>
                            <span className="text-slate-400 truncate text-[10px] ml-2">{c.turkishTitle || c.title}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {searchResults.isps.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-emerald-400 font-bold uppercase">İSS / Omurga</span>
                        {searchResults.isps.map((isp, i) => (
                          <div 
                            key={i} 
                            onClick={() => setSearchQuery('')}
                            className="p-1.5 rounded-lg bg-slate-900/60 hover:bg-slate-800 cursor-pointer flex items-center justify-between"
                          >
                            <span className="text-white">{isp.name}</span>
                            <span className={`text-[10px] font-bold ${isp.status === 'OPERATIONAL' ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {isp.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 3. MAIN DASHBOARD CONTENT */}
      <main className="max-w-[1920px] mx-auto p-4 sm:p-6 space-y-6">
        
        {/* EXECUTIVE SUMMARY KPI CARDS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          
          {/* Card 1: Peak DDoS Volumetric */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-cyan-500/30 transition-all shadow-xl">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-2">
              <span>ZİRVE TAARRUZ HACMİ</span>
              <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
            </div>
            <div className="text-2xl font-black text-rose-400 font-mono tracking-tight">
              {topAttack?.peakBandwidth || 'Ölçüm yok'}
            </div>
            <p className="text-xs text-slate-400 mt-1 truncate">
              {topAttack ? `${topAttack.vector}${topAttack.isSimulated ? ' (Simülasyon)' : ''}` : 'Aktif vektör yok'}
            </p>
          </div>

          {/* Card 2: Active Intelligence Stream */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-cyan-500/30 transition-all shadow-xl">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-2">
              <span>TOPLAM OLAY & HABER</span>
              <TrendingUp className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-cyan-400 font-mono tracking-tight">
              {effectiveIncidents.length} OLAY
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {(data?.news || []).length} Haber • {ddosList.length} Vektör
            </p>
          </div>

          {/* Card 3: Zero-Day & Critical CVEs */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-cyan-500/30 transition-all shadow-xl">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-2">
              <span>KRİTİK SIFIR-GÜN & CVE</span>
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 font-mono tracking-tight">
              {criticalCves.length} AKTİF
            </div>
            <p className="text-xs text-slate-400 mt-1">
              NIST NVD & CISA KEV Takipte
            </p>
          </div>

          {/* Card 4: National ISP & Cloud Health */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-cyan-500/30 transition-all shadow-xl">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-2">
              <span>İSS & BULUT SAĞLIĞI</span>
              <Wifi className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
              {totalMonitoredInfra > 0 ? `%${infraHealthPct} AKTİF` : 'Ölçüm yok'}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {operationalInfra}/{totalMonitoredInfra} Servis Operasyonel
            </p>
          </div>

          {/* Card 5: Collector & Source Resilience */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-950/90 border border-slate-800 hover:border-cyan-500/30 transition-all shadow-xl sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-2">
              <span>KAYNAK DAYANIKLILIĞI</span>
              <CheckCircle2 className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-blue-400 font-mono tracking-tight">
              {totalSources > 0 ? `%${sourceHealthPct} SAĞLIKLI` : 'Bekleniyor'}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {healthySources}/{totalSources} Veri Kaynağı Yayında
            </p>
          </div>

        </section>

        {/* VIEW ROUTING */}

        {/* TAB 1: EXECUTIVE DASHBOARD */}
        {activeTab === 'DASHBOARD' && (
          <div className="space-y-6">
            {/* Split Threat Maps Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-950/60 backdrop-blur-md">
                <TurkeyThreatMap data={data} heightClass="h-[540px]" />
              </div>
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-950/60 backdrop-blur-md">
                <GlobalThreatMapBox attacks={ddosList} onSelectAttack={onSelectAttack} heightClass="h-[540px]" />
              </div>
            </div>

            {/* Bottom 3-Column Intelligence Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-xl">
                <CyberAttackBox attacks={ddosList} onSelectAttack={onSelectAttack} heightClass="h-[480px]" />
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-xl">
                <CveRadarBox cves={cveList} heightClass="h-[480px]" />
              </div>
              <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-xl">
                <TechNewsBox news={data?.news || []} onSelectNews={onSelectIncident} heightClass="h-[480px]" />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TACTICAL MAPS */}
        {activeTab === 'MAPS' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-950/60 backdrop-blur-md">
              <TurkeyThreatMap data={data} heightClass="h-[680px]" />
            </div>
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-950/60 backdrop-blur-md">
              <GlobalThreatMapBox attacks={ddosList} onSelectAttack={onSelectAttack} heightClass="h-[680px]" />
            </div>
          </div>
        )}

        {/* TAB 3: CYBER THREATS & DDOS */}
        {activeTab === 'THREATS' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-xl">
              <CyberAttackBox attacks={ddosList} onSelectAttack={onSelectAttack} heightClass="h-[650px]" />
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-xl">
              <CveRadarBox cves={cveList} heightClass="h-[650px]" />
            </div>
          </div>
        )}

        {/* TAB 4: INFRASTRUCTURE & OUTAGES */}
        {activeTab === 'INFRASTRUCTURE' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-xl">
              <IspStatusBox isps={ispList} heightClass="h-[620px]" />
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-xl">
              <CloudStatusBox services={serviceList} heightClass="h-[620px]" />
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-xl">
              <SelfHealingConsole
                sources={data?.sourcesHealth || []}
                incidents={incidentList}
                onHealSource={onHealSource}
                healingSourceId={healingSourceId}
                heightClass="h-[620px]"
              />
            </div>
          </div>
        )}

        {/* TAB 5: INCIDENTS & SOC */}
        {activeTab === 'INCIDENTS' && (
          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/60 shadow-2xl p-4">
            <IncidentManagementView
              incidents={effectiveIncidents}
              onSelectIncident={onSelectIncident}
              onRefresh={onRefresh}
            />
          </div>
        )}

        {/* TAB 6: SOC COMMAND CLI */}
        {activeTab === 'TERMINAL' && (
          <div className="rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/80 shadow-2xl p-6 min-h-[600px]">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-400 font-mono">
                <Terminal className="w-5 h-5" />
                <span>EVHAM SOC DIAGNOSTICS & THREAT CLI</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400 font-mono">
                SESSION: ROOT@EVHAM-INTEL
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Komutlar: <code className="text-cyan-300 font-mono">help</code>, <code className="text-cyan-300 font-mono">status</code>, <code className="text-cyan-300 font-mono">threats</code>, <code className="text-cyan-300 font-mono">ping &lt;host&gt;</code>, <code className="text-cyan-300 font-mono">cve &lt;id&gt;</code>, <code className="text-cyan-300 font-mono">whois &lt;ip&gt;</code>
            </p>
            <SocCommandTerminal data={data} onClose={() => {}} inlineMode={true} />
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/60 bg-slate-950/40 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        EVHAM // OMNI-INTEL • Ulusal Siber Tehdit & Sızıntı İstihbaratı Terminali (Yerel Operasyon Modu)
      </footer>

    </div>
  );
}
