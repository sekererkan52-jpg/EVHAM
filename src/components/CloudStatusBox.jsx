import React, { useState } from 'react';
import { Cloud, CheckCircle2, AlertTriangle, XCircle, Clock, ExternalLink, ArrowUpDown } from 'lucide-react';
import { playKeyClick } from '../utils/audio';
import OscilloscopeWaveform from './OscilloscopeWaveform';

export default function CloudStatusBox({ services = [], heightClass = 'h-[520px]' }) {
  const [sortBy, setSortBy] = useState('OUTAGE'); // OUTAGE, LATENCY, NAME

  const sortedServices = [...services].sort((a, b) => {
    if (sortBy === 'OUTAGE') {
      const getRank = (s) => (s === 'MAJOR_OUTAGE' || s === 'UNREACHABLE' ? 3 : s === 'DEGRADED' ? 2 : 1);
      const diff = getRank(b.status) - getRank(a.status);
      if (diff !== 0) return diff;
      return (b.latencyMs || 0) - (a.latencyMs || 0);
    }
    if (sortBy === 'LATENCY') {
      return (b.latencyMs || 0) - (a.latencyMs || 0);
    }
    if (sortBy === 'NAME') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPERATIONAL':
        return {
          bg: 'bg-emerald-950/50 border-emerald-800 text-emerald-400',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />,
          label: 'OPERASYONEL'
        };
      case 'DEGRADED':
        return {
          bg: 'bg-yellow-950/50 border-yellow-800 text-yellow-400',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />,
          label: 'PERFORMANS DÜŞÜŞÜ'
        };
      case 'MAJOR_OUTAGE':
      case 'UNREACHABLE':
        return {
          bg: 'bg-red-950/60 border-red-700 text-red-400 animate-pulse',
          icon: <XCircle className="w-3.5 h-3.5 text-red-400" />,
          label: 'KESİNTİ / KRİTİK'
        };
      default:
        return {
          bg: 'bg-gray-900 border-gray-700 text-gray-400',
          icon: <Clock className="w-3.5 h-3.5 text-gray-400" />,
          label: 'BİLİNMİYOR'
        };
    }
  };

  const operationalCount = services.filter(s => s.status === 'OPERATIONAL').length;

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden ${heightClass}`}>
      {/* Box Header - Standardized Height */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <Cloud className="w-4 h-4 text-cyan-400 shrink-0" />
          <h2 className="text-xs sm:text-sm font-bold font-mono tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>GLOBAL CLOUD & SERVİS</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-cyan-950/70 border border-cyan-800 text-cyan-400 rounded shrink-0">
              STATUS
            </span>
          </h2>
        </div>

        <div className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
          <span className="text-emerald-400 font-bold">{operationalCount}</span> / {services.length} AKTİF
        </div>
      </div>

      {/* Sub Header Bar - Standardized 32px Height */}
      <div className="h-8 px-3 py-0 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)] shrink-0">
        <span className="text-[10px] truncate text-[var(--text-muted)]">BULUT ALTYAPILARI & SAAS</span>

        {/* Dynamic Sorting Pills */}
        <div className="flex items-center gap-1 text-[10px] shrink-0">
          <span className="text-[var(--text-muted)] flex items-center gap-0.5 mr-0.5 text-[10px]">
            <ArrowUpDown className="w-3 h-3" /> Sırala:
          </span>
          {[
            { id: 'OUTAGE', label: '🚨 Kesinti' },
            { id: 'LATENCY', label: '📈 Gecikme' },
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

      {/* Services Grid List */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
        {sortedServices.map(svc => {
          const badge = getStatusBadge(svc.status);
          const statusUrls = {
            svc_cloudflare: 'https://www.cloudflarestatus.com',
            svc_github: 'https://www.githubstatus.com',
            svc_openai: 'https://status.openai.com',
            svc_discord: 'https://discordstatus.com',
            svc_aws: 'https://health.aws.amazon.com/health/status',
            svc_gcp: 'https://status.cloud.google.com',
            svc_azure: 'https://azure.status.microsoft',
            svc_steam: 'https://steamstat.us'
          };
          const targetUrl = statusUrls[svc.id] || 'https://www.cloudflarestatus.com';

          return (
            <a
              key={svc.id}
              href={targetUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playKeyClick()}
              className="p-2.5 rounded border border-[var(--border-color)] bg-black/40 hover:border-[var(--primary-color)]/70 hover:bg-black/60 hover:shadow-[0_0_12px_rgba(0,255,102,0.1)] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 block cursor-pointer group"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-xs font-mono text-[var(--text-main)] group-hover:text-[var(--primary-color)] transition-colors flex items-center gap-1.5 truncate">
                    <span>{svc.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 text-[var(--primary-color)] transition-opacity shrink-0" />
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded border border-[var(--border-color)] text-[var(--text-muted)] shrink-0">
                    {svc.category}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5 font-mono truncate">
                  {svc.description}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-[var(--border-color)]/40">
                {/* Real-time Oscilloscope Waveform */}
                <div className="hidden lg:block">
                  <OscilloscopeWaveform currentVal={svc.latencyMs} status={svc.status} width={65} height={16} />
                </div>

                {/* Latency badge */}
                <div className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 border border-[var(--border-color)] text-[var(--text-muted)] flex items-center gap-1 min-w-[70px] justify-center">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${svc.latencyMs == null ? 'bg-gray-500' : svc.latencyMs < 200 ? 'bg-emerald-400' : svc.latencyMs < 500 ? 'bg-yellow-400' : 'bg-red-400'}`} />
                  <span>{svc.latencyMs != null ? `${svc.latencyMs} ms` : 'Ölçüm yok'}</span>
                </div>

                {/* Status Badge */}
                <div className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold flex items-center gap-1.5 min-w-[110px] justify-center ${badge.bg}`}>
                  {badge.icon}
                  <span>{badge.label}</span>
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--border-color)] bg-black/40 px-3 py-1.5 text-[10px] text-[var(--text-muted)] font-mono flex items-center justify-between">
        <span>KAPSAM: AWS, GCP, AZURE, CLOUDFLARE, OPENAI, GITHUB</span>
        <span className="text-emerald-400">SAĞLIKLI PING KONTROLÜ</span>
      </div>
    </div>
  );
}
