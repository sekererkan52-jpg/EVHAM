import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Volume2, 
  VolumeX, 
  Tv, 
  RefreshCw, 
  Activity, 
  Radio, 
  Zap, 
  Layers,
  Terminal,
  Bell,
  Download,
  Maximize,
  Minimize,
  Database,
  ZoomIn,
  ZoomOut,
  Sliders,
  Menu,
  X,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { playKeyClick, toggleAudio } from '../utils/audio';

export default function Header({
  meta,
  wsConnected,
  theme,
  setTheme,
  crtEnabled,
  setCrtEnabled,
  soundEnabled,
  setSoundEnabled,
  onRefresh,
  onSimulateThreat,
  isRefreshing,
  countdown = 30,
  refreshInterval = 30,
  onIntervalChange,
  onOpenTerminal,
  onOpenWebhookModal,
  onExportSitrep,
  onOpenDefconModal,
  onOpenProvenanceModal,
  onOpenMobileSimulator,
  zoomScale = 100,
  setZoomScale,
  boxHeight = 'standard',
  setBoxHeight,
  uiMode,
  setUiMode
}) {
  const [time, setTime] = useState(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleFullscreen = () => {
    playKeyClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleZoom = (direction) => {
    playKeyClick();
    const levels = [80, 90, 100, 110, 125, 150, 175, 200];
    const currentIndex = levels.indexOf(zoomScale);
    if (direction === 'in') {
      if (currentIndex !== -1 && currentIndex < levels.length - 1) {
        setZoomScale(levels[currentIndex + 1]);
      } else {
        setZoomScale(Math.min(zoomScale + 25, 200));
      }
    } else if (direction === 'out') {
      if (currentIndex !== -1 && currentIndex > 0) {
        setZoomScale(levels[currentIndex - 1]);
      } else {
        setZoomScale(Math.max(zoomScale - 25, 75));
      }
    } else if (direction === '4k') {
      setZoomScale(zoomScale === 150 ? 100 : 150);
    } else if (direction === 'reset') {
      setZoomScale(100);
    }
  };

  const defcon = meta?.defconLevel || 5;

  const defconColors = {
    1: 'bg-red-600 text-white border-red-500 animate-pulse-fast shadow-[0_0_15px_#ff0055]',
    2: 'bg-orange-600 text-white border-orange-500 shadow-[0_0_12px_#ff6600]',
    3: 'bg-yellow-600 text-black border-yellow-500',
    4: 'bg-blue-800 text-cyan-200 border-cyan-500',
    5: 'bg-emerald-950 text-emerald-300 border-emerald-600'
  };

  const defconLabels = {
    1: 'DEFCON 1 // KRİTİK TEHDİT',
    2: 'DEFCON 2 // YÜKSEK ALARM',
    3: 'DEFCON 3 // DİKKAT / ANOMALİ',
    4: 'DEFCON 4 // NÖBET MODU',
    5: 'DEFCON 5 // SAKİN / NORMAL'
  };

  const themes = [
    { id: 'theme-green', label: 'PHOSPHOR GREEN', icon: '🟢' },
    { id: 'theme-amber', label: 'AMBER VT100', icon: '🟠' },
    { id: 'theme-cyber', label: 'CYBERPUNK NEON', icon: '🔵' },
    { id: 'theme-matrix', label: 'MATRIX RAIN', icon: '🟩' },
    { id: 'theme-red', label: 'BLOOD RED (DEFCON-1)', icon: '🔴' },
    { id: 'theme-synthwave', label: 'SYNTHWAVE 80s', icon: '🟣' },
    { id: 'theme-ice', label: 'IBM 3270 / ICE', icon: '⚪' },
    { id: 'theme-solarized', label: 'SOLARIZED DARK', icon: '🟡' },
    { id: 'theme-c64', label: 'COMMODORE 64', icon: '🟤' }
  ];

  return (
    <header className="border-b border-[var(--border-color)] bg-[var(--card-bg)] px-2.5 sm:px-4 lg:px-6 py-2 sticky top-0 z-40 backdrop-blur-md w-full">
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5">
        
        {/* Top / Left: Brand & Main Title */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 border border-[var(--primary-color)] bg-[#030812] rounded overflow-hidden shrink-0">
              <img src="/icons/evham-logo.svg" alt="EVHAM Logo" className="w-full h-full object-contain" />
              <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-[var(--primary-color)] animate-ping" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                <h1 className="text-base sm:text-lg lg:text-xl font-bold tracking-wider font-mono text-[var(--primary-color)] glow-text truncate flex items-center gap-1.5">
                  <span>EVHAM // OMNI-INTEL</span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-red-500/60 bg-red-950/60 text-red-300 font-mono text-[9px] sm:text-[10px] font-bold tracking-normal shrink-0 shadow-[0_0_8px_rgba(255,42,85,0.35)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                    <span>🇹🇷 TR ÖNCELİKLİ</span>
                  </span>
                </h1>
              </div>
              <p className="text-[10px] sm:text-xs text-[var(--text-muted)] flex items-center gap-1.5 truncate">
                <span className="hidden sm:inline">SİBER TEHDİT & SIZINTI İSTİHBARATI</span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-1">
                  <span className={`w-1.5 h-1.5 rounded-full ${wsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-500'}`} />
                  <span className="text-[9px] sm:text-[10px] text-emerald-400">{wsConnected ? 'CANLI RADAR' : 'OTO CANLI'}</span>
                </span>
              </p>
            </div>
          </div>

          {/* Mobile Right Controls: DEFCON Mini + Mobile Menu Toggle */}
          <div className="flex items-center gap-1.5 md:hidden">
            <button
              onClick={() => {
                playKeyClick();
                if (onOpenDefconModal) onOpenDefconModal();
              }}
              className={`px-2 py-1 rounded border font-mono text-[10px] font-bold flex items-center gap-1 tracking-wider ${defconColors[defcon]}`}
            >
              <ShieldAlert className="w-3 h-3" />
              <span>DEFCON {defcon}</span>
            </button>

            <button
              onClick={() => {
                playKeyClick();
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              className="p-1.5 rounded border border-[var(--border-color)] bg-black/60 text-[var(--primary-color)] text-xs"
              title="Mobil SOC Araçları"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Desktop Middle: DEFCON Level HUD Box + Auto Refresh Timer */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            onClick={() => {
              playKeyClick();
              if (onOpenDefconModal) onOpenDefconModal();
            }}
            title="DEFCON Tehdit Seviyesini İncele / Seviyeyi Değiştir"
            className={`px-2.5 py-1.5 rounded border font-mono text-xs font-bold flex items-center gap-1.5 tracking-wider cursor-pointer hover:scale-105 transition-all ${defconColors[defcon]}`}
          >
            <ShieldAlert className="w-4 h-4 animate-bounce" />
            <span>{defconLabels[defcon]}</span>
            <span className="text-[9px] opacity-75 underline ml-1">[YÖNET]</span>
          </button>

          {/* Configurable Auto Refresh HUD Timer */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded border border-[var(--primary-color)]/40 bg-[var(--primary-bg)] text-xs font-mono">
            <span className="text-[var(--text-muted)] text-[10px]">OTO-YENİLEME:</span>
            <select
              value={refreshInterval}
              onChange={(e) => {
                playKeyClick();
                if (onIntervalChange) onIntervalChange(e.target.value);
              }}
              title="Otomatik Yenileme Süresi"
              aria-label="Otomatik Yenileme Süresi"
              className="bg-transparent font-bold text-[var(--primary-color)] glow-text text-xs outline-none cursor-pointer hover:text-white transition-colors"
            >
              <option value={10} className="bg-[#05070a] text-white">10s</option>
              <option value={15} className="bg-[#05070a] text-white">15s</option>
              <option value={30} className="bg-[#05070a] text-white">30s (Standart)</option>
              <option value={60} className="bg-[#05070a] text-white">60s (1 dk)</option>
              <option value={120} className="bg-[#05070a] text-white">120s (2 dk)</option>
              <option value={300} className="bg-[#05070a] text-white">300s (5 dk)</option>
              <option value={0} className="bg-[#05070a] text-white">KAPALI</option>
            </select>

            {refreshInterval > 0 ? (
              <div className="flex items-center gap-1" title={`Otomatik Yenileme Periyodu: ${refreshInterval}s | Bir sonraki yenilemeye kalan süre: ${countdown}s`}>
                <span className="text-[9px] text-[var(--text-muted)]">Kalan:</span>
                <span className="font-bold text-[var(--primary-color)] glow-text text-[11px] min-w-[20px] text-right">
                  {countdown}s
                </span>
                <div className="w-6 bg-black/60 rounded-full h-1.5 border border-[var(--border-color)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--primary-color)] transition-all duration-1000"
                    style={{ width: `${Math.min(100, Math.max(0, (countdown / refreshInterval) * 100))}%` }}
                  />
                </div>
              </div>
            ) : (
              <span className="text-[9px] text-gray-500 font-bold ml-0.5" title="Otomatik yenileme devre dışı">[MANUEL]</span>
            )}
          </div>
        </div>

        {/* Action Controls & Settings (Desktop view) */}
        <div className="hidden md:flex flex-wrap items-center gap-1.5 justify-end">
          
          {/* UI Mode Toggle (Modern vs Retro) */}
          <button
            onClick={() => {
              playKeyClick();
              setUiMode && setUiMode(uiMode === 'modern' ? 'retro' : 'modern');
            }}
            title="Görünüm Modunu Değiştir (Modern Portal ⇋ Retro Terminal)"
            className="flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded border border-cyan-500/60 bg-gradient-to-r from-cyan-950/40 to-blue-950/40 hover:bg-cyan-900/60 text-cyan-300 text-xs font-mono font-bold transition-all shadow-[0_0_8px_rgba(0,240,255,0.25)]"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>{uiMode === 'modern' ? 'MODERN PORTAL' : 'RETRO TERMİNAL'}</span>
          </button>

          {/* Direct Switch to Mobile App */}
          <button
            onClick={() => {
              playKeyClick();
              setUiMode && setUiMode('mobile');
            }}
            title="Özel Tasarlanmış Mobil Uygulama Deneyimine Geç"
            className="flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded border border-purple-500/60 bg-purple-950/40 hover:bg-purple-900/60 text-purple-300 text-xs font-mono font-bold transition-all shadow-[0_0_8px_rgba(168,85,247,0.25)]"
          >
            <Smartphone className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden xl:inline">MOBİL APP</span>
          </button>

          {/* Mobile App Simulator Button */}
          <button
            onClick={() => {
              playKeyClick();
              onOpenMobileSimulator && onOpenMobileSimulator();
            }}
            title="Mobil Cihaz Test Simülatörü ve Gerçek Telefon Testi"
            className="flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono font-bold transition-all"
          >
            <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden xl:inline">SİMÜLATÖR</span>
          </button>
          
          {/* Zoom / Scaling & 4K Controls */}
          <div className="flex items-center gap-0.5 bg-[var(--primary-bg)] border border-[var(--border-color)] p-0.5 rounded text-xs font-mono">
            <button
              onClick={() => handleZoom('out')}
              title="Arayüzü Küçült (%80 - %200)"
              className="px-1 py-0.5 rounded text-[var(--text-muted)] hover:text-white hover:bg-black/60"
            >
              <ZoomOut className="w-3 h-3" />
            </button>
            <button
              onClick={() => handleZoom('reset')}
              title="Ölçeği Sıfırla (%100)"
              className="px-1 py-0.5 text-[10px] font-bold text-[var(--primary-color)]"
            >
              %{zoomScale}
            </button>
            <button
              onClick={() => handleZoom('in')}
              title="Arayüzü Büyüt"
              className="px-1 py-0.5 rounded text-[var(--text-muted)] hover:text-white hover:bg-black/60"
            >
              <ZoomIn className="w-3 h-3" />
            </button>
            <button
              onClick={() => handleZoom('4k')}
              title="4K UHD Wallboard Çözünürlük Modunu Aç / Kapat"
              className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono transition-all ml-0.5 ${
                zoomScale >= 140
                  ? 'bg-cyan-500 text-black shadow-[0_0_8px_#00f0ff]'
                  : 'bg-cyan-950/60 text-cyan-300 border border-cyan-700/60 hover:bg-cyan-900/50'
              }`}
            >
              4K
            </button>
          </div>

          {/* Box Height Selector */}
          <div className="hidden xl:flex items-center gap-1 bg-[var(--primary-bg)] border border-[var(--border-color)] px-1.5 py-1 rounded text-xs font-mono">
            <Sliders className="w-3 h-3 text-[var(--text-muted)]" />
            <select
              value={boxHeight}
              onChange={(e) => {
                playKeyClick();
                setBoxHeight(e.target.value);
              }}
              title="Kutu Yükseklik Boyutu"
              className="bg-transparent text-[10px] text-[var(--text-main)] outline-none cursor-pointer"
            >
              <option value="compact" className="bg-[#05070a] text-white">Kompakt (420px)</option>
              <option value="standard" className="bg-[#05070a] text-white">Standart (520px)</option>
              <option value="tall" className="bg-[#05070a] text-white">Geniş (650px)</option>
              <option value="auto" className="bg-[#05070a] text-white">Otomatik</option>
            </select>
          </div>

          {/* Data Provenance & Audit Trail Button */}
          <button
            onClick={() => {
              playKeyClick();
              if (onOpenProvenanceModal) onOpenProvenanceModal();
            }}
            title="Veri Kaynakları Kökeni ve Denetim İzi (Provenance)"
            className="flex items-center gap-1 px-2 py-1 rounded border border-emerald-500/60 bg-emerald-950/30 hover:bg-emerald-900/50 text-emerald-300 text-xs font-mono transition-all"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">KAYNAKLAR</span>
          </button>

          {/* SOC CLI Terminal Button */}
          <button
            onClick={() => {
              playKeyClick();
              onOpenTerminal();
            }}
            title="Siber Operasyon Terminalini Aç (Ping, Whois, ASN, Threat Check)"
            className="flex items-center gap-1 px-2 py-1 rounded border border-[var(--primary-color)]/60 bg-[var(--primary-color)]/15 hover:bg-[var(--primary-color)]/30 text-[var(--primary-color)] text-xs font-mono transition-all hover:shadow-[0_0_10px_var(--primary-glow)]"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>CLI</span>
          </button>
                     {/* SITREP Report Download Button */}
          <button
            onClick={() => {
              playKeyClick();
              onExportSitrep();
            }}
            title="Güncel İstihbarat Durum Raporunu İndir (SITREP)"
            className="flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded border border-cyan-500/40 bg-cyan-950/20 hover:bg-cyan-900/40 text-cyan-300 text-xs font-mono transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>SİTREP</span>
          </button>

          {/* Webhook & Telegram Alerts Config */}
          <button
            onClick={() => {
              playKeyClick();
              onOpenWebhookModal();
            }}
            title="Telegram & Discord Canlı Alarm Entegrasyonu"
            className="flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded border border-purple-500/40 bg-purple-950/20 hover:bg-purple-900/40 text-purple-300 text-xs font-mono transition-all"
          >
            <Bell className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">WEBHOOK</span>
          </button>

          {/* Test Threat Simulator Button with Confirmation Protection */}
          <button
            onClick={() => {
              playKeyClick();
              if (window.confirm('⚠️ SİBER TAARRUZ SİMÜLASYONU:\n\n1.42 Tbps tepe hacimli test taarruzu tetiklenecek ve tüm terminal alarmları test edilecek. Onaylıyor musunuz?')) {
                onSimulateThreat();
              }
            }}
            title="Kritik Alarm ve Scrubber Testi Simülasyonunu Tetikle (Onay Korumalı)"
            className="flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded border border-red-500/60 bg-red-950/40 hover:bg-red-900/60 text-red-300 text-xs font-mono font-bold transition-all shadow-[0_0_8px_rgba(255,42,85,0.25)]"
          >
            <Zap className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            <span>TEST</span>
          </button>

          {/* Manual Refresh Action */}
          <button
            onClick={() => {
              playKeyClick();
              onRefresh();
            }}
            disabled={isRefreshing}
            title="Tüm Telemetri ve Siber İstihbarat Kaynaklarını Yenile"
            className={`min-h-[36px] min-w-[36px] p-1.5 rounded border border-[var(--border-color)] bg-[var(--primary-bg)] hover:border-[var(--primary-color)] text-xs font-mono transition-all flex items-center justify-center ${
              isRefreshing ? 'border-[var(--primary-color)] text-[var(--primary-color)]' : 'text-gray-300 hover:text-white'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[var(--primary-color)]' : ''}`} />
          </button>

          {/* CRT Scanline Toggle */}
          <button
            onClick={() => {
              playKeyClick();
              setCrtEnabled(!crtEnabled);
            }}
            className={`p-1.5 rounded border text-xs transition-all ${
              crtEnabled 
                ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/20 text-[var(--primary-color)]' 
                : 'border-[var(--border-color)] bg-[var(--primary-bg)] text-[var(--text-muted)]'
            }`}
            title={crtEnabled ? 'CRT Scanline Kapat' : 'CRT Scanline Aç'}
          >
            <Tv className="w-3.5 h-3.5" />
          </button>

          {/* Sound FX Toggle */}
          <button
            onClick={() => {
              playKeyClick();
              const next = !soundEnabled;
              setSoundEnabled(next);
              toggleAudio(next);
            }}
            className={`p-1.5 rounded border text-xs transition-all ${
              soundEnabled 
                ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/20 text-[var(--primary-color)]' 
                : 'border-[var(--border-color)] bg-[var(--primary-bg)] text-[var(--text-muted)]'
            }`}
            title={soundEnabled ? 'Sesleri Sustur' : 'Sesleri Aç'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Theme Dropdown */}
          <div className="relative group">
            <select
              value={theme}
              onChange={(e) => {
                playKeyClick();
                setTheme(e.target.value);
              }}
              aria-label="Tema Seçimi"
              className="bg-[var(--primary-bg)] border border-[var(--border-color)] text-[var(--text-main)] text-[11px] rounded px-1.5 py-1 outline-none cursor-pointer hover:border-[var(--primary-color)] transition-all font-mono"
            >
              {themes.map(t => (
                <option key={t.id} value={t.id} className="bg-[#05070a] text-emerald-400">
                  {t.icon} {t.label}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Mobile Quick Bar: Always Visible Secondary Strip on Mobile */}
        <div className="flex md:hidden items-center justify-between gap-1.5 pt-1 border-t border-[var(--border-color)]/60 text-xs font-mono">
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                playKeyClick();
                onRefresh();
              }}
              disabled={isRefreshing}
              className="px-2 py-1 rounded border border-[var(--border-color)] bg-[var(--primary-bg)] text-[10px] flex items-center gap-1"
            >
              <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-[var(--primary-color)]' : ''}`} />
              <span>YENİLE</span>
            </button>

            <select
              value={refreshInterval}
              onChange={(e) => {
                playKeyClick();
                if (onIntervalChange) onIntervalChange(e.target.value);
              }}
              className="bg-black/60 border border-[var(--border-color)] text-[var(--primary-color)] text-[10px] rounded px-1 py-1 outline-none font-mono"
            >
              <option value={10} className="bg-[#05070a] text-white">10s</option>
              <option value={15} className="bg-[#05070a] text-white">15s</option>
              <option value={30} className="bg-[#05070a] text-white">30s</option>
              <option value={60} className="bg-[#05070a] text-white">60s</option>
              <option value={120} className="bg-[#05070a] text-white">120s</option>
              <option value={300} className="bg-[#05070a] text-white">300s</option>
              <option value={0} className="bg-[#05070a] text-white">KAPALI</option>
            </select>

            {refreshInterval > 0 && (
              <span className="text-[10px] font-bold text-[var(--primary-color)] glow-text min-w-[20px]">
                {countdown}s
              </span>
            )}

            <button
              onClick={() => {
                playKeyClick();
                const next = !soundEnabled;
                setSoundEnabled(next);
                toggleAudio(next);
              }}
              className={`p-1 rounded border text-[10px] ${
                soundEnabled ? 'border-[var(--primary-color)] text-[var(--primary-color)]' : 'border-[var(--border-color)] text-gray-400'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Theme Dropdown Mobile */}
          <select
            value={theme}
            onChange={(e) => {
              playKeyClick();
              setTheme(e.target.value);
            }}
            className="bg-black/60 border border-[var(--border-color)] text-[var(--text-main)] text-[10px] rounded px-1.5 py-1 outline-none font-mono max-w-[140px]"
          >
            {themes.map(t => (
              <option key={t.id} value={t.id} className="bg-[#05070a] text-emerald-400">
                {t.icon} {t.label}
              </option>
            ))}
          </select>
        </div>

        {/* Mobile Expandable Drawer / Tools Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-black/90 border border-[var(--primary-color)]/60 rounded p-2.5 mt-1 space-y-2 text-xs font-mono animate-in fade-in duration-150">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  playKeyClick();
                  onOpenTerminal();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 p-2 rounded bg-[var(--primary-color)]/15 border border-[var(--primary-color)]/60 text-[var(--primary-color)] font-bold text-xs"
              >
                <Terminal className="w-4 h-4" />
                <span>SOC KONSOL (CLI)</span>
              </button>

              <button
                onClick={() => {
                  playKeyClick();
                  onExportSitrep();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 p-2 rounded bg-cyan-950/40 border border-cyan-600/60 text-cyan-300 font-bold text-xs"
              >
                <Download className="w-4 h-4" />
                <span>SITREP RAPORU</span>
              </button>

              <button
                onClick={() => {
                  playKeyClick();
                  if (onOpenProvenanceModal) onOpenProvenanceModal();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 p-2 rounded bg-emerald-950/40 border border-emerald-600/60 text-emerald-300 font-bold text-xs"
              >
                <Database className="w-4 h-4" />
                <span>KAYNAK DENETİMİ</span>
              </button>

              <button
                onClick={() => {
                  playKeyClick();
                  onOpenWebhookModal();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 p-2 rounded bg-purple-950/40 border border-purple-600/60 text-purple-300 font-bold text-xs"
              >
                <Bell className="w-4 h-4" />
                <span>WEBHOOK ALARMI</span>
              </button>

              <button
                onClick={() => {
                  playKeyClick();
                  onSimulateThreat();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1.5 p-2 rounded bg-red-950/50 border border-red-600/60 text-red-400 font-bold text-xs"
              >
                <Zap className="w-4 h-4" />
                <span>ALARM TESTİ</span>
              </button>

              <button
                onClick={() => {
                  playKeyClick();
                  setCrtEnabled(!crtEnabled);
                }}
                className="flex items-center gap-1.5 p-2 rounded bg-black/60 border border-[var(--border-color)] text-gray-300 text-xs"
              >
                <Tv className="w-4 h-4" />
                <span>CRT EFEKT: {crtEnabled ? 'AÇIK' : 'KAPALI'}</span>
              </button>
            </div>

            {/* Mobile Box Height Selector */}
            <div className="flex items-center justify-between p-2 rounded bg-black/60 border border-[var(--border-color)] text-xs">
              <span className="text-[var(--text-muted)] flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5" />
                <span>KUTU YÜKSEKLİĞİ:</span>
              </span>
              <select
                value={boxHeight}
                onChange={(e) => {
                  playKeyClick();
                  setBoxHeight(e.target.value);
                }}
                className="bg-black border border-[var(--border-color)] text-[var(--primary-color)] text-xs rounded px-2 py-1 outline-none"
              >
                <option value="compact">Kompakt (420px)</option>
                <option value="standard">Standart (520px)</option>
                <option value="tall">Geniş (650px)</option>
                <option value="auto">Otomatik</option>
              </select>
            </div>
          </div>
        )}

      </div>
    </header>
  );
}
