import React, { useState } from 'react';
import { 
  HeartPulse, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Wrench, 
  Terminal, 
  RefreshCw, 
  ShieldCheck, 
  Cpu, 
  Radio,
  ArrowUpDown
} from 'lucide-react';
import { playKeyClick, playRecoverySound } from '../utils/audio';

export default function SelfHealingConsole({ 
  sources = [], 
  incidents = [], 
  onHealSource, 
  healingSourceId,
  heightClass = 'h-[520px]'
}) {
  const [activeTab, setActiveTab] = useState('SOURCES'); // SOURCES, DIAGNOSTICS, INCIDENTS
  const [selectedSource, setSelectedSource] = useState(null);
  const [sortBy, setSortBy] = useState('STATUS'); // STATUS, LATENCY, ERRORS, NAME

  const healthyCount = sources.filter(s => s.status === 'HEALTHY').length;
  const recoveringCount = sources.filter(s => s.status === 'RECOVERING').length;
  const failedCount = sources.filter(s => s.status === 'CRITICAL_FAIL').length;

  const sortedSources = [...sources].sort((a, b) => {
    if (sortBy === 'STATUS') {
      const getRank = (s) => (s === 'CRITICAL_FAIL' ? 3 : s === 'RECOVERING' ? 2 : 1);
      const diff = getRank(b.status) - getRank(a.status);
      if (diff !== 0) return diff;
      return (b.lastLatencyMs || 0) - (a.lastLatencyMs || 0);
    }
    if (sortBy === 'LATENCY') {
      return (b.lastLatencyMs || 0) - (a.lastLatencyMs || 0);
    }
    if (sortBy === 'ERRORS') {
      return (b.consecutiveFailures || 0) - (a.consecutiveFailures || 0);
    }
    if (sortBy === 'NAME') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'HEALTHY':
        return {
          bg: 'bg-emerald-950/40 border-emerald-700 text-emerald-400',
          icon: <CheckCircle2 className="w-3 h-3 text-emerald-400" />,
          label: 'SAĞLIKLI [200 OK]'
        };
      case 'RECOVERING':
        return {
          bg: 'bg-yellow-950/50 border-yellow-600 text-yellow-400 animate-pulse',
          icon: <RefreshCw className="w-3 h-3 text-yellow-400 animate-spin" />,
          label: 'OTONOM ONARILIYOR'
        };
      case 'CRITICAL_FAIL':
        return {
          bg: 'bg-red-950/70 border-red-500 text-red-400 animate-pulse shadow-[0_0_10px_#ff0055]',
          icon: <XCircle className="w-3 h-3 text-red-400" />,
          label: 'MÜDAHALE GEREKİYOR'
        };
      default:
        return {
          bg: 'bg-gray-900 border-gray-700 text-gray-400',
          icon: <CheckCircle2 className="w-3 h-3 text-gray-400" />,
          label: 'BEKLEMEDE'
        };
    }
  };

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden ${heightClass}`}>
      {/* Box Header - Standardized Height */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <HeartPulse className="w-4 h-4 text-[var(--primary-color)] animate-pulse shrink-0" />
          <h2 className="text-xs sm:text-sm font-bold font-mono tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>KAYNAK DAYANIKLILIK KONSOLU</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-cyan-950/70 border border-cyan-800 text-cyan-400 rounded shrink-0" title="Yeniden Deneme, Gecikme Ölçümü ve Yedek Kaynak Yönlendirmesi">
              RETRY & FAILOVER
            </span>
          </h2>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 text-[10px] font-mono shrink-0">
          {[
            { id: 'SOURCES', label: `KAYNAKLAR (${sources.length})` },
            { id: 'INCIDENTS', label: `ARIZA (${incidents.length})` }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => {
                playKeyClick();
                setActiveTab(t.id);
              }}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono border transition-all ${
                activeTab === t.id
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
      <div className="h-8 px-3 py-0 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 text-[10px]">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-emerald-400 font-bold">{healthyCount} OK</span>
          </div>
          <span className="text-[var(--text-muted)]">|</span>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-spin" />
            <span className="text-yellow-400 font-bold">{recoveringCount} İyileşiyor</span>
          </div>
          <span className="text-[var(--text-muted)]">|</span>
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
            <span className="text-red-400 font-bold">{failedCount} Hata</span>
          </div>
        </div>

        {/* Dynamic Sorting Pills */}
        <div className="flex items-center gap-1 text-[10px] shrink-0">
          <span className="text-[var(--text-muted)] flex items-center gap-0.5 mr-0.5 text-[10px]">
            <ArrowUpDown className="w-3 h-3" /> Sırala:
          </span>
          {[
            { id: 'STATUS', label: '⚠️ Durum' },
            { id: 'LATENCY', label: '⏱️ Gecikme' },
            { id: 'ERRORS', label: '🚨 Hata' },
            { id: 'NAME', label: '🔤 A-Z' }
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

      {/* Critical Fail Attention Banner if any */}
      {failedCount > 0 && (
        <div className="bg-red-950/80 border-b border-red-600 px-3 py-2 text-xs font-mono text-red-200 flex items-center justify-between gap-2 animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>
              <strong>DİKKAT:</strong> {failedCount} veri kaynağında otonom onarım başarısız oldu! Manuel müdahale bekleniyor.
            </span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2.5">
        {activeTab === 'SOURCES' ? (
          sortedSources.map(src => {
            const badge = getStatusBadge(src.status);
            const isHealing = healingSourceId === src.id;

            return (
              <div
                key={src.id}
                className={`p-2.5 rounded border transition-all ${
                  src.status === 'CRITICAL_FAIL'
                    ? 'border-red-600 bg-red-950/30 shadow-[0_0_12px_rgba(255,0,85,0.2)]'
                    : src.status === 'RECOVERING'
                    ? 'border-yellow-600 bg-yellow-950/20'
                    : 'border-[var(--border-color)] bg-black/40 hover:border-[var(--primary-color)]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs font-mono text-[var(--text-main)] truncate">
                        {src.name}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/60 border border-[var(--border-color)] text-[var(--primary-color)] font-mono shrink-0">
                        {src.type}
                      </span>
                      {src.isFallbackActive && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-yellow-950 border border-yellow-700 text-yellow-300 font-mono shrink-0">
                          YEDEK AYNA
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] font-mono mt-0.5 truncate">
                      {src.currentUrl}
                    </div>
                  </div>

                  {/* Actions & Status */}
                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-[var(--border-color)]/40">
                    {/* Latency */}
                    <span className="text-[10px] font-mono text-[var(--text-muted)] min-w-[50px] text-right">
                      {src.lastLatencyMs} ms
                    </span>

                    {/* Status Badge */}
                    <div className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold flex items-center gap-1 min-w-[130px] justify-center ${badge.bg}`}>
                      {badge.icon}
                      <span>{badge.label}</span>
                    </div>

                    {/* Manual Heal / Probe Button */}
                    <button
                      onClick={async () => {
                        playKeyClick();
                        const ok = await onHealSource(src.id);
                        if (ok) playRecoverySound();
                      }}
                      disabled={isHealing}
                      className="px-2 py-0.5 rounded border border-[var(--primary-color)]/60 bg-[var(--primary-color)]/10 hover:bg-[var(--primary-color)]/30 text-[var(--primary-color)] text-[10px] font-mono flex items-center gap-1 transition-all shrink-0 cursor-pointer"
                      title="Kaynağı Manuel Test Et ve Onar"
                    >
                      <Wrench className={`w-3 h-3 ${isHealing ? 'animate-spin' : ''}`} />
                      <span>{isHealing ? 'ONARILIYOR...' : 'TEST / ONAR'}</span>
                    </button>
                  </div>
                </div>

                {/* Last Error Message if exists */}
                {src.lastError && (
                  <div className="mt-2 text-[10px] font-mono text-red-400 bg-red-950/40 p-1.5 rounded border border-red-900/40">
                    <strong>HATA:</strong> {src.lastError} (Ardı ardına hata: {src.consecutiveFailures})
                  </div>
                )}
              </div>
            );
          })
        ) : (
          /* INCIDENTS TAB */
          incidents.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] text-xs font-mono">
              <ShieldCheck className="w-8 h-8 mb-2 text-emerald-400 opacity-60" />
              <span>Sistemde çözülmemiş kritik arıza kaydı bulunmuyor. Tüm kaynaklar stabil.</span>
            </div>
          ) : (
            incidents.map(inc => (
              <div key={inc.id} className="p-2.5 rounded border border-red-700 bg-red-950/30 text-xs font-mono space-y-1">
                <div className="flex items-center justify-between text-red-400 font-bold">
                  <span>{inc.sourceName}</span>
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {new Date(inc.timestamp).toLocaleString('tr-TR')}
                  </span>
                </div>
                <p className="text-red-200 text-[11px]">{inc.message}</p>
                <div className="text-[10px] text-[var(--text-muted)] bg-black/60 p-1 rounded">
                  Hata Detayı: {inc.errorDetail}
                </div>
              </div>
            ))
          )
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--border-color)] bg-black/40 px-3 py-1.5 text-[10px] text-[var(--text-muted)] font-mono flex items-center justify-between">
        <span>OTOMATİK KURTARMA MEKANİZMASI: EXPONENTIAL BACKOFF + MIRROR SWITCH</span>
        <span className="text-[var(--primary-color)]">HER 15s DENETİM</span>
      </div>
    </div>
  );
}
