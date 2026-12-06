import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Header from './components/Header';
import Navigation from './components/Navigation';
import CommandCenterHUD from './components/CommandCenterHUD';
import IncidentDetailModal from './components/IncidentDetailModal';
import TurkeyStatusPanel from './components/TurkeyStatusPanel';
import TurkeyThreatMap from './components/TurkeyThreatMap';
import GlobalThreatMapBox from './components/GlobalThreatMapBox';
import LiveFeedStream from './components/LiveFeedStream';
import IncidentManagementView from './components/IncidentManagementView';
import CyberIntelligencePanel from './components/CyberIntelligencePanel';
import CyberAttackBox from './components/CyberAttackBox';
import CloudStatusBox from './components/CloudStatusBox';
import IspStatusBox from './components/IspStatusBox';
import TechNewsBox from './components/TechNewsBox';
import CveRadarBox from './components/CveRadarBox';
import SelfHealingConsole from './components/SelfHealingConsole';
import RetroNotificationToast from './components/RetroNotificationToast';
import AttackDetailModal from './components/AttackDetailModal';
import SocCommandTerminal from './components/SocCommandTerminal';
import WebhookSettingsModal from './components/WebhookSettingsModal';
import DefconInspectorModal from './components/DefconInspectorModal';
import DataProvenanceModal from './components/DataProvenanceModal';
import ModernPortalView from './components/ModernPortalView';
import MobileBottomNav from './components/MobileBottomNav';
import MobileAppSimulator from './components/MobileAppSimulator';
import MobileAppShell from './components/mobile/MobileAppShell';
import { buildIncidentsFromTelemetry } from './utils/incidentEngine';
import { runCorrelationAnalysis } from './utils/correlationEngine';
import { filterCriticalIncidents, filterActiveIncidents } from './utils/incidentFilters';
import { downloadSitrepReport } from './utils/sitrepExport';
import { playPing, playCriticalAlarm, playRecoverySound, toggleAudio } from './utils/audio';
import { INITIAL_TELEMETRY } from './data/initialTelemetry';
import { normalizeTelemetryPayload, formatIstanbulTime } from './utils/telemetryNormalizer';
import { apiUrl, getWebSocketUrl, isCapacitorNative } from './utils/apiBase';

