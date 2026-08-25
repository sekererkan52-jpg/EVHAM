import React from 'react';
import { 
  X, 
  ShieldAlert, 
  Clock, 
  ExternalLink, 
  Server, 
  Radio, 
  GitCommit, 
  AlertTriangle, 
  CheckCircle2, 
  Layers,
  Database,
  Globe,
  Share2
} from 'lucide-react';

export default function IncidentDetailModal({ incident, onClose }) {
  if (!incident) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm animate-in fade-in duration-150 font-mono">
      <div className="bg-[#090d14] border border-[var(--primary-color)] rounded shadow-[0_0_30px_rgba(0,0,0,0.9)] max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="h-12 px-4 bg-black/70 border-b border-[var(--border-color)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
            <span className="text-xs sm:text-sm font-bold text-[var(--primary-color)]">
              OLAY İSTİHBARAT RAPORU // {incident.id}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs">
          
          {/* 1. Incident Overview Strip */}
          <div className="bg-black/40 border border-[var(--border-color)] p-4 rounded space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                {incident.categoryIcon} {incident.typeLabel || incident.type} • {incident.regionFlag} {incident.region}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] px-2 py-0.5 rounded bg-black/80 border border-gray-700 text-gray-300">
                  ÖNCELİK: {incident.severity}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                  incident.status === 'AKTİF' || incident.status === 'ACTIVE' || incident.status === 'YÜKSELTİLDİ' || incident.status === 'ESCALATED'
                    ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse'
                    : 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                }`}>
                  DURUM: {incident.status}
                </span>
              </div>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
              {incident.title}
            </h2>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/5 text-[11px]">
              <div>
                <span className="text-[var(--text-muted)] block text-[10px]">GÜVENİLİRLİK SKORU</span>
                <span className="text-emerald-400 font-bold text-sm">
                  %{incident.confidenceScore} ({incident.confidenceLevel})
                </span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block text-[10px]">İLK TESPİT ZAMANI</span>
                <span className="text-gray-300 font-bold">
                  {new Date(incident.startedAt).toLocaleTimeString('tr-TR')} UTC+3
                </span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block text-[10px]">SON GÜNCELLEME</span>
                <span className="text-gray-300 font-bold">
                  {new Date(incident.updatedAt).toLocaleTimeString('tr-TR')}
                </span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block text-[10px]">DOĞRULANMIŞ KAYNAK</span>
                <span className="text-cyan-400 font-bold">{incident.sourcesCount} Bağımsız Kaynak</span>
              </div>
            </div>
          </div>

          {/* 2. Timeline Audit Trail */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[var(--primary-color)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>OLAY DENETİM ZAMAN ÇİZELGESİ (AUDIT TIMELINE)</span>
            </h3>

            <div className="bg-black/30 border border-[var(--border-color)] rounded p-3 space-y-2.5">
              {incident.timeline?.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-[11px] relative pl-2 border-l border-cyan-500/40 pb-1">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 -left-[5px] top-1 absolute ring-2 ring-black" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-cyan-300 font-bold">{step.event}</span>
                      <span className="text-[10px] text-[var(--text-muted)]">({step.time})</span>
                    </div>
                    <p className="text-gray-400 mt-0.5">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Affected Systems & Infrastructure */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[var(--primary-color)] flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5" />
              <span>ETKİLENEN SİSTEMLER VE ALTYAPI</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-black/30 border border-[var(--border-color)] p-3 rounded text-[11px]">
              <div>
                <span className="text-[var(--text-muted)] block text-[10px] mb-1">SERVİSLER & PROTOKOLLER:</span>
                <div className="flex flex-wrap gap-1">
                  {incident.affectedSystems?.services?.map((s, idx) => (
                    <span key={idx} className="px-1.5 py-0.5 rounded bg-black/60 border border-gray-800 text-gray-200">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[var(--text-muted)] block text-[10px] mb-1">ETKİLENEN BÖLGELER:</span>
                <div className="flex flex-wrap gap-1">
                  {incident.affectedSystems?.regions?.map((r, idx) => (
                    <span key={idx} className="px-1.5 py-0.5 rounded bg-black/60 border border-gray-800 text-gray-200">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. Provenance & Verified Sources */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[var(--primary-color)] flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" />
              <span>VERİ KAYNAKLARI VE GÜVENİLİRLİK SKORLARI</span>
            </h3>

            <div className="bg-black/30 border border-[var(--border-color)] rounded divide-y divide-white/5">
              {incident.sources?.map((src, idx) => (
                <div key={idx} className="p-2.5 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 text-[9px] rounded font-bold bg-cyan-950 text-cyan-400 border border-cyan-800">
                      {src.type}
                    </span>
                    <span className="text-gray-200 font-bold">{src.name}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-emerald-400">
                      Güven: %{Math.round(src.reliability * 100)}
                    </span>
                    {src.url && (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-gray-400 hover:text-white flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Correlated Events */}
          {incident.correlatedEvents?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[var(--primary-color)] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>İLİŞKİLİ SİNYALLER & KORELASYON</span>
              </h3>

              <div className="bg-black/30 border border-[var(--border-color)] p-3 rounded space-y-1.5 text-[11px]">
                {incident.correlatedEvents.map((event, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-gray-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary-color)]" />
                    <span>{event}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="h-10 px-4 bg-black/60 border-t border-[var(--border-color)] flex items-center justify-between text-[10px] text-[var(--text-muted)] shrink-0">
          <span>EVHAM SOC INTELLIGENCE // CONFIDENTIAL INCIDENT REPORT</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-[var(--primary-color)]/20 text-[var(--primary-color)] border border-[var(--primary-color)]/60 rounded hover:bg-[var(--primary-color)]/30"
          >
            KAPAT
          </button>
        </div>
      </div>
    </div>
  );
}
