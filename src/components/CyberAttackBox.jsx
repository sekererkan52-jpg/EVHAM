import React, { useState } from 'react';
import { ShieldAlert, Crosshair, Zap, Activity, Filter, Globe, List, ArrowUpDown } from 'lucide-react';
import { playKeyClick } from '../utils/audio';
import { INITIAL_TELEMETRY } from '../data/initialTelemetry';
import RetroThreatMap from './RetroThreatMap';

export default function CyberAttackBox({ attacks = [], onSelectAttack, heightClass = 'h-[520px]' }) {
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [sortBy, setSortBy] = useState('INTENSITY'); // INTENSITY, TURKEY, SEVERITY, TIME
  const [viewMode, setViewMode] = useState('STREAM'); // STREAM or MAP

  const effectiveAttacks = attacks && attacks.length > 0 ? attacks : (INITIAL_TELEMETRY.cyberThreats.ddosAttacks || []);

  const parseBw = (str) => {
    if (!str) return 0;
    const num = parseFloat(str) || 0;
    if (String(str).toLowerCase().includes('tbps')) return num * 1000;
    return num;
  };

  // Filter & Sort dynamically by intensity / severity / TR priority
  const sortedAndFiltered = [...effectiveAttacks]
    .filter(a => {
      if (filterSeverity === 'ALL') return true;
      if (filterSeverity === 'DEFCON-1') return a.severity === 'DEFCON-1' || a.severity === 'CRITICAL_VOLUMETRIC';
      if (filterSeverity === 'CRITICAL') return a.severity === 'CRITICAL' || a.severity === 'CRITICAL_VOLUMETRIC' || a.severity === 'DEFCON-1';
      return a.severity === filterSeverity;
    })
    .sort((a, b) => {
      if (sortBy === 'INTENSITY') {
        return parseBw(b.peakBandwidth) - parseBw(a.peakBandwidth);
      }
      if (sortBy === 'TURKEY') {
        if (a.isTurkishTarget && !b.isTurkishTarget) return -1;
        if (!a.isTurkishTarget && b.isTurkishTarget) return 1;
        return parseBw(b.peakBandwidth) - parseBw(a.peakBandwidth);
      }
      if (sortBy === 'SEVERITY') {
        const score = (s) => (s === 'CRITICAL_VOLUMETRIC' || s === 'DEFCON-1' ? 4 : s === 'CRITICAL' ? 3 : s === 'HIGH' ? 2 : 1);
        return score(b.severity) - score(a.severity);
      }
      if (sortBy === 'TIME') {
        return new Date(b.timestamp) - new Date(a.timestamp);
      }
      return 0;
    });

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'CRITICAL_VOLUMETRIC':
      case 'DEFCON-1':
        return 'bg-red-600/30 text-red-400 border-red-500/80 animate-pulse';
      case 'CRITICAL':
        return 'bg-orange-600/30 text-orange-400 border-orange-500/80';
      case 'HIGH':
        return 'bg-yellow-600/20 text-yellow-400 border-yellow-500/50';
      default:
        return 'bg-blue-600/20 text-blue-400 border-blue-500/50';
    }
  };

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden ${heightClass}`}>
      {/* Box Header - Standardized Height */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40">
        <div className="flex items-center gap-2 truncate">
          <Crosshair className="w-4 h-4 text-red-500 animate-spin shrink-0" style={{ animationDuration: '8s' }} />
          <h2 className="text-xs sm:text-sm font-bold font-mono tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>SİBER SALDIRI & DDOS</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-red-950/70 border border-red-800 text-red-400 rounded shrink-0">
              TELEMETRİ
            </span>
          </h2>
        </div>

        {/* View Mode & Filters */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Mode Switcher */}
          <div className="flex items-center gap-0.5 bg-black/60 p-0.5 rounded border border-[var(--border-color)]">
            <button
              onClick={() => {
                playKeyClick();
                setViewMode('STREAM');
              }}
              title="Akış Görünümü"
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 transition-all ${
                viewMode === 'STREAM' 
                  ? 'bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold border border-[var(--primary-color)]/60' 
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              <List className="w-3 h-3" />
              <span className="hidden sm:inline">LİSTE</span>
            </button>
            <button
              onClick={() => {
                playKeyClick();
                setViewMode('MAP');
              }}
              title="Vektörel Dünya Tehdit Haritası"
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 transition-all ${
                viewMode === 'MAP' 
                  ? 'bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold border border-[var(--primary-color)]/60' 
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              <Globe className="w-3 h-3" />
              <span className="hidden sm:inline">HARİTA</span>
            </button>
          </div>

          {/* Severity Filters */}
          <div className="hidden xl:flex items-center gap-1 text-[10px] font-mono">
            {['ALL', 'DEFCON-1', 'CRITICAL'].map(sev => (
              <button
                key={sev}
                onClick={() => {
                  playKeyClick();
                  setFilterSeverity(sev);
                }}
                className={`px-1.5 py-0.5 rounded border transition-all ${
                  filterSeverity === sev
                    ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold'
                    : 'border-[var(--border-color)] bg-black/40 text-[var(--text-muted)] hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Radar HUD Sub-Header Bar - Standardized 32px Height */}
      <div className="h-8 px-3 py-0 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 text-[10px] truncate">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping shrink-0" />
            <span className="text-[var(--text-muted)]">Akış:</span>
            <span className="font-bold text-red-400">
              {attacks.filter(a => a.status === 'ACTIVE_ONGOING').length || attacks.length} Kayıt
            </span>
          </div>
          <span className="text-[var(--text-muted)]">|</span>
          <div className="flex items-center gap-1 truncate">
            <span className="text-[var(--text-muted)]">Maks:</span>
            <span className="font-bold text-yellow-300">
              {attacks.length > 0 ? attacks[0].peakBandwidth : '0 Gbps'}
            </span>
          </div>
        </div>

        {/* Dynamic Sorting Pills */}
        <div className="flex items-center gap-1 text-[10px] shrink-0">
          <span className="text-[var(--text-muted)] flex items-center gap-0.5 mr-0.5 text-[10px]">
            <ArrowUpDown className="w-3 h-3" /> Sırala:
          </span>
          {[
            { id: 'INTENSITY', label: '⚡ Hacim' },
            { id: 'TURKEY', label: '🇹🇷 TR' },
            { id: 'SEVERITY', label: '🚨 Tehdit' },
            { id: 'TIME', label: '🕒 Zaman' }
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

      {/* Attack View: Map or List Stream */}
      {viewMode === 'MAP' ? (
        <div className="p-3 flex-1 flex flex-col gap-2 overflow-y-auto">
          <RetroThreatMap attacks={sortedAndFiltered} onSelectAttack={onSelectAttack} />
          
          <div className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
            <span className="text-[var(--primary-color)] font-bold">// AKTİF HARİTA İSTİHBARATI:</span>
            <div className="space-y-1 mt-1">
              {sortedAndFiltered.slice(0, 3).map(atk => (
                <div
                  key={atk.id}
                  onClick={() => {
                    playKeyClick();
                    if (onSelectAttack) onSelectAttack(atk);
                  }}
                  className="p-1.5 rounded bg-black/60 border border-[var(--border-color)] flex items-center justify-between cursor-pointer hover:border-[var(--primary-color)] transition-all"
                >
                  <span className="text-white font-bold">{atk.originFlag} {atk.originCode} ➔ {atk.targetFlag} {atk.targetCountry}</span>
                  <span className="text-red-400 font-bold">{atk.peakBandwidth}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5">
          {sortedAndFiltered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] text-xs font-mono">
              <Activity className="w-8 h-8 mb-2 opacity-30 animate-pulse" />
              <span>Filtreye uygun saldırı bulunamadı.</span>
            </div>
          ) : (
            sortedAndFiltered.map(atk => (
              <div
                key={atk.id}
                onClick={() => {
                  playKeyClick();
                  if (onSelectAttack) onSelectAttack(atk);
                }}
                className="p-2.5 rounded border border-[var(--border-color)] bg-black/40 hover:border-[var(--primary-color)]/80 hover:bg-black/70 hover:shadow-[0_0_12px_rgba(0,255,102,0.15)] transition-all cursor-pointer flex flex-col justify-between gap-2 group"
              >
                {/* Top Row: Route & Badges */}
                <div className="flex items-center justify-between gap-2">
                  {/* Origin -> Target Route */}
                  <div className="flex items-center gap-1.5 text-xs font-bold font-mono text-[var(--text-main)] truncate">
                    <span className="flex items-center gap-1 shrink-0">
                      <span className="text-sm">{atk.originFlag}</span>
                      <span className="text-[var(--text-muted)] text-[11px]">{atk.originCode}</span>
                    </span>
                    <span className="text-red-500 font-extrabold px-0.5 animate-pulse">➔</span>
                    <span className="flex items-center gap-1 shrink-0">
                      <span className="text-sm">{atk.targetFlag}</span>
                      <span className="text-white text-xs">{atk.targetCountry}</span>
                    </span>
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {atk.isSimulated && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded border border-purple-500 bg-purple-950/90 text-purple-200 font-mono font-bold animate-pulse">
                        TEST SİMÜLASYONU
                      </span>
                    )}
                    {atk.isTurkishTarget && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded border border-red-500 bg-red-950/90 text-white font-mono font-bold animate-pulse">
                        🇹🇷 TR HEDEF
                      </span>
                    )}
                    <span className={`text-[10px] px-2 py-0.2 rounded border font-mono font-bold tracking-wider ${getSeverityBadge(atk.severity)}`}>
                      {atk.severityLabel || (atk.severity === 'CRITICAL_VOLUMETRIC' ? 'KRİTİK HACİM' : atk.severity)}
                    </span>
                  </div>
                </div>

                {/* Middle Row: Vector & Target Sector Details */}
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-black/50 p-1.5 rounded border border-[var(--border-color)]/60">
                  <div className="truncate">
                    <span className="text-[var(--text-muted)]">Vektör:</span>{' '}
                    <span className="text-[var(--primary-color)] font-semibold">{atk.vector}</span>
                  </div>
                  <div className="truncate text-right">
                    <span className="text-[var(--text-muted)]">Sektör:</span>{' '}
                    <span className="text-white font-semibold">{atk.targetSector}</span>
                  </div>
                </div>

                {/* Bottom Row: Metrics Strip & Timestamp */}
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono pt-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-red-400 font-bold bg-red-950/60 px-1.5 py-0.5 rounded border border-red-800/60 flex items-center gap-1">
                      <span>⚡</span> {atk.peakBandwidth}
                    </span>
                    <span className="text-cyan-400 bg-cyan-950/50 px-1.5 py-0.5 rounded border border-cyan-800/50 flex items-center gap-1">
                      <span>📦</span> {atk.packetRate}
                    </span>
                  </div>
                  <span className="text-[var(--text-muted)] text-[10px]">
                    {new Date(atk.timestamp).toLocaleTimeString('tr-TR')}
                  </span>
                </div>

              </div>
            ))
          )}
        </div>
      )}

      {/* Footer Info */}
      <div className="border-t border-[var(--border-color)] bg-black/40 px-3 py-1.5 text-[10px] text-[var(--text-muted)] font-mono flex items-center justify-between">
        <span>KAYNAK: HONEYPOT AĞI & TRAFİK TELEMETRİSİ</span>
        <span className="text-[var(--primary-color)]">OTOMATİK YENİLEME: 15s</span>
      </div>
    </div>
  );
}
