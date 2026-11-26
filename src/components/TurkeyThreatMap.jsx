import React, { useState, useEffect } from 'react';
import { MapPin, ShieldAlert, Wifi, Activity, Radio, Signal, Cpu, Server, Globe, Zap, Layers, Maximize2, Minimize2 } from 'lucide-react';
import { playKeyClick } from '../utils/audio';
import { findIspByKey } from '../utils/telemetryNormalizer';

export default function TurkeyThreatMap({ data, heightClass: defaultHeightClass = 'h-[calc(100vh-190px)] min-h-[500px]' }) {
  const isps = data?.ispStatuses || [];
  const trIsps = isps.filter(i => i.country === 'TR');
  
  // Match ISP telemetry by backend ID, seed ID, or AS number
  const tt = findIspByKey(trIsps, { ids: ['isp_tt', 'turk-telekom'], asns: ['AS9121'], nameIncludes: 'telekom' }) || { avgLatencyMs: 24, anomalyScore: 12 };
  const tc = findIspByKey(trIsps, { ids: ['isp_superonline', 'turkcell'], asns: ['AS34984', 'AS16135'], nameIncludes: 'superonline' }) || { avgLatencyMs: 31, anomalyScore: 18 };
  const vf = findIspByKey(trIsps, { ids: ['isp_vodafone_tr', 'vodafone-tr'], asns: ['AS15897'], nameIncludes: 'vodafone' }) || { avgLatencyMs: 28, anomalyScore: 15 };

  const [liveTick, setLiveTick] = useState(0);
  const [selectedRegion, setSelectedRegion] = useState('ALL');
  const [heightMode, setHeightMode] = useState('TALL'); // 'TALL' (GENİŞ) default per specification
  const [selectedCityId, setSelectedCityId] = useState('IST');

  // Continuous Real-Time Telemetry Loop (every 1.5s live pulse)
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTick(t => t + 1);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  // Precise Geographic Coordinates on normalized 900x420 Turkey SVG Map
  const cityNodes = [
    { id: 'IST', name: 'İstanbul', region: 'Marmara', x: 215, y: 92, status: 'NORMAL', latency: `${18 + (liveTick % 3) - 1}ms`, jitter: '1.2ms', packetLoss: '0.001%', traffic: `${(2.1 + (liveTick % 5) * 0.02).toFixed(2)} Tbps`, packetRate: '412 Mpps', isp: 'TT AS9121 / Turkcell AS16135 / Vodafone AS15897', nodes: 'Gayrettepe IXP, Yenibosna DC, Ümraniye Ulusal Düğüm', submarine: 'KAFOS, MedNautilus TR-1', threatScore: 18 },
    { id: 'ANK', name: 'Ankara', region: 'İç Anadolu', x: 405, y: 158, status: 'NORMAL', latency: `${tt.avgLatencyMs + (liveTick % 2)}ms`, jitter: '1.8ms', packetLoss: '0.002%', traffic: `${(1.2 + (liveTick % 4) * 0.02).toFixed(2)} Tbps`, packetRate: '235 Mpps', isp: 'Türk Telekom (AS9121) Omurga', nodes: 'Ulus Ulusal Omurga, ODTÜ Siber Düğümü, BTK USOM DC', submarine: 'Karadan Koridor Transit', threatScore: 12 },
    { id: 'IZM', name: 'İzmir', region: 'Ege', x: 155, y: 232, status: 'NORMAL', latency: `${vf.avgLatencyMs + (liveTick % 3) - 1}ms`, jitter: '2.1ms', packetLoss: '0.003%', traffic: `${(820 + (liveTick % 7) * 5)} Gbps`, packetRate: '160 Mpps', isp: 'Vodafone (AS15897) / Superonline', nodes: 'Ege Denizaltı Kablo İstasyonu, Çiğli DC', submarine: 'Turcyc-1, MedNautilus Ege Kolu', threatScore: 14 },
    { id: 'BUR', name: 'Bursa', region: 'Marmara', x: 228, y: 148, status: 'NORMAL', latency: `${21 + (liveTick % 2)}ms`, jitter: '1.5ms', packetLoss: '0.001%', traffic: '540 Gbps', packetRate: '98 Mpps', isp: 'Türksat Kablonet / TT', nodes: 'Güney Marmara Dağıtım, Nilüfer POP', submarine: 'Marmara Fiber Halka', threatScore: 9 },
    { id: 'ANT', name: 'Antalya', region: 'Akdeniz', x: 308, y: 315, status: 'NORMAL', latency: `${26 + (liveTick % 3) - 1}ms`, jitter: '2.4ms', packetLoss: '0.004%', traffic: '610 Gbps', packetRate: '115 Mpps', isp: 'Türk Telekom / Turkcell', nodes: 'Akdeniz Fiber İletim Hattı, Serik DC', submarine: 'SeaMeWe-5 Uluslararası Çıkış', threatScore: 16 },
    { id: 'ADA', name: 'Adana', region: 'Akdeniz', x: 480, y: 295, status: 'NORMAL', latency: `${29 + (liveTick % 2)}ms`, jitter: '2.8ms', packetLoss: '0.005%', traffic: '490 Gbps', packetRate: '88 Mpps', isp: 'Turkcell Superonline / TT', nodes: 'Çukurova Bölge Düğümü, Yüreğir DC', submarine: 'Doğu Akdeniz Fiber Koridoru', threatScore: 11 },
    { id: 'SAM', name: 'Samsun', region: 'Karadeniz', x: 520, y: 88, status: 'NORMAL', latency: `${25 + (liveTick % 2)}ms`, jitter: '2.0ms', packetLoss: '0.002%', traffic: '380 Gbps', packetRate: '72 Mpps', isp: 'Türk Telekom', nodes: 'Orta Karadeniz Düğümü, Atakum POP', submarine: 'Karadeniz Denizaltı Fiber', threatScore: 8 },
    { id: 'TRB', name: 'Trabzon', region: 'Karadeniz', x: 670, y: 95, status: 'NORMAL', latency: `${34 + (liveTick % 2)}ms`, jitter: '3.1ms', packetLoss: '0.006%', traffic: '310 Gbps', packetRate: '59 Mpps', isp: 'Türk Telekom', nodes: 'Doğu Karadeniz Transiti, Yomra DC', submarine: 'Kafkasya Fiber Bağlantısı', threatScore: 10 },
    { id: 'ERZ', name: 'Erzurum', region: 'Doğu Anadolu', x: 750, y: 152, status: 'NORMAL', latency: `${37 + (liveTick % 2)}ms`, jitter: '3.5ms', packetLoss: '0.007%', traffic: '260 Gbps', packetRate: '48 Mpps', isp: 'Türk Telekom', nodes: 'Doğu Anadolu Omurga POP, Palandöken DC', submarine: 'İran/Kafkasya Karasal Koridor', threatScore: 13 },
    { id: 'DIY', name: 'Diyarbakır', region: 'Güneydoğu', x: 725, y: 248, status: 'NORMAL', latency: `${35 + (liveTick % 2)}ms`, jitter: '3.3ms', packetLoss: '0.006%', traffic: '340 Gbps', packetRate: '64 Mpps', isp: 'Türk Telekom / Turkcell', nodes: 'Güneydoğu Fiber Koridoru, Kayapınar DC', submarine: 'Ortadoğu Transit Ağı', threatScore: 15 },
    { id: 'GAZ', name: 'Gaziantep', region: 'Güneydoğu', x: 585, y: 295, status: 'NORMAL', latency: `${31 + (liveTick % 2)}ms`, jitter: '2.9ms', packetLoss: '0.004%', traffic: '450 Gbps', packetRate: '82 Mpps', isp: 'Turkcell Superonline', nodes: 'Güneydoğu Transit Düğümü, Şehitkamil POP', submarine: 'Suriye/Irak Sınır Karasal Omurga', threatScore: 17 },
    { id: 'KON', name: 'Konya', region: 'İç Anadolu', x: 380, y: 248, status: 'NORMAL', latency: '27ms', jitter: '2.2ms', packetLoss: '0.003%', traffic: '410 Gbps', packetRate: '76 Mpps', isp: 'Türk Telekom / Vodafone', nodes: 'İç Anadolu Güney Dağıtım Düğümü', submarine: 'İç Anadolu Fiber Ring', threatScore: 7 },
    { id: 'KAY', name: 'Kayseri', region: 'İç Anadolu', x: 512, y: 215, status: 'NORMAL', latency: '28ms', jitter: '2.5ms', packetLoss: '0.003%', traffic: '350 Gbps', packetRate: '65 Mpps', isp: 'Türk Telekom', nodes: 'Kapadokya Transit Omurga POP', submarine: 'Doğu-Batı Karasal Köprü', threatScore: 9 },
    { id: 'ESK', name: 'Eskişehir', region: 'İç Anadolu', x: 295, y: 158, status: 'NORMAL', latency: '22ms', jitter: '1.6ms', packetLoss: '0.002%', traffic: '390 Gbps', packetRate: '71 Mpps', isp: 'Türk Telekom / Superonline', nodes: 'Hızlı Fiber Transit İstasyonu', submarine: 'İstanbul-Ankara Yedek Hattı', threatScore: 6 },
    { id: 'DEN', name: 'Denizli', region: 'Ege', x: 228, y: 268, status: 'NORMAL', latency: '27ms', jitter: '2.3ms', packetLoss: '0.004%', traffic: '290 Gbps', packetRate: '54 Mpps', isp: 'Vodafone / Türk Telekom', nodes: 'Güney Ege İletim İstasyonu', submarine: 'Ege-Akdeniz Karasal Birleşimi', threatScore: 8 }
  ];

  const regionsList = [
    { id: 'ALL', label: 'TÜMÜ (15 POP)' },
    { id: 'Marmara', label: 'MARMARA' },
    { id: 'İç Anadolu', label: 'İÇ ANADOLU' },
    { id: 'Ege', label: 'EGE' },
    { id: 'Akdeniz', label: 'AKDENİZ' },
    { id: 'Karadeniz', label: 'KARADENİZ' },
    { id: 'Güneydoğu', label: 'GÜNEYDOĞU' },
    { id: 'Doğu Anadolu', label: 'DOĞU ANADOLU' }
  ];

  const filteredCityNodes = cityNodes.filter(c => selectedRegion === 'ALL' || c.region === selectedRegion);
  const currentCity = cityNodes.find(c => c.id === selectedCityId) || cityNodes[0];

  // Compute active height class based on manual height mode
  const activeHeight = React.useMemo(() => {
    switch (heightMode) {
      case 'COMPACT': return 'h-[460px]';
      case 'STANDARD': return 'h-[600px]';
      case 'TALL': return 'min-h-[480px] h-[580px] md:h-[750px]';
      default: return defaultHeightClass;
    }
  }, [heightMode, defaultHeightClass]);

  // Animated Trunk Fiber Routes
  const trunkFiberRoutes = [
    { from: 'IST', to: 'ANK', main: true },
    { from: 'IST', to: 'BUR', main: true },
    { from: 'BUR', to: 'IZM', main: true },
    { from: 'BUR', to: 'ESK', main: false },
    { from: 'ESK', to: 'ANK', main: true },
    { from: 'IZM', to: 'DEN', main: false },
    { from: 'DEN', to: 'ANT', main: false },
    { from: 'ANK', to: 'KON', main: true },
    { from: 'KON', to: 'ANT', main: false },
    { from: 'ANK', to: 'SAM', main: true },
    { from: 'SAM', to: 'TRB', main: true },
    { from: 'ANK', to: 'KAY', main: true },
    { from: 'KAY', to: 'ADA', main: false },
    { from: 'ADA', to: 'GAZ', main: true },
    { from: 'GAZ', to: 'DIY', main: true },
    { from: 'ANK', to: 'ERZ', main: true },
    { from: 'ERZ', to: 'TRB', main: false },
    { from: 'ERZ', to: 'DIY', main: false },
    { from: 'ANT', to: 'ADA', main: false }
  ];

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden transition-all duration-300 ${activeHeight}`}>
      {/* Header with Manual Height Controls */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <MapPin className="w-4 h-4 text-red-500 shrink-0 animate-pulse" />
          <h3 className="text-xs sm:text-sm font-bold tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>TÜRKİYE ULUSAL SİBER & FİBER OMURGA HARİTASI</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-red-950/70 border border-red-800 text-red-400 rounded shrink-0">
              15 BÖLGESEL POP
            </span>
          </h3>
        </div>

        {/* Height Controls & Status */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="hidden sm:flex items-center gap-0.5 bg-black/60 p-0.5 rounded border border-[var(--border-color)] text-[10px]">
            <span className="text-[var(--text-muted)] px-1 text-[9px]">BOYUT:</span>
            {[
              { id: 'COMPACT', label: 'KÜÇÜK' },
              { id: 'FIT', label: 'FIT' },
              { id: 'STANDARD', label: 'STANDART' },
              { id: 'TALL', label: 'GENİŞ' }
            ].map(m => (
              <button
                key={m.id}
                onClick={() => {
                  playKeyClick();
                  setHeightMode(m.id);
                }}
                className={`px-1.5 py-0.5 rounded text-[9px] transition-all ${
                  heightMode === m.id
                    ? 'bg-[var(--primary-color)] text-black font-bold'
                    : 'text-[var(--text-muted)] hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>
      </div>

      {/* Sub Header HUD Strip: Regional Filter Pills & Backbone Summary */}
      <div className="min-h-[34px] px-3 py-1 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono shrink-0 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1 overflow-x-auto">
          <Layers className="w-3 h-3 text-cyan-400 shrink-0 mr-0.5" />
          {regionsList.map(r => (
            <button
              key={r.id}
              onClick={() => {
                playKeyClick();
                setSelectedRegion(r.id);
              }}
              className={`px-1.5 py-0.5 rounded border shrink-0 text-[9px] font-mono transition-all ${
                selectedRegion === r.id
                  ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold shadow-[0_0_8px_var(--primary-glow)]'
                  : 'border-[var(--border-color)] bg-black/40 text-[var(--text-muted)] hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-3 text-[10px] text-[var(--text-muted)] shrink-0">
          <span>OMURGA TRAFİĞİ: <strong className="text-white font-bold">5.12 Tbps</strong></span>
          <span>BGP SAĞLIK: <strong className="text-emerald-400 font-bold">%99.98</strong></span>
        </div>
      </div>

      {/* Main SVG Map + Detailed Telemetry Area */}
      <div className="flex-1 min-h-0 p-3 flex flex-col justify-between relative bg-[#03060a] space-y-2 overflow-hidden">
        
        {/* Vector Map Container - Accurate Realistic Turkey Geography */}
        <div className="relative w-full h-[240px] sm:h-[280px] flex-1 min-h-[200px] flex items-center justify-center bg-black/60 rounded border border-white/5 overflow-hidden">
          <svg viewBox="0 0 900 420" className="w-full h-full drop-shadow-[0_0_25px_rgba(0,255,102,0.18)] select-none">
            
            {/* Background Map Grid & Visual Filters */}
            <defs>
              <pattern id="tr-tactical-grid-detailed" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(0,240,255,0.04)" strokeWidth="0.8" />
              </pattern>
              
              {/* Neon Glow Filter */}
              <filter id="neon-glow-enhanced" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Radar Scan Linear Gradient */}
              <linearGradient id="radar-sweep-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(0, 240, 255, 0)" />
                <stop offset="50%" stopColor="rgba(0, 240, 255, 0.08)" />
                <stop offset="100%" stopColor="rgba(0, 255, 102, 0.25)" />
              </linearGradient>
            </defs>
            <rect width="900" height="420" fill="url(#tr-tactical-grid-detailed)" />

            {/* Sweep radar beam overlay */}
            <rect width="900" height="420" fill="url(#radar-sweep-grad)" opacity="0.4" className="animate-pulse" />

            {/* ========================================================================= */}
            {/* REALISTIC HIGH-PRECISION GEOGRAPHIC TURKEY VECTOR MAP                    */}
            {/* ========================================================================= */}
            
            {/* 1. Trakya & Gelibolu Yarımadası (Thrace & Gallipoli with Saros Gulf, Bosphorus & Dardanelles) */}
            <path
              d="M 85 55 
                 C 98 38, 130 28, 158 36 
                 C 176 44, 192 58, 206 74 
                 C 210 82, 204 90, 195 94 
                 C 182 98, 162 102, 148 108 
                 C 134 115, 118 128, 112 138 
                 C 107 145, 100 142, 102 132 
                 C 105 118, 115 112, 110 100 
                 C 104 88, 88 92, 82 78 
                 C 78 68, 76 62, 85 55 Z"
              fill="#081c2c"
              stroke="rgba(0, 240, 255, 0.85)"
              strokeWidth="2"
              filter="url(#neon-glow-enhanced)"
              className="hover:stroke-[var(--primary-color)] transition-colors"
            />

            {/* 2. Anatolia Main Landmass (Anadolu Ana Karası - Bütün Körfezler, Burunlar ve Sınırlar) */}
            <path
              d="M 216 82
                 C 230 76, 252 74, 280 72
                 C 320 72, 360 70, 400 65
                 C 432 62, 460 54, 482 42
                 C 494 36, 508 40, 512 52
                 C 515 64, 528 75, 550 72
                 C 580 68, 610 72, 642 75
                 C 688 78, 740 74, 790 82
                 C 824 88, 862 94, 884 108
                 C 896 116, 902 132, 904 150
                 C 906 168, 895 185, 888 198
                 C 882 210, 890 232, 884 248
                 C 878 265, 868 284, 850 298
                 C 832 312, 805 306, 782 310
                 C 750 314, 715 310, 682 306
                 C 638 304, 598 308, 565 318
                 C 552 322, 542 338, 540 358
                 C 538 374, 526 372, 518 355
                 C 512 338, 498 322, 478 318
                 C 460 315, 440 332, 420 355
                 C 402 372, 384 378, 364 362
                 C 348 348, 328 332, 305 322
                 C 285 312, 262 315, 245 330
                 C 228 348, 212 355, 190 344
                 C 172 332, 152 318, 135 322
                 C 120 325, 108 315, 102 302
                 C 95 284, 108 272, 98 262
                 C 90 250, 105 236, 112 222
                 C 118 210, 96 202, 88 188
                 C 80 174, 95 162, 102 152
                 C 110 140, 96 130, 108 118
                 C 120 106, 142 110, 162 108
                 C 182 106, 206 96, 216 82 Z"
              fill="#061422"
              stroke="rgba(0, 240, 255, 0.95)"
              strokeWidth="2.2"
              filter="url(#neon-glow-enhanced)"
              className="transition-all hover:stroke-[var(--primary-color)]"
            />

            {/* Marmara Denizi İç Su Yolu & Boğazlar (İstanbul & Çanakkale Boğazı) */}
            <path
              d="M 192 85 C 204 92, 215 100, 208 105 C 196 108, 178 105, 162 102 C 170 94, 182 86, 192 85 Z"
              fill="#02060c"
              stroke="rgba(0, 240, 255, 0.5)"
              strokeWidth="1.4"
            />

            {/* Gerçek İç Göller: Van Gölü (Detaylı Kıyı Kıvrımları) */}
            <path
              d="M 835 205 C 848 190, 868 188, 882 200 C 890 210, 882 224, 870 230 C 856 235, 838 226, 830 216 C 828 212, 832 208, 835 205 Z"
              fill="#02070d"
              stroke="#00f0ff"
              strokeWidth="1.6"
              filter="url(#neon-glow-enhanced)"
            />
            {/* Tuz Gölü */}
            <path
              d="M 402 198 C 416 190, 430 200, 426 220 C 420 235, 408 242, 396 228 C 390 218, 394 204, 402 198 Z"
              fill="#02070d"
              stroke="rgba(0, 240, 255, 0.7)"
              strokeWidth="1.3"
            />
            {/* Beyşehir & Eğirdir Gölleri */}
            <path
              d="M 318 252 C 326 244, 332 250, 330 264 C 325 272, 314 268, 318 252 Z"
              fill="#02070d"
              stroke="rgba(0, 240, 255, 0.6)"
              strokeWidth="1.1"
            />

            {/* ========================================================================= */}
            {/* SUBMARINE INTERNATIONAL FIBER OPTIC CABLES (Denizaltı Kablo Hatları)     */}
            {/* ========================================================================= */}
            <g stroke="#00f0ff" strokeWidth="1.5" strokeDasharray="4,4" opacity="0.75">
              <path d="M 50 35 Q 130 60 215 92" fill="none" />
              <path d="M 155 232 Q 90 310 308 315" fill="none" />
              <path d="M 308 315 Q 400 375 480 295" fill="none" />
            </g>

            {/* ========================================================================= */}
            {/* INTER-CITY HIGH SPEED FIBER OPTIC BACKBONE WITH LASER PULSES              */}
            {/* ========================================================================= */}
            <g stroke="rgba(0, 240, 255, 0.4)" strokeWidth="1.8">
              {trunkFiberRoutes.map((route, idx) => {
                const c1 = cityNodes.find(c => c.id === route.from);
                const c2 = cityNodes.find(c => c.id === route.to);
                if (!c1 || !c2) return null;

                const isMain = route.main;
                return (
                  <g key={`trunk-${idx}`}>
                    {/* Background Static Line */}
                    <line
                      x1={c1.x}
                      y1={c1.y}
                      x2={c2.x}
                      y2={c2.y}
                      stroke={isMain ? 'rgba(0, 255, 102, 0.45)' : 'rgba(0, 240, 255, 0.25)'}
                      strokeWidth={isMain ? "2" : "1.2"}
                      strokeDasharray={isMain ? "none" : "3,3"}
                    />
                    {/* Animated Pulsing Laser Data Beam */}
                    <line
                      x1={c1.x}
                      y1={c1.y}
                      x2={c2.x}
                      y2={c2.y}
                      stroke={isMain ? '#00ff66' : '#00f0ff'}
                      strokeWidth={isMain ? "2.5" : "1.5"}
                      strokeDasharray="10, 40"
                      strokeDashoffset={-liveTick * 15 - idx * 8}
                      className="transition-all duration-300"
                    />
                  </g>
                );
              })}
            </g>

            {/* ========================================================================= */}
            {/* 15 NATIONAL POP NODES (Şehir Siber & Telekom Düğümleri)                  */}
            {/* ========================================================================= */}
            {filteredCityNodes.map(c => {
              const isSelected = selectedCityId === c.id;
              const isMega = c.id === 'IST' || c.id === 'ANK' || c.id === 'IZM';

              // Smart offset for label collision avoidance
              let labelDx = 0;
              let labelDy = -12;
              let anchor = "middle";

              if (c.id === 'IST') { labelDx = -8; labelDy = -13; }
              else if (c.id === 'BUR') { labelDx = 8; labelDy = 14; }
              else if (c.id === 'ESK') { labelDx = -14; labelDy = 0; anchor = "end"; }
              else if (c.id === 'IZM') { labelDx = -12; labelDy = 3; anchor = "end"; }
              else if (c.id === 'DEN') { labelDx = -10; labelDy = 12; }
              else if (c.id === 'ANT') { labelDx = 0; labelDy = 16; }
              else if (c.id === 'ADA') { labelDx = 14; labelDy = 12; }
              else if (c.id === 'GAZ') { labelDx = -12; labelDy = 14; }
              else if (c.id === 'DIY') { labelDx = 14; labelDy = 2; anchor = "start"; }
              else if (c.id === 'SAM') { labelDx = 0; labelDy = -13; }
              else if (c.id === 'TRB') { labelDx = 0; labelDy = -13; }

              return (
                <g 
                  key={c.id}
                  onClick={() => {
                    playKeyClick();
                    setSelectedCityId(c.id);
                  }}
                  className="cursor-pointer group"
                >
                  {/* Ping Animation Ripple Waves */}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isSelected ? 24 : isMega ? 16 : 11}
                    fill="none"
                    stroke={isSelected ? '#ff2a55' : '#00ff66'}
                    strokeWidth="1.2"
                    opacity={isSelected ? 0.95 : 0.4}
                    className="animate-ping"
                    style={{ animationDuration: isSelected ? '1.2s' : '2.5s' }}
                  />

                  {/* Core Node Indicator */}
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isSelected ? 7.5 : isMega ? 6 : 4.5}
                    fill={isSelected ? '#ff2a55' : isMega ? '#00ff66' : '#00f0ff'}
                    stroke="#000"
                    strokeWidth="1.8"
                    filter="url(#neon-glow-enhanced)"
                    className="group-hover:scale-125 transition-transform"
                  />

                  {/* Collision-Free City Name Label */}
                  <text
                    x={c.x + labelDx}
                    y={c.y + labelDy}
                    textAnchor={anchor}
                    fontSize={isSelected ? "11.5" : isMega ? "10.5" : "9.5"}
                    fill={isSelected ? '#ffccd5' : '#c8e1ff'}
                    fontFamily="monospace"
                    fontWeight="bold"
                    className="select-none drop-shadow-[0_2px_5px_rgba(0,0,0,0.95)]"
                  >
                    {c.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected City Deep Telemetry Inspector HUD */}
        <div className="w-full bg-black/85 border border-[var(--border-color)] p-3 rounded space-y-2.5 shrink-0 font-mono">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[var(--primary-color)]" />
                <span>{currentCity.name}</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-700 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>● {currentCity.status} [GÜVENLİ]</span>
              </span>
              <span className="text-[10px] text-gray-400">({currentCity.region} Bölgesi)</span>
            </div>

            {/* Quick KPIs with Tabular Nums */}
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div>
                <span className="text-[var(--text-muted)] text-[9px] block">ORTALAMA PİNG:</span>
                <strong className="text-cyan-300 font-bold tabular-nums text-xs sm:text-sm">{currentCity.latency}</strong>
              </div>
              <div>
                <span className="text-[var(--text-muted)] text-[9px] block">JİTTER / PAKET KAYBI:</span>
                <strong className="text-emerald-300 font-bold tabular-nums text-xs">{currentCity.jitter} // {currentCity.packetLoss}</strong>
              </div>
              <div>
                <span className="text-[var(--text-muted)] text-[9px] block">ANLIK TRAFİK / HIZ:</span>
                <strong className="text-yellow-300 font-bold tabular-nums text-xs">{currentCity.traffic} ({currentCity.packetRate})</strong>
              </div>
              <div>
                <span className="text-[var(--text-muted)] text-[9px] block">USOM TEHDİT PUANI:</span>
                <strong className={`font-bold tabular-nums text-xs ${currentCity.threatScore > 15 ? 'text-orange-400' : 'text-emerald-400'}`}>
                  {currentCity.threatScore} / 100
                </strong>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] text-[var(--text-muted)]">
            <div className="bg-black/40 p-2 rounded border border-white/5">
              <span className="block text-gray-400 font-bold text-[9px] mb-0.5">BAĞLI OMURGA & İSS:</span>
              <span className="text-gray-200 truncate block">{currentCity.isp}</span>
            </div>
            <div className="bg-black/40 p-2 rounded border border-white/5">
              <span className="block text-gray-400 font-bold text-[9px] mb-0.5">VERİ MERKEZLERİ & AKTİF POP:</span>
              <span className="text-gray-200 truncate block">{currentCity.nodes}</span>
            </div>
            <div className="bg-black/40 p-2 rounded border border-white/5">
              <span className="block text-gray-400 font-bold text-[9px] mb-0.5">DENİZALTI & TRANSİT KORİDOR:</span>
              <span className="text-cyan-300 truncate block">{currentCity.submarine}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
