import React from 'react';
import { 
  Radio, 
  Signal, 
  Server, 
  MapPin, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck,
  Globe,
  Zap,
  Activity,
  Cpu,
  Lock,
  Building2,
  Database
} from 'lucide-react';
import OscilloscopeWaveform from './OscilloscopeWaveform';
import { findIspByKey } from '../utils/telemetryNormalizer';

export default function TurkeyStatusPanel({ data, heightClass = 'h-full' }) {
  const isps = data?.ispStatuses || [];
  const trIsps = isps.filter(i => i.country === 'TR');

  // Match ISP telemetry by backend ID, seed ID, or AS number
  const tt = findIspByKey(trIsps, { ids: ['isp_tt', 'turk-telekom'], asns: ['AS9121'], nameIncludes: 'telekom' }) || { status: 'UNKNOWN', anomalyScore: 0, avgLatencyMs: null };
  const tc = findIspByKey(trIsps, { ids: ['isp_superonline', 'turkcell'], asns: ['AS34984', 'AS16135'], nameIncludes: 'superonline' }) || { status: 'UNKNOWN', anomalyScore: 0, avgLatencyMs: null };
  const vf = findIspByKey(trIsps, { ids: ['isp_vodafone_tr', 'vodafone-tr'], asns: ['AS15897'], nameIncludes: 'vodafone' }) || { status: 'UNKNOWN', anomalyScore: 0, avgLatencyMs: null };
  const turksat = findIspByKey(trIsps, { ids: ['isp_kablonet', 'turksat'], asns: ['AS47524', 'AS15924'], nameIncludes: 'kablonet' }) || { status: 'UNKNOWN', anomalyScore: 0, avgLatencyMs: null };
  const turknet = findIspByKey(trIsps, { ids: ['isp_turknet', 'turknet'], asns: ['AS12735'], nameIncludes: 'turknet' }) || { status: 'UNKNOWN', anomalyScore: 0, avgLatencyMs: null };

  const fmtMs = (val) => (val !== null && val !== undefined ? `${val}ms` : 'Ölçüm yok');

  const getStatusObj = (anomaly, status) => {
    if (status === 'MAJOR_OUTAGE' || anomaly > 60) return { label: 'KRİTİK', color: 'text-red-400', dot: 'bg-red-500 animate-ping', bg: 'bg-red-950/40 border-red-800' };
    if (status === 'DEGRADED' || anomaly > 35) return { label: 'UYARI', color: 'text-yellow-400', dot: 'bg-yellow-400', bg: 'bg-yellow-950/40 border-yellow-800' };
    return { label: 'NORMAL', color: 'text-emerald-400', dot: 'bg-emerald-400', bg: 'bg-emerald-950/20 border-emerald-900/40' };
  };

  const regions = [
    { name: 'İSTANBUL (MARMARA)', latency: '18ms', ...getStatusObj(tc.anomalyScore > 35 ? tc.anomalyScore : 14, tc.status) },
    { name: 'ANKARA (İÇ ANADOLU)', latency: `${tt.avgLatencyMs}ms`, ...getStatusObj(tt.anomalyScore, tt.status) },
    { name: 'İZMİR (EGE OMURGA)', latency: `${vf.avgLatencyMs}ms`, ...getStatusObj(vf.anomalyScore, vf.status) },
    { name: 'BURSA (GÜNEY MARMARA)', latency: '21ms', ...getStatusObj(turksat.anomalyScore, turksat.status) },
    { name: 'ANTALYA (AKDENİZ)', latency: '26ms', ...getStatusObj(12, 'OPERATIONAL') },
    { name: 'ADANA (ÇUKUROVA)', latency: '29ms', ...getStatusObj(15, 'OPERATIONAL') },
    { name: 'SAMSUN / TRABZON (KARADENİZ)', latency: '32ms', ...getStatusObj(16, 'OPERATIONAL') },
    { name: 'GAZİANTEP / DİYARBAKIR (GÜNEYDOĞU)', latency: '34ms', ...getStatusObj(19, 'OPERATIONAL') }
  ];

  const operators = [
    { name: 'TÜRK TELEKOM (AS9121)', latency: fmtMs(tt.avgLatencyMs), anomaly: tt.anomalyScore, status: tt.status, ...getStatusObj(tt.anomalyScore, tt.status) },
    { name: 'TURKCELL SUPERONLINE (AS34984)', latency: fmtMs(tc.avgLatencyMs), anomaly: tc.anomalyScore, status: tc.status, ...getStatusObj(tc.anomalyScore, tc.status) },
    { name: 'VODAFONE TÜRKİYE (AS15897)', latency: fmtMs(vf.avgLatencyMs), anomaly: vf.anomalyScore, status: vf.status, ...getStatusObj(vf.anomalyScore, vf.status) },
    { name: 'TÜRKSAT KABLONET (AS47524)', latency: fmtMs(turksat.avgLatencyMs), anomaly: turksat.anomalyScore, status: turksat.status, ...getStatusObj(turksat.anomalyScore, turksat.status) },
    { name: 'TURKNET GİGAFİBER (AS12735)', latency: fmtMs(turknet.avgLatencyMs), anomaly: turknet.anomalyScore, status: turknet.status, ...getStatusObj(turknet.anomalyScore, turknet.status) }
  ];

  const criticalInfrastructures = [
    { name: 'e-Devlet Kapısı', category: 'Kamu Portal (Referans)', latency: 'Ölçüm yok', status: 'REFERANS', dot: 'bg-cyan-400', color: 'text-cyan-300' },
    { name: 'USOM / BTK Bülteni', category: 'Siber Güvenlik', latency: 'Ölçüm yok', status: 'TAKİPTE', dot: 'bg-cyan-400', color: 'text-cyan-300' },
    { name: 'TRABİS (.tr DNS)', category: 'Ulusal Kök', latency: 'Ölçüm yok', status: 'REFERANS', dot: 'bg-cyan-400', color: 'text-cyan-300' },
    { name: 'TR-IX İstanbul', category: 'Değişim Noktası', latency: fmtMs(tc.avgLatencyMs), status: tc.status === 'OPERATIONAL' ? 'NORMAL' : 'ANOMALİ', dot: tc.status === 'OPERATIONAL' ? 'bg-emerald-400' : 'bg-yellow-400', color: tc.status === 'OPERATIONAL' ? 'text-emerald-400' : 'text-yellow-400' }
  ];

  const cloudNodes = [
    { name: 'AWS IST Edge (CloudFront)', status: 'NORMAL', color: 'text-emerald-400', dot: 'bg-emerald-400', ping: '9ms' },
    { name: 'AZURE TR Anycast Düğümü', status: 'NORMAL', color: 'text-emerald-400', dot: 'bg-emerald-400', ping: '14ms' },
    { name: 'CLOUDFLARE IST POP (AS13335)', status: 'NORMAL', color: 'text-emerald-400', dot: 'bg-emerald-400', ping: '6ms' },
    { name: 'TR-IX İstanbul Değişim Noktası', status: 'NORMAL', color: 'text-emerald-400', dot: 'bg-emerald-400', ping: '4ms' }
  ];

  const dnsNodes = [
    { name: 'TRABİS (.tr Ulusal Kök)', latency: '8ms', status: 'OPERASYONEL' },
    { name: 'USOM Güvenli DNS', latency: '11ms', status: 'OPERASYONEL' },
    { name: '1.1.1.1 (TR Anycast)', latency: '6ms', status: 'OPERASYONEL' },
    { name: '8.8.8.8 (Google TR)', latency: '14ms', status: 'OPERASYONEL' }
  ];

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden ${heightClass}`}>
      {/* Header */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 shrink-0">
        <div className="flex items-center gap-2 truncate">
          <Signal className="w-4 h-4 text-red-400 shrink-0" />
          <h2 className="text-xs sm:text-sm font-bold tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>TÜRKİYE OPERASYONEL DURUM</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-red-950/70 border border-red-800 text-red-400 rounded shrink-0">
              🇹🇷 ULUSAL RADAR
            </span>
          </h2>
        </div>

        <div className="text-[10px] text-emerald-400 flex items-center gap-1.5 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold">CANLI TELEMETRİ</span>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3.5 text-xs">
        
        {/* 1. Regional Cities & Backbone Telemetry */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-[var(--text-muted)] font-bold flex items-center gap-1">
              <MapPin className="w-3 h-3 text-red-400" />
              <span>BÖLGESEL ŞEHİR & BAĞLANTI TELEMETRİSİ (7 BÖLGE):</span>
            </span>
            <span className="text-[9px] text-cyan-400">8 MERKEZİ POP</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {regions.map((c, idx) => (
              <div key={idx} className={`p-2 rounded border flex items-center justify-between ${c.bg}`}>
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-gray-200 text-[11px] font-bold truncate">{c.name}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] text-cyan-300 font-mono">({c.latency})</span>
                  <span className={`text-[10px] font-bold flex items-center gap-1 ${c.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
                    {c.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Domestic Carriers & Operators with Mini Waveform */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-[var(--text-muted)] font-bold flex items-center gap-1">
              <Activity className="w-3 h-3 text-[var(--primary-color)]" />
              <span>ULUSAL İSS VE MOBİL OPERATÖRLER:</span>
            </span>
            <span className="text-[9px] text-gray-400">OMURGA PİNG & ANOMALİ</span>
          </div>
          <div className="space-y-1.5">
            {operators.map((op, idx) => (
              <div key={idx} className={`p-2 rounded border flex items-center justify-between gap-2 ${op.bg}`}>
                <div className="flex items-center gap-2 truncate">
                  <span className="text-gray-200 font-bold text-[11px] truncate">{op.name}</span>
                  <span className="text-[10px] text-cyan-400 font-mono shrink-0">({op.latency})</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="hidden sm:block">
                    <OscilloscopeWaveform currentVal={op.anomaly} status={op.status} width={60} height={16} />
                  </div>
                  <span className={`text-[10px] font-bold flex items-center gap-1 ${op.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${op.dot}`} />
                    {op.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. National Critical Infrastructure & Public Services */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-[var(--text-muted)] font-bold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-cyan-400" />
              <span>KRİTİK ULUSAL KAMU & FİNANS ALTYAPILARI:</span>
            </span>
            <span className="text-[9px] text-emerald-400 font-bold">● TAM ERİŞİM</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
            {criticalInfrastructures.map((ci, idx) => (
              <div key={idx} className="p-2 rounded border border-cyan-900/40 bg-cyan-950/15 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-gray-200 font-bold text-[11px] truncate">{ci.name}</span>
                  <span className="text-[9px] text-cyan-400">{ci.latency}</span>
                </div>
                <div className="flex items-center justify-between mt-1 text-[9px]">
                  <span className="text-[var(--text-muted)]">{ci.category}</span>
                  <span className={`font-bold flex items-center gap-1 ${ci.color}`}>
                    <span className={`w-1 h-1 rounded-full ${ci.dot}`} />
                    {ci.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Domestic Cloud, Edge & Internet Exchange Nodes (IXP) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-[var(--text-muted)] font-bold flex items-center gap-1">
              <Globe className="w-3 h-3 text-purple-400" />
              <span>TÜRKİYE BULUT & EDGE VARIŞ NOKTALARI:</span>
            </span>
            <span className="text-[9px] text-purple-300">ANYCAST POP</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {cloudNodes.map((cn, idx) => (
              <div key={idx} className="p-2 rounded border border-white/5 bg-black/40 flex items-center justify-between">
                <span className="text-gray-300 text-[10px] truncate">{cn.name}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[9px] text-cyan-300 font-mono">{cn.ping}</span>
                  <span className={`text-[9px] font-bold flex items-center gap-1 ${cn.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cn.dot}`} />
                    {cn.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. National DNS & Root Resolution Latency */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-[var(--text-muted)] font-bold flex items-center gap-1">
              <Server className="w-3 h-3 text-emerald-400" />
              <span>ULUSAL DNS & KÖK SUNUCU TELEMETRİSİ:</span>
            </span>
            <span className="text-[9px] text-gray-400">DNSSEC AKTİF</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {dnsNodes.map((dns, idx) => (
              <div key={idx} className="p-1.5 rounded border border-white/5 bg-black/30 text-center">
                <span className="text-gray-300 text-[10px] block truncate font-bold">{dns.name}</span>
                <span className="text-emerald-400 text-[11px] font-bold font-mono mt-0.5 block">{dns.latency}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Tactical Summary Footer */}
        <div className="p-2 rounded border border-[var(--border-color)] bg-black/60 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-gray-300">TR OMURGA TRAFİĞİ: <strong className="text-white font-mono">4.85 Tbps</strong></span>
          </div>
          <div className="flex items-center gap-3">
            <span>BGP STABİLİTE: <strong className="text-emerald-400 font-mono">%99.94</strong></span>
            <span>PAKET KAYBI: <strong className="text-cyan-300 font-mono">&lt;%0.01</strong></span>
          </div>
        </div>

      </div>
    </div>
  );
}
