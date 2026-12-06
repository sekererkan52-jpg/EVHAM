import React from 'react';
import { 
  ShieldAlert, 
  Flame, 
  Activity, 
  Globe, 
  Server, 
  Zap, 
  ChevronRight, 
  Radio, 
  Bug, 
  Newspaper,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { playKeyClick } from '../../utils/audio';

export default function MobileFeedTab({
  data,
  onSelectAttack,
  onSelectCve,
  onOpenDefconModal,
  onSimulateThreat
}) {
  const meta = data?.meta || {};
  const defcon = meta?.defconLevel || 3;
  const ddosList = data?.cyberThreats?.ddosAttacks || [];
  const cveList = data?.cyberThreats?.cves || [];
  const newsList = data?.news || [];
  const ispList = data?.ispStatuses || [];

  const topAttack = ddosList[0] || { peakBandwidth: '1.42 Tbps', targetCountry: 'Türkiye' };

  const defconColors = {
    1: { bg: 'from-rose-950/90 to-red-900/60 border-rose-500/60 text-rose-300', badge: 'bg-rose-500 text-white', label: 'DEFCON 1 // KRİTİK ALARM' },
    2: { bg: 'from-orange-950/90 to-amber-900/60 border-orange-500/60 text-orange-300', badge: 'bg-orange-500 text-white', label: 'DEFCON 2 // YÜKSEK TEHDİT' },
    3: { bg: 'from-amber-950/90 to-yellow-900/60 border-amber-500/60 text-amber-300', badge: 'bg-amber-500 text-black', label: 'DEFCON 3 // GÖZETİM MODU' },
    4: { bg: 'from-blue-950/90 to-cyan-900/60 border-blue-500/60 text-blue-300', badge: 'bg-blue-500 text-white', label: 'DEFCON 4 // NÖBET MODU' },
    5: { bg: 'from-emerald-950/90 to-teal-900/60 border-emerald-500/60 text-emerald-300', badge: 'bg-emerald-500 text-black', label: 'DEFCON 5 // SAKİN / NORMAL' }
  };

  const currentDefcon = defconColors[defcon] || defconColors[3];

  return (
    <div className="space-y-4 pb-20 font-sans">
      
      {/* 1. DEFCON Hero Alert Card */}
      <div className={`p-4 rounded-3xl bg-gradient-to-br border shadow-xl ${currentDefcon.bg} relative overflow-hidden`}>
        {/* Glow ambient circle */}
        <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${defcon <= 2 ? 'bg-rose-400 animate-ping' : 'bg-emerald-400'}`} />
            <span className={`text-[10px] font-mono font-black tracking-wider px-2 py-0.5 rounded-full ${currentDefcon.badge}`}>
              {currentDefcon.label}
            </span>
          </div>
          <button
            onClick={() => {
              playKeyClick();
              onOpenDefconModal && onOpenDefconModal();
            }}
            className="text-[11px] font-mono font-bold text-slate-300 underline hover:text-white"
          >
            DEFCON Değiştir
          </button>
        </div>

        <div className="mt-3 space-y-1">
          <h2 className="text-xl font-black text-white tracking-tight">
            Ulusal Siber Savunma Radarı
          </h2>
          <p className="text-xs text-slate-300 font-medium leading-relaxed">
            Türkiye omurgası üzerinde <strong className="text-white">{ddosList.length} aktif saldırı</strong> ve <strong className="text-white">{cveList.length} kritik sıfır-gün açığı</strong> taranıyor.
          </p>
        </div>

        {/* Quick KPI stats row */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 font-mono text-center">
          <div className="bg-black/30 p-2 rounded-2xl">
            <span className="text-[9px] text-slate-400 block">ZİRVE HACİM</span>
            <span className="text-sm font-bold text-rose-400">{topAttack.peakBandwidth}</span>
          </div>
          <div className="bg-black/30 p-2 rounded-2xl">
            <span className="text-[9px] text-slate-400 block">OMURGA SAĞLIĞI</span>
            <span className="text-sm font-bold text-emerald-400">
              {ispList.length > 0
                ? `%${Math.round((ispList.filter(i => i.status === 'OPERATIONAL').length / ispList.length) * 100)}`
                : 'Ölçüm yok'}
            </span>
          </div>
          <div className="bg-black/30 p-2 rounded-2xl">
            <span className="text-[9px] text-slate-400 block">KAYNAKLAR</span>
            <span className="text-sm font-bold text-cyan-400">
              {meta.healthySourcesCount ?? 0}/{meta.totalSourcesCount ?? (data?.sourcesHealth?.length || 0)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Quick Action Simulator Button */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            playKeyClick();
            if (window.confirm('⚠️ Test Saldırısı: 1.42 Tbps tepe hacimli saldırı simülasyonu başlatılsın mı?')) {
              onSimulateThreat && onSimulateThreat();
            }
          }}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-rose-950/80 to-red-900/60 border border-rose-600/50 text-rose-200 text-xs font-mono font-bold active:scale-95 transition-all shadow-md"
        >
          <Zap className="w-4 h-4 text-rose-400 animate-pulse" />
          <span>Saldırı Simülasyonu (Test)</span>
        </button>
      </div>

      {/* 3. Live Threat Stream (Touch Feed Cards) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
            <span>Canlı Taarruz Akışı</span>
          </h3>
          <span className="text-[10px] text-cyan-400 font-mono font-bold">
            {ddosList.length} Tehdit Aktif
          </span>
        </div>

        {ddosList.slice(0, 5).map((atk, index) => (
          <div
            key={atk.id || index}
            onClick={() => {
              playKeyClick();
              onSelectAttack && onSelectAttack(atk);
            }}
            className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 active:scale-[0.98] transition-all flex items-center justify-between gap-3 shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-rose-950/60 border border-rose-800/60 flex items-center justify-center text-lg shrink-0">
                {atk.originFlag || '🏴‍☠️'}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-bold text-white truncate">
                    {atk.originCountry} ➔ {atk.targetCountry}
                  </span>
                  {atk.isTurkishTarget && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-red-950 text-red-300 font-mono font-bold border border-red-800">
                      TR
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                  {atk.vector || 'SYN / UDP Flood'} • {atk.targetSector || 'Finans & Telekom'}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xs font-bold text-rose-400 font-mono block">
                {atk.peakBandwidth}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {atk.packetRate || '180 Mpps'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Critical Zero-Day CVE Highlights */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Bug className="w-4 h-4 text-amber-400" />
            <span>Kritik Sıfır-Gün (CVE) Radarı</span>
          </h3>
          <span className="text-[10px] text-amber-400 font-mono font-bold">
            NVD / NIST
          </span>
        </div>

        {cveList.slice(0, 3).map((cve, idx) => (
          <div
            key={cve.id || idx}
            onClick={() => {
              playKeyClick();
              onSelectCve && onSelectCve(cve);
            }}
            className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 active:scale-[0.98] transition-all space-y-1.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300 font-mono">{cve.id}</span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-800">
                CVSS {cve.score || cve.cvssScore || '9.8'}
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-200 line-clamp-1">
              {cve.turkishTitle || cve.title}
            </p>
            <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
              {cve.turkishDescription || cve.description}
            </p>
          </div>
        ))}
      </div>

      {/* 5. Cyber News & USOM Alerts */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Newspaper className="w-4 h-4 text-cyan-400" />
            <span>Siber Güvenlik Bülteni</span>
          </h3>
        </div>

        {newsList.slice(0, 3).map((newsItem, nIdx) => (
          <div
            key={newsItem.id || nIdx}
            className="p-3 rounded-2xl bg-slate-900/40 border border-slate-800/80 space-y-1"
          >
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span className="text-cyan-400 font-bold">{newsItem.source || 'USOM'}</span>
              <span>{newsItem.pubDate ? new Date(newsItem.pubDate).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'CANLI'}</span>
            </div>
            <p className="text-xs font-bold text-slate-200 line-clamp-2">
              {newsItem.turkishTitle || newsItem.title}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}
