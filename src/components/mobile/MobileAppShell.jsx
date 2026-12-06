import React, { useState } from 'react';
import { 
  Activity, 
  Globe, 
  Flame, 
  Server, 
  Terminal, 
  Radio, 
  ShieldAlert, 
  Sparkles, 
  RotateCcw,
  Smartphone
} from 'lucide-react';
import MobileFeedTab from './MobileFeedTab';
import MobileMapsTab from './MobileMapsTab';
import MobileThreatsTab from './MobileThreatsTab';
import MobileInfraTab from './MobileInfraTab';
import MobileToolsTab from './MobileToolsTab';
import MobileDetailSheet from './MobileDetailSheet';
import { playKeyClick } from '../../utils/audio';

export default function MobileAppShell({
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
  onExportSitrep,
  onSimulateThreat,
  onRefresh,
  isRefreshing,
  countdown = 30,
  refreshInterval = 30,
  wsConnected = false,
  soundEnabled,
  setSoundEnabled,
  crtEnabled,
  setCrtEnabled,
  uiMode,
  setUiMode
}) {
  const [activeTab, setActiveTab] = useState('FEED'); // 'FEED', 'MAPS', 'THREATS', 'INFRA', 'TOOLS'
  const [sheetState, setSheetState] = useState({
    isOpen: false,
    title: '',
    subtitle: '',
    badge: '',
    badgeType: 'danger',
    item: null,
    type: 'attack'
  });

  const meta = data?.meta || {};
  const defcon = meta?.defconLevel || 3;
  const ddosCount = data?.cyberThreats?.ddosAttacks?.length || 0;
  const outagesCount = (data?.ispStatuses || []).filter(i => i.status !== 'OPERATIONAL').length + 
                       (data?.globalServices || []).filter(s => s.status !== 'OPERATIONAL').length;

  const defconPillColors = {
    1: 'bg-rose-500 text-white border-rose-400 animate-pulse',
    2: 'bg-orange-500 text-white border-orange-400',
    3: 'bg-amber-500 text-black border-amber-400',
    4: 'bg-blue-500 text-white border-blue-400',
    5: 'bg-emerald-500 text-black border-emerald-400'
  };

  const openAttackSheet = (attack) => {
    setSheetState({
      isOpen: true,
      title: `${attack.originCountry} ➔ ${attack.targetCountry}`,
      subtitle: `${attack.vector || 'DDoS Flood'} • ${attack.targetSector || 'Ulusal Omurga'}`,
      badge: attack.peakBandwidth || 'DEFCON-1',
      badgeType: 'danger',
      item: attack,
      type: 'attack'
    });
    if (onSelectAttack) onSelectAttack(attack);
  };

  const openCveSheet = (cve) => {
    setSheetState({
      isOpen: true,
      title: cve.id,
      subtitle: cve.turkishTitle || cve.title,
      badge: `CVSS ${cve.score || cve.cvssScore || '9.8'}`,
      badgeType: 'warning',
      item: cve,
      type: 'cve'
    });
  };

  const openNodeSheet = (node) => {
    setSheetState({
      isOpen: true,
      title: `${node.name} Omurga Düğümü`,
      subtitle: `${node.region} Bölgesi • Kapasite: ${node.capacity || '10 Tbps'}`,
      badge: node.status || 'OPERATIONAL',
      badgeType: 'success',
      item: node,
      type: 'node'
    });
  };

  return (
    <div className="min-h-screen bg-[#060a12] text-slate-100 font-sans selection:bg-cyan-500 selection:text-black flex flex-col relative max-w-md mx-auto shadow-2xl overflow-x-hidden">
      
      {/* 1. Mobile App Top Bar */}
      <header className="sticky top-0 z-40 bg-[#060a12]/95 backdrop-blur-xl border-b border-slate-800/80 px-4 py-2.5 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between gap-2">
          
          {/* App Title & EVHAM Brand Logo */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl overflow-hidden border border-cyan-500/40 shadow-md shadow-cyan-500/20 bg-[#030812]">
              <img src="/icons/evham-logo.svg" alt="EVHAM Logo" className="w-full h-full object-contain" />
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#060a12]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-black text-white tracking-tight">EVHAM</h1>
                <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-cyan-950 text-cyan-300 font-mono font-bold border border-cyan-800">
                  MOBİL CTI
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>{wsConnected ? 'Canlı WebSocket' : `${countdown}s yenileme`}</span>
              </p>
            </div>
          </div>

          {/* Right Action Badges */}
          <div className="flex items-center gap-1.5">
            {/* DEFCON Pill Button */}
            <button
              onClick={() => {
                playKeyClick();
                onOpenDefconModal && onOpenDefconModal();
              }}
              className={`px-2 py-1 rounded-xl text-[10px] font-mono font-black tracking-wider border shadow-sm ${defconPillColors[defcon] || defconPillColors[3]}`}
            >
              DEFCON {defcon}
            </button>

            {/* Desktop / Modern Mode Switcher */}
            <button
              onClick={() => {
                playKeyClick();
                setUiMode && setUiMode(uiMode === 'mobile' ? 'modern' : 'mobile');
              }}
              title="Görünüm Modunu Değiştir"
              className="px-2 py-1 rounded-xl bg-slate-900 border border-slate-800 text-cyan-300 hover:text-white text-[10px] font-mono font-bold flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span className="hidden xs:inline">PORTAL</span>
            </button>
          </div>

        </div>
      </header>

      {/* 2. Main Tab Body */}
      <main className="flex-1 p-4 overflow-y-auto">
        {activeTab === 'FEED' && (
          <MobileFeedTab
            data={data}
            onSelectAttack={openAttackSheet}
            onSelectCve={openCveSheet}
            onOpenDefconModal={onOpenDefconModal}
            onSimulateThreat={onSimulateThreat}
          />
        )}

        {activeTab === 'MAPS' && (
          <MobileMapsTab
            data={data}
            onSelectAttack={openAttackSheet}
            onSelectNode={openNodeSheet}
          />
        )}

        {activeTab === 'THREATS' && (
          <MobileThreatsTab
            data={data}
            onSelectAttack={openAttackSheet}
            onSelectCve={openCveSheet}
          />
        )}

        {activeTab === 'INFRA' && (
          <MobileInfraTab
            data={data}
            onHealSource={onHealSource}
            healingSourceId={healingSourceId}
          />
        )}

        {activeTab === 'TOOLS' && (
          <MobileToolsTab
            data={data}
            onExportSitrep={onExportSitrep}
            onOpenDefconModal={onOpenDefconModal}
            onOpenProvenanceModal={onOpenProvenanceModal}
            soundEnabled={soundEnabled}
            setSoundEnabled={setSoundEnabled}
            crtEnabled={crtEnabled}
            setCrtEnabled={setCrtEnabled}
            uiMode={uiMode}
            setUiMode={setUiMode}
          />
        )}
      </main>

      {/* 3. Mobile Floating Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 max-w-md mx-auto bg-[#060a12]/95 backdrop-blur-2xl border-t border-slate-800/90 px-3 py-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.8)] font-sans select-none">
        <div className="flex items-center justify-around gap-1">
          {[
            { id: 'FEED', label: 'Özet', icon: Activity },
            { id: 'MAPS', label: 'Harita', icon: Globe },
            { id: 'THREATS', label: 'DDoS & CVE', icon: Flame, badge: ddosCount > 0 ? ddosCount : null },
            { id: 'INFRA', label: 'Altyapı', icon: Server, badge: outagesCount > 0 ? outagesCount : null, alert: outagesCount > 0 },
            { id: 'TOOLS', label: 'Araçlar', icon: Terminal }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  playKeyClick();
                  setActiveTab(item.id);
                }}
                className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all ${
                  isActive
                    ? 'text-cyan-400 bg-cyan-950/50 border border-cyan-500/40 shadow-md shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 active:scale-95'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110 stroke-[2.5]' : 'stroke-2'}`} />
                  {item.badge && (
                    <span className={`absolute -top-1.5 -right-2 text-[9px] font-bold px-1.5 py-0.2 rounded-full font-mono ${
                      item.alert ? 'bg-rose-500 text-white animate-pulse' : 'bg-cyan-500 text-black'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] mt-0.5 tracking-tight font-medium ${isActive ? 'font-bold text-cyan-300' : 'text-slate-400'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 4. Interactive Bottom Sheet Modal */}
      <MobileDetailSheet
        isOpen={sheetState.isOpen}
        onClose={() => setSheetState(prev => ({ ...prev, isOpen: false }))}
        title={sheetState.title}
        subtitle={sheetState.subtitle}
        badge={sheetState.badge}
        badgeType={sheetState.badgeType}
        item={sheetState.item}
        type={sheetState.type}
      />

    </div>
  );
}
