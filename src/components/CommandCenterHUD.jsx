import React from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Activity, 
  Clock, 
  CheckCircle, 
  Server, 
  ChevronRight,
  ExternalLink,
  Zap,
  Globe,
  Radio
} from 'lucide-react';

export default function CommandCenterHUD({
  incidents = [],
  activeCount = 0,
  criticalCount = 0,
  last1hCount = 0,
  resolvedCount = 0,
  affectedServicesCount = 0,
  threatLevel = 'ELEVATED',
  onSelectIncident,
  onFilterCritical
}) {
  const criticalIncidents = incidents.filter(i => i.severity === 'KRİTİK' || i.severity === 'CRITICAL' || i.status === 'AKTİF' || i.status === 'ACTIVE').slice(0, 4);

  const getThreatTurkish = () => {
    switch (threatLevel) {
      case 'CRITICAL': return 'KRİTİK';
      case 'HIGH': return 'YÜKSEK';
      case 'ELEVATED': return 'YÜKSELTİLMİŞ';
      case 'GUARDED': return 'NÖBETTE';
      default: return 'NORMAL';
    }
  };

  return (
    <div className="flex flex-col gap-3.5 w-full font-mono">
      {/* 1. Global Status Metrics Bar (Clean SOC Layout) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 w-full">
        {/* Active Incidents */}
        <div 
          onClick={onFilterCritical}
          className="bg-black/60 border border-[var(--border-color)] hover:border-[var(--primary-color)] p-3 rounded flex flex-col justify-between cursor-pointer transition-all hover:bg-black/80 group"
        >
          <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
            <span>AKTİF OLAYLAR</span>
            <Activity className="w-3.5 h-3.5 text-[var(--primary-color)] group-hover:animate-pulse" />
          </div>
          <div className="text-2xl font-bold text-[var(--primary-color)] mt-1">
            {activeCount}
          </div>
          <div className="text-[9px] text-[var(--text-muted)] mt-1">
            Canlı Olay Radarı
          </div>
        </div>

        {/* Critical */}
        <div 
          onClick={onFilterCritical}
          className={`bg-black/60 border p-3 rounded flex flex-col justify-between cursor-pointer transition-all hover:bg-black/80 group ${
            criticalCount > 0 
              ? 'border-red-600/80 bg-red-950/20' 
              : 'border-[var(--border-color)]'
          }`}
        >
          <div className="text-[10px] text-red-400 flex items-center justify-between font-bold">
            <span>KRİTİK TEHDİT</span>
            <ShieldAlert className="w-3.5 h-3.5 text-red-500 animate-pulse" />
          </div>
          <div className="text-2xl font-bold text-red-400 mt-1">
            {criticalCount}
          </div>
          <div className="text-[9px] text-red-400/70 mt-1">
            Yüksek Öncelikli
          </div>
        </div>

        {/* Last 1 Hour */}
        <div className="bg-black/60 border border-[var(--border-color)] p-3 rounded flex flex-col justify-between">
          <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
            <span>SON 1 SAAT</span>
            <Clock className="w-3.5 h-3.5 text-yellow-400" />
          </div>
          <div className="text-2xl font-bold text-yellow-300 mt-1">
            {last1hCount}
          </div>
          <div className="text-[9px] text-[var(--text-muted)] mt-1">
            Yeni Tespitler
          </div>
        </div>

        {/* Resolved / Mitigated */}
        <div className="bg-black/60 border border-[var(--border-color)] p-3 rounded flex flex-col justify-between">
          <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
            <span>ÇÖZÜLEN / SÖNEN</span>
            <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-1">
            {resolvedCount}
          </div>
          <div className="text-[9px] text-[var(--text-muted)] mt-1">
            Sönümlendirilen
          </div>
        </div>

        {/* Affected Services */}
        <div className="bg-black/60 border border-[var(--border-color)] p-3 rounded flex flex-col justify-between">
          <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
            <span>ETKİLENEN SERVİSLER</span>
            <Server className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 mt-1">
            {affectedServicesCount}
          </div>
          <div className="text-[9px] text-[var(--text-muted)] mt-1">
            Etkilenen Altyapı
          </div>
        </div>

        {/* System & Threat Level */}
        <div className="bg-black/60 border border-[var(--border-color)] p-3 rounded flex flex-col justify-between">
          <div className="text-[10px] text-[var(--text-muted)] flex items-center justify-between">
            <span>GENEL TEHDİT</span>
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          </div>
          <div className="text-sm font-bold text-white mt-1 flex items-center gap-1.5">
            <span className="text-red-400">{getThreatTurkish()}</span>
          </div>
          <div className="text-[9px] text-emerald-400 mt-1">
            ● SOC OPERASYONEL
          </div>
        </div>
      </div>

      {/* 2. Critical Incidents Section (Prominent SOC Focus Area) */}
      <div className="bg-black/40 border border-[var(--border-color)] rounded p-3">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2 mb-2.5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />
            <h3 className="text-xs sm:text-sm font-bold tracking-wider text-[var(--primary-color)]">
              KRİTİK OLAYLAR & TEHDİT DİREKTİFLERİ
            </h3>
            <span className="text-[9px] px-1.5 py-0.2 bg-red-950 border border-red-800 text-red-400 rounded">
              {criticalIncidents.length} AKTİF
            </span>
          </div>

          <span className="text-[10px] text-[var(--text-muted)] hidden sm:inline">
            Tıklayarak tam olay istihbarat raporunu inceleyin
          </span>
        </div>

        {/* Incident Grid Cards */}
        {criticalIncidents.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--text-muted)] font-mono">
            ● KRİTİK OLAY YOK // Tüm kritik altyapı servisleri olağan parametrelerde çalışıyor.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {criticalIncidents.map(inc => {
              const isCrit = inc.severity === 'KRİTİK' || inc.severity === 'CRITICAL';
              return (
                <div
                  key={inc.id}
                  onClick={() => onSelectIncident(inc)}
                  className="bg-black/60 border border-[var(--border-color)] hover:border-red-500/80 p-2.5 rounded flex flex-col justify-between cursor-pointer transition-all hover:bg-black/90 group relative overflow-hidden"
                >
                  {/* Top ID and Badges */}
                  <div>
                    <div className="flex items-center justify-between text-[10px] mb-1.5">
                      <span className="text-[var(--primary-color)] font-bold font-mono">
                        {inc.id}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/60 border border-gray-700 text-gray-300">
                          {inc.regionFlag} {inc.region}
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                          isCrit 
                            ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' 
                            : 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                        }`}>
                          {inc.status}
                        </span>
                      </div>
                    </div>

                    {/* Title */}
                    <h4 className="text-xs font-bold text-gray-200 group-hover:text-[var(--primary-color)] line-clamp-2 transition-colors mb-2">
                      {inc.title}
                    </h4>
                  </div>

                  {/* Incident Metadata Strip */}
                  <div className="border-t border-white/5 pt-2 mt-auto text-[10px] font-mono text-[var(--text-muted)] space-y-1">
                    <div className="flex items-center justify-between">
                      <span>TÜR:</span>
                      <span className="text-gray-300 font-bold">{inc.typeLabel || inc.type}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>GÜVEN SKORU:</span>
                      <span className="text-emerald-400 font-bold">
                        %{inc.confidenceScore} ({inc.confidenceLevel})
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>KAYNAKLAR:</span>
                      <span className="text-cyan-400">{inc.sourcesCount} Doğrulama</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