export default function App() {
  const [data, setData] = useState(INITIAL_TELEMETRY);
  const [uiMode, setUiMode] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlMode = params.get('mode');
        if (urlMode && ['mobile', 'modern', 'retro'].includes(urlMode)) {
          return urlMode;
        }
      } catch (e) {}

      const saved = localStorage.getItem('evham_ui_mode');
      if (saved) return saved;
      if (isCapacitorNative() || window.innerWidth < 768) return 'mobile';
      return 'modern';
    }
    return 'modern';
  });

  const [activeNavTab, setActiveNavTab] = useState('COMMAND_CENTER');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [theme, setTheme] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('evham_theme') || 'theme-green' : 'theme-green'));
  const [crtEnabled, setCrtEnabled] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('evham_crt') !== 'false' : true));
  const [soundEnabled, setSoundEnabled] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('evham_sound') !== 'false' : true));
  const [zoomScale, setZoomScale] = useState(() => (typeof window !== 'undefined' ? parseInt(localStorage.getItem('evham_zoom')) || 100 : 100));
  const [boxHeight, setBoxHeight] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('evham_box_height') || 'standard' : 'standard'));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [healingSourceId, setHealingSourceId] = useState(null);
  const [activeToast, setActiveToast] = useState(null);
  const [selectedAttack, setSelectedAttack] = useState(null);
  const [isMobileSimulatorOpen, setIsMobileSimulatorOpen] = useState(false);
  const [refreshInterval, setRefreshInterval] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('evham_refresh_interval');
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && [0, 10, 15, 30, 60, 120, 300].includes(parsed)) {
          return parsed;
        }
      }
    }
    return 30;
  });
  const [countdown, setCountdown] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('evham_refresh_interval');
      if (saved !== null) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && [0, 10, 15, 30, 60, 120, 300].includes(parsed)) {
          return parsed;
        }
      }
    }
    return 30;
  });
  const [isTerminalOpen, setIsTerminalOpen] = useState(false);
  const [isWebhookModalOpen, setIsWebhookModalOpen] = useState(false);
  const [isDefconModalOpen, setIsDefconModalOpen] = useState(false);
  const [isProvenanceModalOpen, setIsProvenanceModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 768 : false));
  const [apiState, setApiState] = useState('loading'); // 'loading' | 'live' | 'stale' | 'error'
  const [apiError, setApiError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const wsRef = useRef(null);
  const fetchAbortRef = useRef(null);
  const fetchSeqRef = useRef(0);
  const inFlightRef = useRef(false);

  const handleSetRefreshInterval = useCallback((val) => {
    const num = parseInt(val, 10);
    setRefreshInterval(num);
    localStorage.setItem('evham_refresh_interval', num.toString());
    setCountdown(num);
  }, []);

  // Track window resize for mobile adaptivity
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Map boxHeight to CSS classes
  const heightClassMap = {
    compact: 'h-[420px]',
    standard: 'h-[520px]',
    tall: 'h-[650px]',
    auto: 'min-h-[460px] h-auto'
  };
  const activeHeightClass = heightClassMap[boxHeight] || 'h-[520px]';

  // Persist zoom & height
  useEffect(() => {
    localStorage.setItem('evham_zoom', zoomScale);
  }, [zoomScale]);

  useEffect(() => {
    localStorage.setItem('evham_box_height', boxHeight);
  }, [boxHeight]);

  const handleSetDefcon = (level) => {
    setData(prev => ({
      ...prev,
      meta: {
        ...prev.meta,
        defconLevel: level
      }
    }));
    if (level === 5) {
      setActiveToast(null);
    }
  };

  // Apply Theme class to document root & persist
  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem('evham_theme', theme);
  }, [theme]);

  // Persist CRT and Sound settings
  useEffect(() => {
    localStorage.setItem('evham_crt', crtEnabled);
  }, [crtEnabled]);

  useEffect(() => {
    localStorage.setItem('evham_sound', soundEnabled);
    toggleAudio(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('evham_ui_mode', uiMode);
  }, [uiMode]);

  // Global Escape key handler to close any open modal cleanly
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (selectedIncident) setSelectedIncident(null);
      else if (selectedAttack) setSelectedAttack(null);
      else if (isProvenanceModalOpen) setIsProvenanceModalOpen(false);
      else if (isDefconModalOpen) setIsDefconModalOpen(false);
      else if (isWebhookModalOpen) setIsWebhookModalOpen(false);
      else if (isTerminalOpen) setIsTerminalOpen(false);
      else if (isMobileSimulatorOpen) setIsMobileSimulatorOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedIncident,
    selectedAttack,
    isProvenanceModalOpen,
    isDefconModalOpen,
    isWebhookModalOpen,
    isTerminalOpen,
    isMobileSimulatorOpen
  ]);

  // Fetch Full Telemetry Data via REST (in-flight deduplication, AbortController, race guard)
  const fetchStatus = useCallback(async (force = false) => {
    if (!force && inFlightRef.current) return;

    if (force && fetchAbortRef.current) {
      fetchAbortRef.current.abort();
    }

    const controller = new AbortController();
    fetchAbortRef.current = controller;
    inFlightRef.current = true;
    const seq = ++fetchSeqRef.current;

    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      setIsRefreshing(true);
      const res = await fetch(apiUrl(`/api/status${force ? '?refresh=true' : ''}`), {
        signal: controller.signal
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const payload = await res.json();
      if (seq !== fetchSeqRef.current) return; // Ignore stale out-of-order response

      const normalized = normalizeTelemetryPayload(payload);
      if (normalized) {
        setData(normalized);
        setApiState('live');
        setApiError(null);
        setLastSyncedAt(normalized.meta.fetchedAt || new Date().toISOString());
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error('Fetch status error:', err);
      if (seq === fetchSeqRef.current) {
        setApiError(err.message || 'Sunucu erişim hatası');
        setApiState((prev) => (prev === 'live' ? 'stale' : 'error'));
      }
    } finally {
      clearTimeout(timeoutId);
      if (seq === fetchSeqRef.current) {
        inFlightRef.current = false;
        setIsRefreshing(false);
        if (refreshInterval > 0) {
          setCountdown(refreshInterval);
        }
      }
    }
  }, [refreshInterval]);

  // Auto Refresh Interval & Countdown
  useEffect(() => {
    if (refreshInterval <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchStatus(false);
          return refreshInterval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchStatus, refreshInterval]);

  // Initialize WebSocket Connection (bounded retries with exponential backoff so serverless won't spam console)
  useEffect(() => {
    let reconnectTimeout = null;
    let closedByCleanup = false;
    let attempts = 0;
    const MAX_WS_ATTEMPTS = 3;

    function connectWs() {
      if (closedByCleanup || attempts >= MAX_WS_ATTEMPTS) return;
      const wsUrl = getWebSocketUrl();
      if (!wsUrl) return;
      attempts += 1;
      
      let ws;
      try {
        ws = new WebSocket(wsUrl);
      } catch {
        return;
      }
      wsRef.current = ws;

      ws.onopen = () => {
        attempts = 0;
        setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          
          if (msg.type === 'INITIAL_STATE' || msg.type === 'TELEMETRY_UPDATE') {
            const normalized = normalizeTelemetryPayload(msg.payload);
            if (normalized) {
              setData(normalized);
              setApiState('live');
              setApiError(null);
              setLastSyncedAt(normalized.meta.fetchedAt || new Date().toISOString());
            }
            if (refreshInterval > 0) setCountdown(refreshInterval);
            playPing();
          } else if (msg.type === 'HIGH_PRIORITY_THREAT_ALERT') {
            playCriticalAlarm();
            setActiveToast({
              title: msg.data.isTurkishTarget ? '🚨 🇹🇷 TÜRKİYE ALTYAPISINA DEFCON-1 TEHDİT!' : '🚨 DEFCON-1 TEHDİT UYARISI!',
              message: `Büyük Hacimli Siber Saldırı: ${msg.data.targetCountry} (${msg.data.targetSector}) altyapısına ${msg.data.peakBandwidth} taarruz!`,
              details: msg.data
            });
            setData(prev => ({
              ...prev,
              meta: { ...prev.meta, defconLevel: 1, activeIncidentCount: (prev.meta.activeIncidentCount || 0) + 1 },
              cyberThreats: {
                ...prev.cyberThreats,
                ddosAttacks: [msg.data, ...(prev.cyberThreats.ddosAttacks || [])]
              }
            }));
          } else if (msg.type === 'SELF_HEALING_EVENT') {
            if (msg.eventType === 'CRITICAL_SOURCE_FAILURE') {
              playCriticalAlarm();
              setActiveToast({
                title: '⚠️ VERİ KAYNAĞI ARIZASI',
                message: `[${msg.data.source.name}] otomatik onarılamadı! Manuel müdahale paneline bakın.`,
                details: null
              });
            } else if (msg.eventType === 'SOURCE_RECOVERED') {
              playRecoverySound();
            }
          }
        } catch (e) {
          console.error('WS Parse Error:', e);
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        if (!closedByCleanup && attempts < MAX_WS_ATTEMPTS) {
          const backoffMs = Math.min(3000 * Math.pow(2, attempts - 1), 15000);
          reconnectTimeout = setTimeout(connectWs, backoffMs);
        }
      };

      ws.onerror = () => {
        try { ws.close(); } catch {}
      };
    }

    connectWs();
    fetchStatus(false);

    return () => {
      closedByCleanup = true;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (fetchAbortRef.current) fetchAbortRef.current.abort();
      if (wsRef.current) wsRef.current.close();
    };
  }, [fetchStatus]);

  // Trigger Manual Healing for a specific source
  const handleHealSource = async (sourceId) => {
    try {
      setHealingSourceId(sourceId);
      const res = await fetch(apiUrl(`/api/sources/${sourceId}/heal`), { method: 'POST' });
      const result = await res.json();
      await fetchStatus(true);
      return result.success;
    } catch (e) {
      console.error('Manual heal error:', e);
      return false;
    } finally {
      setHealingSourceId(null);
    }
  };

  // Trigger Threat Simulation (Direct client + API trigger)
  const handleSimulateThreat = async () => {
    // 1. Play Critical Alarm sound immediately
    playCriticalAlarm();

    const testAttack = {
      id: `SIM-ATK-${Date.now()}`,
      timestamp: new Date().toISOString(),
      originCountry: 'Anonymous Botnet Swarm',
      originCode: 'XX',
      originFlag: '🏴‍☠️',
      targetCountry: 'Türkiye (Ulusal Omurga)',
      targetCode: 'TR',
      targetFlag: '🇹🇷',
      isTurkishTarget: true,
      vector: 'Massive Volumetric Multi-Vector SYN/UDP Flood',
      targetSector: 'Kritik Finans & Telekom Portalları (BTK/USOM)',
      peakBandwidth: '1.85 Tbps (TEST SİMÜLASYONU)',
      packetRate: '410.5 Mpps',
      severity: 'DEFCON-1',
      severityLabel: 'KRİTİK HACİM (TEST)',
      isSimulated: true,
      status: 'ACTIVE_ONGOING'
    };

    // 2. Set Toast Notification immediately
    setActiveToast({
      title: '🚨 🇹🇷 TÜRKİYE ALTYAPISINA DEFCON-1 TEHDİT!',
      message: `Büyük Hacimli Siber Saldırı: ${testAttack.targetCountry} (${testAttack.targetSector}) altyapısına ${testAttack.peakBandwidth} taarruz!`,
      details: testAttack
    });

    // 3. Update dashboard telemetry data
    setData(prev => ({
      ...prev,
      meta: { 
        ...prev.meta, 
        defconLevel: 1, 
        activeIncidentCount: (prev.meta.activeIncidentCount || 0) + 1 
      },
      cyberThreats: {
        ...prev.cyberThreats,
        ddosAttacks: [testAttack, ...(prev.cyberThreats?.ddosAttacks || [])]
      }
    }));

    // 4. Optionally ping backend
    try {
      await fetch(apiUrl('/api/simulate-threat'), { method: 'POST' });
    } catch (e) {
      // Ignore network errors in serverless
    }
  };

  // Central Incident & Correlation Calculations
  const allIncidents = useMemo(() => {
    return buildIncidentsFromTelemetry(data);
  }, [data]);

  const allCorrelations = useMemo(() => {
    return runCorrelationAnalysis(data, allIncidents);
  }, [data, allIncidents]);

  const activeIncidents = useMemo(() => filterActiveIncidents(allIncidents), [allIncidents]);
  const activeIncidentsCount = activeIncidents.length;
  const criticalIncidents = useMemo(() => filterCriticalIncidents(allIncidents), [allIncidents]);
  const criticalIncidentsCount = criticalIncidents.length;
  const last1hCount = allIncidents.filter(i => {
    const d = new Date(i.startedAt).getTime();
    return (Date.now() - d) < 3600000;
  }).length;
  const resolvedCount = allIncidents.length - activeIncidentsCount;
  const affectedServicesCount = (data.globalServices || []).filter(s => s.status !== 'OPERATIONAL').length + (data.ispStatuses || []).filter(i => i.status !== 'OPERATIONAL' || i.anomalyScore > 35).length;

  const threatLevelName = useMemo(() => {
    const defcon = data?.meta?.defconLevel || 5;
    if (defcon === 1) return 'CRITICAL';
    if (defcon === 2) return 'HIGH';
    if (defcon === 3) return 'ELEVATED';
    if (defcon === 4) return 'GUARDED';
    return 'LOW';
  }, [data?.meta?.defconLevel]);

  if (uiMode === 'mobile') {
    return (
      <div className="min-h-screen bg-[#060a12] relative">
        <MobileAppShell
          data={data}
          allIncidents={allIncidents}
          allCorrelations={allCorrelations}
          onSelectIncident={(inc) => setSelectedIncident(inc)}
          onSelectAttack={(atk) => setSelectedAttack(atk)}
          onHealSource={handleHealSource}
          healingSourceId={healingSourceId}
          onOpenDefconModal={() => setIsDefconModalOpen(true)}
          onOpenProvenanceModal={() => setIsProvenanceModalOpen(true)}
          onOpenWebhookModal={() => setIsWebhookModalOpen(true)}
          onOpenTerminal={() => setIsTerminalOpen(true)}
          onExportSitrep={() => downloadSitrepReport(data)}
          onSimulateThreat={handleSimulateThreat}
          onRefresh={() => fetchStatus(true)}
          isRefreshing={isRefreshing}
          countdown={countdown}
          refreshInterval={refreshInterval}
          wsConnected={wsConnected}
          soundEnabled={soundEnabled}
          setSoundEnabled={setSoundEnabled}
          crtEnabled={crtEnabled}
          setCrtEnabled={setCrtEnabled}
          uiMode={uiMode}
          setUiMode={setUiMode}
        />

        {/* Incident Deep Intelligence Sheet Modal */}
        <IncidentDetailModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
        />

        {/* Retro Notification Alert Toast */}
        <RetroNotificationToast
          notification={activeToast}
          onClose={() => setActiveToast(null)}
        />

        {/* Attack Deep Detail Modal */}
        <AttackDetailModal
          attack={selectedAttack}
          onClose={() => setSelectedAttack(null)}
        />

        {/* SOC Command Line Terminal Drawer */}
        <SocCommandTerminal
          isOpen={isTerminalOpen}
          onClose={() => setIsTerminalOpen(false)}
          data={data}
        />

        {/* Webhook & Telegram Alerts Configuration Modal */}
        <WebhookSettingsModal
          isOpen={isWebhookModalOpen}
          onClose={() => setIsWebhookModalOpen(false)}
        />

        {/* DEFCON Threat Level Inspector Modal */}
        <DefconInspectorModal
          isOpen={isDefconModalOpen}
          onClose={() => setIsDefconModalOpen(false)}
          currentDefcon={data?.meta?.defconLevel || 5}
          onSetDefcon={handleSetDefcon}
          activeIncidents={data?.meta?.activeIncidentCount || 0}
          defconReasons={data?.meta?.defconReasons || []}
        />

        {/* Data Provenance & Audit Trail Inspector Modal */}
        <DataProvenanceModal
          isOpen={isProvenanceModalOpen}
          onClose={() => setIsProvenanceModalOpen(false)}
          data={data}
        />
      </div>
    );
  }

  if (uiMode === 'modern') {
    return (
      <div className="min-h-screen flex flex-col relative bg-[#030712] pb-16 md:pb-0">
        <ModernPortalView
          data={data}
          allIncidents={allIncidents}
          allCorrelations={allCorrelations}
          onSelectIncident={(inc) => setSelectedIncident(inc)}
          onSelectAttack={(atk) => setSelectedAttack(atk)}
          onHealSource={handleHealSource}
          healingSourceId={healingSourceId}
          onOpenDefconModal={() => setIsDefconModalOpen(true)}
          onOpenProvenanceModal={() => setIsProvenanceModalOpen(true)}
          onOpenWebhookModal={() => setIsWebhookModalOpen(true)}
          onOpenTerminal={() => setIsTerminalOpen(true)}
          onOpenMobileSimulator={() => setIsMobileSimulatorOpen(true)}
          onExportSitrep={() => downloadSitrepReport(data)}
          onSimulateThreat={handleSimulateThreat}
          onRefresh={() => fetchStatus(true)}
          isRefreshing={isRefreshing}
          countdown={countdown}
          refreshInterval={refreshInterval}
          wsConnected={wsConnected}
          uiMode={uiMode}
          setUiMode={setUiMode}
        />

        {/* Mobile Native Bottom Navigation Bar */}
        <MobileBottomNav
          activeTab={activeNavTab}
          setActiveTab={setActiveNavTab}
          outagesCount={affectedServicesCount}
          attacksCount={(data.cyberThreats?.ddosAttacks || []).length}
          onOpenTerminal={() => setIsTerminalOpen(true)}
          onOpenMobileSimulator={() => setIsMobileSimulatorOpen(true)}
          uiMode={uiMode}
          setUiMode={setUiMode}
        />

        {/* Mobile Device Emulator & Real Phone QR Lab */}
        <MobileAppSimulator
          isOpen={isMobileSimulatorOpen}
          onClose={() => setIsMobileSimulatorOpen(false)}
        />

        {/* Incident Deep Intelligence Sheet Modal */}
        <IncidentDetailModal
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
        />

        {/* Retro Notification Alert Toast */}
        <RetroNotificationToast
          notification={activeToast}
          onClose={() => setActiveToast(null)}
        />

        {/* Attack Deep Detail Modal */}
        <AttackDetailModal
          attack={selectedAttack}
          onClose={() => setSelectedAttack(null)}
        />

        {/* SOC Command Line Terminal Drawer */}
        <SocCommandTerminal
          isOpen={isTerminalOpen}
          onClose={() => setIsTerminalOpen(false)}
          data={data}
        />

        {/* Webhook & Telegram Alerts Configuration Modal */}
        <WebhookSettingsModal
          isOpen={isWebhookModalOpen}
          onClose={() => setIsWebhookModalOpen(false)}
        />

        {/* DEFCON Threat Level Inspector Modal */}
        <DefconInspectorModal
          isOpen={isDefconModalOpen}
          onClose={() => setIsDefconModalOpen(false)}
          currentDefcon={data?.meta?.defconLevel || 5}
          onSetDefcon={handleSetDefcon}
          activeIncidents={data?.meta?.activeIncidentCount || 0}
          defconReasons={data?.meta?.defconReasons || []}
        />

        {/* Data Provenance & Audit Trail Inspector Modal */}
        <DataProvenanceModal
          isOpen={isProvenanceModalOpen}
          onClose={() => setIsProvenanceModalOpen(false)}
          data={data}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative pb-8">
      {/* CRT Scanline & Vignette Effect Overlays */}
      {crtEnabled && (
        <>
          <div className="crt-overlay" />
          <div className="crt-vignette" />
        </>
      )}

      {/* Main Sticky Header */}
      <Header
        meta={data.meta}
        wsConnected={wsConnected}
        theme={theme}
        setTheme={setTheme}
        crtEnabled={crtEnabled}
        setCrtEnabled={setCrtEnabled}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
        onRefresh={() => fetchStatus(true)}
        onSimulateThreat={handleSimulateThreat}
        isRefreshing={isRefreshing}
        countdown={countdown}
        refreshInterval={refreshInterval}
        onIntervalChange={handleSetRefreshInterval}
        onOpenTerminal={() => setIsTerminalOpen(true)}
        onOpenWebhookModal={() => setIsWebhookModalOpen(true)}
        onExportSitrep={() => downloadSitrepReport(data)}
        onOpenDefconModal={() => setIsDefconModalOpen(true)}
        onOpenProvenanceModal={() => setIsProvenanceModalOpen(true)}
        zoomScale={zoomScale}
        setZoomScale={setZoomScale}
        boxHeight={boxHeight}
        setBoxHeight={setBoxHeight}
        uiMode={uiMode}
        setUiMode={setUiMode}
        onOpenMobileSimulator={() => setIsMobileSimulatorOpen(true)}
      />

      {/* Command Center Navigation & Global Search Bar */}
      <Navigation
        activeTab={activeNavTab}
        setActiveTab={setActiveNavTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        incidentCount={activeIncidentsCount}
        criticalCount={criticalIncidentsCount}
        threatLevel={threatLevelName}
        data={data}
        onSelectIncident={(inc) => setSelectedIncident(inc)}
        onSelectAttack={(atk) => setSelectedAttack(atk)}
      />

      {/* Data Freshness / Stale / Seed Banner */}
      {(apiState === 'stale' || apiState === 'error' || data?.meta?.isInitialSeed) && (
        <div className={`px-3 sm:px-6 py-1.5 text-[11px] font-mono border-b flex flex-wrap items-center justify-between gap-2 ${
          apiState === 'error'
            ? 'bg-red-950/70 border-red-800 text-red-200'
            : apiState === 'stale'
            ? 'bg-amber-950/70 border-amber-800 text-amber-200'
            : 'bg-cyan-950/50 border-cyan-900 text-cyan-200'
        }`}>
          <span>
            {apiState === 'error'
              ? `⚠ API BAĞLANTI HATASI (${apiError || 'Erişilemiyor'}) — Yalnızca başlangıç örnek verisi gösteriliyor.`
              : apiState === 'stale'
              ? `⚠ GÜNCEL DEĞİL (${apiError || 'Bağlantı kesildi'}) — Son başarılı senkronizasyon: ${formatIstanbulTime(lastSyncedAt)} (Europe/Istanbul)`
              : '⏳ CANLI VERİ BEKLENİYOR — Şu an başlangıç demo/seed verisi gösteriliyor.'}
          </span>
          <button
            onClick={() => fetchStatus(true)}
            className="px-2 py-0.5 rounded bg-black/50 border border-current text-[10px] font-bold hover:bg-black/80"
          >
            TEKRAR DENE
          </button>
        </div>
      )}

      {/* Main Terminal Intelligence Dashboard Grid - Full Screen Spread with Adaptive Scale */}
      <main 
        className="flex-1 w-full px-2 sm:px-4 lg:px-6 pt-2.5 sm:pt-3 pb-4 transition-all duration-200 overflow-x-hidden"
        style={{ zoom: isMobile ? undefined : `${zoomScale}%` }}
      >
        
        {/* VIEW 1: COMMAND CENTER (Primary SOC Intelligence Overview) */}
        {activeNavTab === 'COMMAND_CENTER' && (
          <div className="flex flex-col gap-3.5 w-full">
            {/* Global Status HUD & Critical Incidents Spotlight */}
            <CommandCenterHUD
              incidents={allIncidents}
              activeCount={activeIncidentsCount}
              criticalCount={criticalIncidentsCount}
              last1hCount={last1hCount}
              resolvedCount={resolvedCount}
              affectedServicesCount={affectedServicesCount}
              threatLevel={threatLevelName}
              onSelectIncident={(inc) => setSelectedIncident(inc)}
              onFilterCritical={() => setActiveNavTab('INCIDENTS')}
            />

            {/* Middle Row: Turkey Status + Live Intelligence Ticker (Aligned) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 w-full items-stretch">
              <TurkeyStatusPanel 
                data={data} 
                heightClass={activeHeightClass} 
              />
              <LiveFeedStream 
                incidents={allIncidents} 
                correlations={allCorrelations} 
                onSelectIncident={(inc) => setSelectedIncident(inc)} 
                heightClass={activeHeightClass}
              />
            </div>

            {/* 6 Modular Telemetry Intelligence Boxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 w-full pt-1">
              
              {/* Box 1: Cyber Attack & DDoS Radar */}
              <CyberAttackBox
                attacks={data.cyberThreats?.ddosAttacks || []}
                onSelectAttack={(atk) => setSelectedAttack(atk)}
                heightClass={activeHeightClass}
              />

              {/* Box 2: Global Cloud & Platform Status */}
              <CloudStatusBox
                services={data.globalServices || []}
                heightClass={activeHeightClass}
              />

              {/* Box 3: ISP & Infrastructure Outages */}
              <IspStatusBox
                isps={data.ispStatuses || []}
                heightClass={activeHeightClass}
              />

              {/* Box 4: Tech & Cyber News Stream */}
              <TechNewsBox
                news={data.news || []}
                heightClass={activeHeightClass}
              />

              {/* Box 5: Zero-Day & Critical CVE Radar */}
              <CveRadarBox
                cves={data.cyberThreats?.cves || []}
                cisaAdvisories={data.cyberThreats?.cisaAdvisories || []}
                heightClass={activeHeightClass}
              />

              {/* Box 6: Autonomous Self-Healing & Resilience Console */}
              <SelfHealingConsole
                sources={data.sourcesHealth || []}
                incidents={data.incidentLogs || []}
                onHealSource={handleHealSource}
                healingSourceId={healingSourceId}
                heightClass={activeHeightClass}
              />

            </div>
          </div>
        )}

        {/* VIEW 2: INCIDENTS (Full Incident Management & Filter View) */}
        {activeNavTab === 'INCIDENTS' && (
          <IncidentManagementView
            incidents={allIncidents}
            onSelectIncident={(inc) => setSelectedIncident(inc)}
          />
        )}

        {/* VIEW 3: CYBER INTEL (CVEs, IOCs, Threat Actors, Matrix) */}
        {activeNavTab === 'CYBER_INTEL' && (
          <CyberIntelligencePanel
            data={data}
            onSelectAttack={(atk) => setSelectedAttack(atk)}
          />
        )}

        {/* VIEW 4: OUTAGES & ISP (Dedicated Infrastructure View) */}
        {activeNavTab === 'OUTAGES' && (
          <div className="space-y-2.5 w-full">
            {/* Outages & Infrastructure Telemetry Strip */}
            <div className="bg-black/60 border border-[var(--border-color)] px-3 py-1.5 rounded flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[var(--text-muted)]">
              <div className="flex items-center gap-3">
                <span className="text-white font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  ALTYAPI TELEMETRİSİ:
                </span>
                <span>Bulut/SaaS: <strong className="text-cyan-300 font-bold">{data.globalServices?.length || 0} Servis</strong></span>
                <span>|</span>
                <span>İSS Omurgası: <strong className="text-emerald-300 font-bold">{data.ispStatuses?.length || 0} Şebeke</strong></span>
              </div>

              <div className="flex items-center gap-3">
                <span>Aktif Kesinti: <strong className="text-red-400 font-bold">
                  {(data.globalServices?.filter(s => s.status !== 'OPERATIONAL')?.length || 0) + 
                   (data.ispStatuses?.filter(i => i.status !== 'OPERATIONAL')?.length || 0)}
                </strong></span>
                <span>|</span>
                <span>Kaynak Sağlığı: <strong className="text-emerald-400 font-bold">
                  {data.meta?.healthySourcesCount ?? 0}/{data.meta?.totalSourcesCount ?? 0} SAĞLIKLI
                </strong></span>
              </div>
            </div>

            {/* Standardized 3-Column Height-Matched Grid - Screen Fitted */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 w-full items-stretch">
              <CloudStatusBox
                services={data.globalServices || []}
                heightClass="h-[calc(100vh-190px)] min-h-[480px] max-h-[720px]"
              />
              <IspStatusBox
                isps={data.ispStatuses || []}
                heightClass="h-[calc(100vh-190px)] min-h-[480px] max-h-[720px]"
              />
              <SelfHealingConsole
                sources={data.sourcesHealth || []}
                incidents={data.incidentLogs || []}
                onHealSource={handleHealSource}
                healingSourceId={healingSourceId}
                heightClass="h-[calc(100vh-190px)] min-h-[480px] max-h-[720px]"
              />
            </div>
          </div>
        )}

        {/* VIEW 5: MAPS (Turkey & Global Interactive Vector Maps) */}
        {activeNavTab === 'MAPS' && (
          <div className="space-y-2.5 w-full">
            {/* Tactical Maps Status Strip */}
            <div className="bg-black/60 border border-[var(--border-color)] px-3 py-1.5 rounded flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[var(--text-muted)]">
              <div className="flex items-center gap-3">
                <span className="text-white font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  TAKTİK HARİTA RADARI:
                </span>
                <span>Ulusal POP: <strong className="text-emerald-300 font-bold">15 Bölgesel Düğüm</strong></span>
                <span>|</span>
                <span>Denizaltı Kabloları: <strong className="text-cyan-300 font-bold">KAFOS, MedNautilus, SeaMeWe-5</strong></span>
              </div>

              <div className="flex items-center gap-3">
                <span>İzlenen Kaynak: <strong className="text-yellow-300 font-bold">{data.meta?.healthySourcesCount ?? 0}/{data.meta?.totalSourcesCount ?? 0} Aktif</strong></span>
                <span>|</span>
                <span>Akış Modu: <strong className="text-emerald-400 font-bold">{wsConnected ? 'WEBSOCKET CANLI' : `REST (${refreshInterval}s)`}</strong></span>
              </div>
            </div>

            {/* Screen-Fitted 2-Column Equal-Height Maps Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full items-stretch">
              <TurkeyThreatMap
                data={data}
                heightClass="h-[calc(100vh-190px)] min-h-[500px] max-h-[740px]"
              />
              <GlobalThreatMapBox
                attacks={data.cyberThreats?.ddosAttacks || []}
                onSelectAttack={(atk) => setSelectedAttack(atk)}
                heightClass="h-[calc(100vh-190px)] min-h-[500px] max-h-[740px]"
              />
            </div>
          </div>
        )}

      </main>

      {/* Incident Deep Intelligence Sheet Modal */}
      <IncidentDetailModal
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
      />

      {/* Retro Notification Alert Toast */}
      <RetroNotificationToast
        notification={activeToast}
        onClose={() => setActiveToast(null)}
      />

      {/* Attack Deep Detail Modal */}
      <AttackDetailModal
        attack={selectedAttack}
        onClose={() => setSelectedAttack(null)}
      />

      {/* SOC Command Line Terminal Drawer */}
      <SocCommandTerminal
        isOpen={isTerminalOpen}
        onClose={() => setIsTerminalOpen(false)}
        data={data}
      />

      {/* Webhook & Telegram Alerts Configuration Modal */}
      <WebhookSettingsModal
        isOpen={isWebhookModalOpen}
        onClose={() => setIsWebhookModalOpen(false)}
      />

      {/* DEFCON Threat Level Inspector Modal */}
      <DefconInspectorModal
        isOpen={isDefconModalOpen}
        onClose={() => setIsDefconModalOpen(false)}
        currentDefcon={data?.meta?.defconLevel || 5}
        onSetDefcon={handleSetDefcon}
        activeIncidents={data?.meta?.activeIncidentCount || 0}
      />

      {/* Data Provenance & Audit Trail Inspector Modal */}
      <DataProvenanceModal
        isOpen={isProvenanceModalOpen}
        onClose={() => setIsProvenanceModalOpen(false)}
        data={data}
      />

      {/* Mobile Native Bottom Navigation Bar */}
      <MobileBottomNav
        activeTab={activeNavTab}
        setActiveTab={setActiveNavTab}
        outagesCount={affectedServicesCount}
        attacksCount={(data.cyberThreats?.ddosAttacks || []).length}
        onOpenTerminal={() => setIsTerminalOpen(true)}
        onOpenMobileSimulator={() => setIsMobileSimulatorOpen(true)}
        uiMode={uiMode}
        setUiMode={setUiMode}
      />

      {/* Mobile Device Emulator & Real Phone QR Lab */}
      <MobileAppSimulator
        isOpen={isMobileSimulatorOpen}
        onClose={() => setIsMobileSimulatorOpen(false)}
      />

    </div>
  );
}
