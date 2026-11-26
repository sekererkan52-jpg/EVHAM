import React, { useState } from 'react';
import { Globe, Crosshair, ArrowUpDown, Zap, ShieldAlert, Activity, Server, Radio } from 'lucide-react';
import RetroThreatMap from './RetroThreatMap';
import { playKeyClick } from '../utils/audio';

export default function GlobalThreatMapBox({ attacks = [], onSelectAttack, heightClass: defaultHeightClass = 'h-[calc(100vh-190px)] min-h-[500px]' }) {
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [heightMode, setHeightMode] = useState('TALL'); // 'TALL' (GENİŞ) default per specification

  const detailedAttacks = attacks && attacks.length >= 4 ? attacks : [
    {
      id: 'ATK-8812',
      originFlag: '🇷🇺',
      originCountry: 'Rusya Anycast',
      originCode: 'RU',
      targetFlag: '🇹🇷',
      targetCountry: 'Türkiye (Finans/FAST)',
      targetCode: 'TR',
      vector: 'SYN / ACK Volumetric Flood',
      targetSector: 'Bankacılık & FAST / EFT',
      peakBandwidth: '1.42 Tbps',
      packetRate: '310 Mpps',
      severity: 'DEFCON-1',
      isTurkishTarget: true,
      port: 'TCP 443 / 8443'
    },
    {
      id: 'ATK-8813',
      originFlag: '🇳🇱',
      originCountry: 'Amsterdam IX',
      originCode: 'NL',
      targetFlag: '🇹🇷',
      targetCountry: 'Türkiye (BTK / USOM)',
      targetCode: 'TR',
      vector: 'DNS Amplification & NTP Reflection',
      targetSector: 'Kamu & Siber Savunma',
      peakBandwidth: '890 Gbps',
      packetRate: '195 Mpps',
      severity: 'CRITICAL',
      isTurkishTarget: true,
      port: 'UDP 53 / 123'
    },
    {
      id: 'ATK-8814',
      originFlag: '🇨🇳',
      originCountry: 'Çin Omurgası',
      originCode: 'CN',
      targetFlag: '🇺🇸',
      targetCountry: 'ABD (AWS Us-East-1)',
      targetCode: 'US',
      vector: 'Mirai Variant Botnet Swarm',
      targetSector: 'Bulut Altyapısı',
      peakBandwidth: '1.15 Tbps',
      packetRate: '280 Mpps',
      severity: 'CRITICAL',
      isTurkishTarget: false,
      port: 'TCP 80 / 443'
    },
    {
      id: 'ATK-8815',
      originFlag: '🇺🇸',
      originCountry: 'ABD Edge Düğümü',
      originCode: 'US',
      targetFlag: '🇩🇪',
      targetCountry: 'Almanya (DE-CIX)',
      targetCode: 'DE',
      vector: 'SSDP / Memcached Amplification',
      targetSector: 'Telekom Omurgası',
      peakBandwidth: '620 Gbps',
      packetRate: '140 Mpps',
      severity: 'HIGH',
      isTurkishTarget: false,
      port: 'UDP 1900 / 11211'
    },
    {
      id: 'ATK-8816',
      originFlag: '🇸🇬',
      originCountry: 'Singapur Transit',
      originCode: 'SG',
      targetFlag: '🇹🇷',
      targetCountry: 'Türkiye (Turkcell/TT)',
      targetCode: 'TR',
      vector: 'HTTPS Encrypted Layer-7 Slowloris',
      targetSector: 'Mobil & Sabit Genişbant',
      peakBandwidth: '540 Gbps',
      packetRate: '110 Mpps',
      severity: 'CRITICAL',
      isTurkishTarget: true,
      port: 'TCP 443'
    },
    {
      id: 'ATK-8817',
      originFlag: '🏴‍☠️',
      originCountry: 'Darknet Swarm',
      originCode: 'XX',
      targetFlag: '🇺🇦',
      targetCountry: 'Ukrayna (UA-IX)',
      targetCode: 'UA',
      vector: 'Wiper / DDoS Combo Carpet Bombing',
      targetSector: 'Enerji & SCADA',
      peakBandwidth: '980 Gbps',
      packetRate: '220 Mpps',
      severity: 'DEFCON-1',
      isTurkishTarget: false,
      port: 'Multi-Vector'
    }
  ];

  const filteredAttacks = detailedAttacks.filter(atk => {
    if (filterSeverity === 'DEFCON-1') return atk.severity === 'DEFCON-1';
    if (filterSeverity === 'CRITICAL') return atk.severity === 'CRITICAL' || atk.severity === 'DEFCON-1';
    if (filterSeverity === 'TR') return atk.isTurkishTarget;
    return true;
  });

  // Sort attacks strictly by bandwidth (HACİM) for the display table
  const sortedForDisplay = React.useMemo(() => {
    return [...filteredAttacks].sort((a, b) => {
      const parseBw = (str) => {
        if (!str) return 0;
        const num = parseFloat(str) || 0;
        if (String(str).toLowerCase().includes('tbps')) return num * 1000;
        return num;
      };
      return parseBw(b.peakBandwidth) - parseBw(a.peakBandwidth);
    });
  }, [filteredAttacks]);

  // Compute active height class based on manual height mode
  const activeHeight = React.useMemo(() => {
    switch (heightMode) {
      case 'COMPACT': return 'h-[460px]';
      case 'STANDARD': return 'h-[600px]';
      case 'TALL': return 'min-h-[480px] h-[580px] md:h-[750px]';
      default: return defaultHeightClass;
    }
  }, [heightMode, defaultHeightClass]);

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden transition-all duration-300 ${activeHeight}`}>
      {/* Box Header - Single Clean Header with Height Controls */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <Globe className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse" />
          <h3 className="text-xs sm:text-sm font-bold tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>KÜRESEL VEKTÖREL SİBER TAARRUZ RADARI</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-cyan-950/70 border border-cyan-800 text-cyan-300 rounded shrink-0">
              VEKTÖREL RADAR
            </span>
          </h3>
        </div>

        {/* Height Controls & Filter Pills */}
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

          {['ALL', 'DEFCON-1', 'CRITICAL', 'TR'].map(sev => (
            <button
              key={sev}
              onClick={() => {
                playKeyClick();
                setFilterSeverity(sev);
              }}
              className={`px-1.5 py-0.5 rounded text-[9px] font-mono border transition-all ${
                filterSeverity === sev
                  ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold shadow-[0_0_8px_var(--primary-glow)]'
                  : 'border-[var(--border-color)] bg-black/40 text-[var(--text-muted)] hover:text-white'
              }`}
            >
              {sev === 'TR' ? '🇹🇷 TR' : sev}
            </button>
          ))}
        </div>
      </div>

      {/* Sub Header HUD Strip */}
      <div className="min-h-[34px] px-3 py-1 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono shrink-0 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-3 text-[10px] shrink-0">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="text-[var(--text-muted)]">Canlı Vektör:</span>
            <span className="font-bold text-red-400">{filteredAttacks.length}</span>
          </div>
          <span className="text-[var(--text-muted)]">|</span>
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-yellow-400" />
            <span className="text-[var(--text-muted)]">Zirve Hacim:</span>
            <span className="font-bold text-yellow-300">
              {sortedForDisplay.length > 0 ? sortedForDisplay[0].peakBandwidth : 'Ölçüm yok'}
            </span>
          </div>
          <span className="text-[var(--text-muted)]">|</span>
          <div className="hidden sm:flex items-center gap-1">
            <Radio className="w-3 h-3 text-cyan-400" />
            <span className="text-[var(--text-muted)]">Veri Kaynağı:</span>
            <span className="font-bold text-amber-300">
              {sortedForDisplay.some(a => a.isSimulated) ? 'SİMÜLASYON RADARI' : 'CANLI TELEMETRİ'}
            </span>
          </div>
        </div>

        <span className="text-[10px] text-cyan-400 font-bold hidden md:inline">
          GLOBAL ANYCAST MESH BAĞLI
        </span>
      </div>

      {/* Main Canvas + Trajectory Stream List */}
      <div className="p-3 flex-1 min-h-0 flex flex-col justify-between space-y-2 bg-[#03060a] overflow-hidden">
        <div className="w-full h-[220px] sm:h-[260px] flex-1 min-h-[190px] bg-black/50 rounded border border-white/5 overflow-hidden">
          <RetroThreatMap attacks={filteredAttacks} onSelectAttack={onSelectAttack} />
        </div>

        {/* Live Attack Trajectory Ticker Table (Sorted by Bandwidth) */}
        <div className="w-full bg-black/85 border border-[var(--border-color)] rounded p-2.5 space-y-2 shrink-0">
          <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] font-bold border-b border-white/5 pb-1">
            <span>CANLI TAARRUZ VEKTÖRÜ & HEDEF SEKTÖR</span>
            <span>HACMİ (AZALAN) / PORT / SEVİYE</span>
          </div>

          <div className="divide-y divide-white/5 max-h-[145px] overflow-y-auto space-y-1.5">
            {sortedForDisplay.map((atk, idx) => (
              <div
                key={atk.id || idx}
                onClick={() => {
                  playKeyClick();
                  onSelectAttack && onSelectAttack(atk);
                }}
                className="py-1.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 hover:bg-white/5 cursor-pointer text-[11px] group transition-colors rounded px-1.5"
              >
                <div className="flex flex-col truncate">
                  <div className="flex items-center gap-1.5 truncate">
                    {atk.isSimulated && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800 font-bold shrink-0 animate-pulse">
                        TEST SİMÜLASYONU
                      </span>
                    )}
                    <span className="text-gray-200 font-bold truncate">
                      {atk.originFlag} {atk.originCountry} ➔ {atk.targetFlag} {atk.targetCountry}
                    </span>
                    <span className="text-[10px] text-cyan-400 hidden sm:inline truncate">
                      [{atk.targetSector}]
                    </span>
                  </div>
                  <span className="text-[9px] text-gray-500 font-mono truncate pl-1">
                    ({atk.vector})
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <span className="text-yellow-300 font-bold text-xs">{atk.peakBandwidth}</span>
                  <span className="text-[10px] text-gray-400 hidden sm:inline">{atk.port || 'TCP/UDP'}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                    atk.severity === 'CRITICAL_VOLUMETRIC' || atk.severity === 'DEFCON-1' 
                      ? 'bg-red-950 text-red-400 border border-red-800' 
                      : atk.severity === 'CRITICAL' || atk.severity === 'HIGH'
                        ? 'bg-orange-950 text-orange-400 border border-orange-800'
                        : 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                  }`}>
                    {atk.severityLabel || (atk.severity === 'CRITICAL_VOLUMETRIC' ? 'DEFCON-1' : atk.severity)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

