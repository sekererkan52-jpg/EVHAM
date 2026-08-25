import React from 'react';
import { Radio, Layers, AlertCircle, Clock, CheckCircle2, ChevronRight } from 'lucide-react';

export default function LiveFeedStream({ incidents = [], correlations = [], onSelectIncident, heightClass = 'h-[520px]' }) {
  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden ${heightClass}`}>
      {/* Header */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <Radio className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
          <h3 className="text-xs sm:text-sm font-bold tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>CANLI İSTİHBARAT AKIŞI & KORELASYONLAR</span>
          </h3>
        </div>

        <div className="text-[10px] text-emerald-400 flex items-center gap-1.5 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold">GERÇEK ZAMANLI</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3 text-xs">
        
        {/* Active Multi-Signal Correlations */}
        {correlations.length > 0 && (
          <div className="space-y-2">
            <span className="text-[10px] text-yellow-400 font-bold flex items-center gap-1">
              <Layers className="w-3 h-3" />
              <span>SİSTEMİK KORELASYON ALARMLARI ({correlations.length})</span>
            </span>

            {correlations.map(corr => (
              <div
                key={corr.id}
                className="p-2.5 rounded border border-yellow-700/60 bg-yellow-950/20 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-yellow-300">
                    {corr.title}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-yellow-950 border border-yellow-800 text-yellow-400">
                    {corr.status} // GÜVEN: %{corr.confidence}
                  </span>
                </div>

                <p className="text-[11px] text-gray-300">
                  {corr.summary}
                </p>

                <div className="flex flex-wrap items-center gap-1 pt-1">
                  <span className="text-[10px] text-[var(--text-muted)]">SİNYALLER:</span>
                  {corr.signals.map((sig, idx) => (
                    <span key={idx} className="px-1.5 py-0.2 text-[9px] rounded bg-black/60 border border-gray-800 text-gray-300">
                      {sig}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Chronological Event Ticker */}
        <div className="space-y-1.5">
          <span className="text-[10px] text-[var(--text-muted)] font-bold block">
            SON OPERASYONEL OLAY GÜNLÜĞÜ:
          </span>

          <div className="divide-y divide-white/5 border border-[var(--border-color)] rounded bg-black/40">
            {incidents.slice(0, 10).map((inc, idx) => (
              <div
                key={inc.id}
                onClick={() => onSelectIncident(inc)}
                className="p-2 flex items-center justify-between gap-2 hover:bg-black/60 cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="text-[10px] text-gray-500 font-mono shrink-0">
                    {new Date(inc.startedAt).toLocaleTimeString('tr-TR')}
                  </span>
                  <span className="text-gray-300 font-bold group-hover:text-[var(--primary-color)] truncate text-[11px]">
                    {inc.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-emerald-400 font-bold">
                    %{inc.confidenceScore}
                  </span>
                  <ChevronRight className="w-3 h-3 text-gray-600 group-hover:text-white" />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
