import React from 'react';
import { 
  X, 
  ShieldAlert, 
  Flame, 
  Globe, 
  Server, 
  Zap, 
  CheckCircle2, 
  AlertTriangle,
  ExternalLink,
  Lock,
  Share2,
  Copy
} from 'lucide-react';
import { playKeyClick } from '../../utils/audio';

export default function MobileDetailSheet({
  isOpen,
  onClose,
  title,
  subtitle,
  badge,
  badgeType = 'danger',
  item = null,
  type = 'attack', // 'attack', 'incident', 'cve', 'node'
  onBlockAction
}) {
  if (!isOpen || !item) return null;

  const badgeStyles = {
    danger: 'bg-rose-500/20 text-rose-300 border-rose-500/50',
    warning: 'bg-amber-500/20 text-amber-300 border-amber-500/50',
    success: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50',
    cyan: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50'
  };

  const handleCopy = () => {
    playKeyClick();
    if (navigator.clipboard) {
      const text = item.id || item.title || item.name || '';
      navigator.clipboard.writeText(text);
      alert(`Kopyalandı: ${text}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-md transition-all animate-fadeIn font-sans">
      {/* Backdrop touch to close */}
      <div className="flex-1 w-full" onClick={onClose} />

      {/* Slide-Up Sheet Container */}
      <div className="w-full max-h-[85vh] bg-[#0b1120] border-t border-cyan-500/30 rounded-t-[32px] p-5 pb-8 overflow-y-auto shadow-[0_-10px_40px_rgba(0,0,0,0.9)] text-slate-100 flex flex-col gap-4 animate-slideUp">
        
        {/* Drag Pill Handle */}
        <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto self-center mb-1 opacity-70" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${badgeStyles[badgeType] || badgeStyles.danger}`}>
                {badge || 'ALARM'}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {item.id || item.timestamp || 'ID-TELEMETRY'}
              </span>
            </div>
            <h3 className="text-base font-bold text-white tracking-tight">
              {title || item.title || item.targetCountry || item.name}
            </h3>
            {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
          </div>

          <button
            onClick={() => {
              playKeyClick();
              onClose();
            }}
            className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Sheet Body based on Type */}
        {type === 'attack' && (
          <div className="space-y-3.5 text-xs font-mono">
            {/* Origin & Target Route */}
            <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Saldırı Kaynağı</span>
                <div className="flex items-center gap-1.5 text-slate-200 font-semibold">
                  <span className="text-base">{item.originFlag || '🏴‍☠️'}</span>
                  <span className="truncate">{item.originCountry || 'Bilinmiyor'}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Hedef Omurga</span>
                <div className="flex items-center gap-1.5 text-rose-300 font-semibold">
                  <span className="text-base">{item.targetFlag || '🇹🇷'}</span>
                  <span className="truncate">{item.targetCountry || 'Türkiye'}</span>
                </div>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[9px] text-slate-400 block">TEPE HACİM</span>
                <span className="text-sm font-bold text-rose-400">{item.peakBandwidth || '850 Gbps'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[9px] text-slate-400 block">PAKET HIZI</span>
                <span className="text-sm font-bold text-cyan-400">{item.packetRate || '210 Mpps'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[9px] text-slate-400 block">HEDEF PORT</span>
                <span className="text-sm font-bold text-amber-400">{item.port || 'TCP 443'}</span>
              </div>
            </div>

            {/* Vector & Sector */}
            <div className="p-3 rounded-xl bg-black/40 border border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">TAARRUZ VEKTÖRÜ:</span>
                <span className="text-cyan-300 font-bold">{item.vector || 'SYN / ACK Flood'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">ETKİLENEN SEKTÖR:</span>
                <span className="text-slate-300 truncate">{item.targetSector || 'Kritik Finans ve Telekom'}</span>
              </div>
            </div>
          </div>
        )}

        {type === 'cve' && (
          <div className="space-y-3 text-xs font-mono">
            <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-500">CVSS SKORU:</span>
                <span className="text-rose-400 font-bold px-2 py-0.5 rounded bg-rose-950/60 border border-rose-800">
                  {item.score || item.cvssScore || '9.8'} / 10.0 (KRİTİK)
                </span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed font-sans pt-1">
                {item.turkishDescription || item.description || 'Kimlik doğrulaması gerektirmeyen uzaktan kod çalıştırma zaafiyeti.'}
              </p>
            </div>
          </div>
        )}

        {type === 'node' && (
          <div className="space-y-3 text-xs font-mono">
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">BÖLGE</span>
                <span className="text-sm font-bold text-white">{item.region || 'Marmara'}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">ORTALAMA GECİKME</span>
                <span className="text-sm font-bold text-emerald-400">{item.latency || '3.2 ms'}</span>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-black/40 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">DÜĞÜM KAPASİTESİ:</span>
                <span className="text-cyan-300 font-bold">{item.capacity || '10 Tbps Fiber Core'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">BGP DURUMU:</span>
                <span className="text-emerald-400 font-bold">STABİL / ANOMALİ YOK</span>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-1.5 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white font-mono text-xs font-bold active:scale-95 transition-all"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>KOPYALA</span>
          </button>

          <button
            onClick={() => {
              playKeyClick();
              alert(`🚨 Aksiyon tetiklendi: ${item.id || item.name} için Anycast filtreleme kuralı devreye alındı.`);
              onClose();
            }}
            className="flex items-center justify-center gap-1.5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-mono text-xs font-bold active:scale-95 transition-all shadow-lg shadow-cyan-600/20"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>KORUMA DEVREYE AL</span>
          </button>
        </div>

      </div>
    </div>
  );
}
