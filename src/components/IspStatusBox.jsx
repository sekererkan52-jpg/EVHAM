import React, { useState } from 'react';
import { Wifi, WifiOff, AlertOctagon, TrendingUp, CheckCircle, Search, ArrowUpDown } from 'lucide-react';
import { playKeyClick } from '../utils/audio';
import OscilloscopeWaveform from './OscilloscopeWaveform';

export default function IspStatusBox({ isps = [], heightClass = 'h-[520px]' }) {
  const [tab, setTab] = useState('ALL'); // ALL, TR, GLOBAL
  const [sortBy, setSortBy] = useState('ANOMALY'); // ANOMALY, LATENCY, REPORTS, TURKEY

  const sortedAndFiltered = [...isps]
    .filter(item => {
      if (tab === 'TR') return item.country === 'TR';
      if (tab === 'GLOBAL') return item.country !== 'TR';
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'ANOMALY') {
        const scoreA = a.status !== 'OPERATIONAL' ? (a.anomalyScore || 0) + 100 : (a.anomalyScore || 0);
        const scoreB = b.status !== 'OPERATIONAL' ? (b.anomalyScore || 0) + 100 : (b.anomalyScore || 0);
        return scoreB - scoreA;
      }
      if (sortBy === 'LATENCY') {
        return (b.avgLatencyMs || 0) - (a.avgLatencyMs || 0);
      }
      if (sortBy === 'REPORTS') {
        return (b.userReports || 0) - (a.userReports || 0);
      }
      if (sortBy === 'TURKEY') {
        if (a.country === 'TR' && b.country !== 'TR') return -1;
        if (a.country !== 'TR' && b.country === 'TR') return 1;
        return (b.anomalyScore || 0) - (a.anomalyScore || 0);
      }
      return 0;
    });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPERATIONAL':
        return {
          bg: 'bg-emerald-950/40 border-emerald-800 text-emerald-400',
          label: 'STABİL / NORMAL'
        };
      case 'DEGRADED':
        return {
          bg: 'bg-yellow-950/50 border-yellow-800 text-yellow-400',
          label: 'KISMEN YAVAŞLAMA'
        };
      case 'PARTIAL_OUTAGE':
      case 'MAJOR_OUTAGE':
        return {
          bg: 'bg-red-950/60 border-red-700 text-red-400 animate-pulse',
          label: 'BÖLGESEL KESİNTİ'
        };
      default:
        return {
          bg: 'bg-gray-900 border-gray-700 text-gray-400',
          label: 'BİLİNMİYOR'
        };
    }
  };

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden ${heightClass}`}>
      {/* Box Header - Standardized Height */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
          <h2 className="text-xs sm:text-sm font-bold font-mono tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>İSS (ISP) & OMURGA</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-emerald-950/70 border border-emerald-800 text-emerald-400 rounded shrink-0">
              BGP RADAR
            </span>
          </h2>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 text-[10px] font-mono shrink-0">
          {[
            { id: 'ALL', label: 'TÜMÜ' },
            { id: 'TR', label: '🇹🇷 TR' },
            { id: 'GLOBAL', label: '🌍 GLOBAL' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => {
                playKeyClick();
                setTab(t.id);
              }}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono border transition-all ${
                tab === t.id
                  ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold'
                  : 'border-[var(--border-color)] bg-black/40 text-[var(--text-muted)] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub Header Bar - Standardized 32px Height */}
      <div className="h-8 px-3 py-0 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)] shrink-0">
        <span className="text-[10px] truncate text-[var(--text-muted)]">YOĞUNLUK & ANOMALİ RADARI</span>

        {/* Dynamic Sorting Pills */}
        <div className="flex items-center gap-1 text-[10px] shrink-0">
          <span className="text-[var(--text-muted)] flex items-center gap-0.5 mr-0.5 text-[10px]">
            <ArrowUpDown className="w-3 h-3" /> Sırala:
          </span>
          {[
            { id: 'ANOMALY', label: '🚨 Anomali' },
            { id: 'LATENCY', label: '📈 Gecikme' },
            { id: 'REPORTS', label: '⚠️ Bildirim' },
            { id: 'TURKEY', label: '🇹🇷 TR' }
          ].map(s => (
            <button
              key={s.id}
              onClick={() => {
                playKeyClick();
                setSortBy(s.id);
              }}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono border transition-all ${
                sortBy === s.id
                  ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold shadow-[0_0_8px_var(--primary-glow)]'
                  : 'border-[var(--border-color)] bg-black/40 text-[var(--text-muted)] hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* ISP Items List */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5">
        {sortedAndFiltered.map(isp => {
          const badge = getStatusBadge(isp.status);
          const hasIncident = isp.status !== 'OPERATIONAL';

          return (
            <div
              key={isp.id}
              onClick={() => playKeyClick()}
              className={`p-2.5 rounded border transition-all ${
                hasIncident 
                  ? 'border-yellow-700/60 bg-yellow-950/20 shadow-[0_0_10px_rgba(255,176,0,0.15)]' 
                  : 'border-[var(--border-color)] bg-black/40 hover:border-[var(--primary-color)]'
              }`}
            >
              {/* Top Line: Name, Flag, AS Number, Status */}
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 truncate">
                  <span className="text-base shrink-0">{isp.country === 'TR' ? '🇹🇷' : '🌐'}</span>
                  <span className="font-bold text-xs font-mono text-[var(--text-main)] truncate">
                    {isp.name}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/60 border border-[var(--border-color)] text-[var(--primary-color)] font-mono shrink-0">
                    {isp.asNumber}
                  </span>
                </div>

                <div className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold shrink-0 ${badge.bg}`}>
                  {badge.label}
                </div>
              </div>

              {/* Region & Type subtitle */}
              <div className="text-[10px] text-[var(--text-muted)] font-mono mb-2">
                {isp.region} • {isp.type}
              </div>

              {/* Incident Alert Details if present */}
              {isp.activeAlert && (
                <div className="mb-2 p-1.5 rounded bg-red-950/40 border border-red-800/60 text-red-300 text-[11px] font-mono flex items-center gap-1.5">
                  <AlertOctagon className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span className="truncate">{isp.activeAlert}</span>
                </div>
              )}

              {/* Metrics: Structured 3-column micro grid */}
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono bg-black/50 p-1.5 rounded border border-[var(--border-color)]/60 items-center">
                <div className="flex items-center gap-1.5">
                  <OscilloscopeWaveform currentVal={isp.avgLatencyMs} status={isp.status} width={45} height={14} />
                  <span className="text-white font-semibold">{isp.avgLatencyMs}ms</span>
                </div>
                <div className="text-center truncate">
                  <span className="text-[var(--text-muted)]">Kayıp: </span>
                  <span className={isp.packetLossPercent !== '0.0%' ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                    {isp.packetLossPercent}
                  </span>
                </div>
                <div className="text-right truncate">
                  <span className="text-yellow-400 font-semibold">{isp.userReports} Rap</span>
                </div>
              </div>

              {/* Anomaly Score Meter Bar */}
              <div className="mt-2 flex items-center gap-2 text-[10px] font-mono">
                <span className="text-[var(--text-muted)] text-[9px] shrink-0">ANOMALİ:</span>
                <div className="flex-1 bg-black/60 rounded-full h-1.5 overflow-hidden border border-[var(--border-color)]">
                  <div
                    className={`h-full transition-all duration-500 ${
                      isp.anomalyScore > 60
                        ? 'bg-red-500 shadow-[0_0_8px_#ff0055]'
                        : isp.anomalyScore > 30
                        ? 'bg-yellow-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.max(isp.anomalyScore, 5)}%` }}
                  />
                </div>
                <span className={`text-[9px] font-bold shrink-0 ${isp.anomalyScore > 50 ? 'text-red-400' : 'text-[var(--text-muted)]'}`}>
                  %{isp.anomalyScore}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--border-color)] bg-black/40 px-3 py-1.5 text-[10px] text-[var(--text-muted)] font-mono flex items-center justify-between">
        <span>TÜRKİYE ULUSAL AĞ + SEABONE / MEDNAUTILUS</span>
        <span className="text-yellow-400">BGP ANOMALİ MONİTÖRÜ</span>
      </div>
    </div>
  );
}
