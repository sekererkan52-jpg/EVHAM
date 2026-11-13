import React, { useState } from 'react';
import { 
  Server, 
  Wifi, 
  Cloud, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Wrench, 
  Zap,
  Activity
} from 'lucide-react';
import { playKeyClick } from '../../utils/audio';

export default function MobileInfraTab({
  data,
  onHealSource,
  healingSourceId
}) {
  const [subTab, setSubTab] = useState('ISPS'); // 'ISPS', 'CLOUD', 'SELF_HEALING'
  
  const ispList = data?.ispStatuses || [];
  const cloudList = data?.globalServices || [];
  const sourcesHealth = data?.sourcesHealth || [];

  return (
    <div className="space-y-4 pb-20 font-sans">
      
      {/* 1. Sub-tab switcher */}
      <div className="flex items-center p-1 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-mono">
        <button
          onClick={() => {
            playKeyClick();
            setSubTab('ISPS');
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 ${
            subTab === 'ISPS'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Wifi className="w-3.5 h-3.5" />
          <span>İSS Durumu</span>
        </button>
        <button
          onClick={() => {
            playKeyClick();
            setSubTab('CLOUD');
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 ${
            subTab === 'CLOUD'
              ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Cloud className="w-3.5 h-3.5" />
          <span>Bulut Ağı</span>
        </button>
        <button
          onClick={() => {
            playKeyClick();
            setSubTab('SELF_HEALING');
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 ${
            subTab === 'SELF_HEALING'
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" />
          <span>Onarım</span>
        </button>
      </div>

      {/* 2. SUBTAB: ISPS */}
      {subTab === 'ISPS' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1 text-xs font-mono text-slate-400">
            <span>Türkiye ve Küresel İSS Omurgaları</span>
            <span className="text-emerald-400 font-bold">{ispList.length} Sağlayıcı</span>
          </div>

          {ispList.map((isp, idx) => (
            <div
              key={isp.id || idx}
              className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-center text-sm font-bold text-cyan-300 font-mono">
                    {isp.country === 'TR' ? '🇹🇷' : '🌐'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white font-mono">{isp.name}</h4>
                    <span className="text-[10px] text-slate-500 font-mono">ASN: {isp.asn || 'AS9121'}</span>
                  </div>
                </div>

                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                  isp.status === 'OPERATIONAL'
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                    : 'bg-rose-950/80 text-rose-300 border-rose-800 animate-pulse'
                }`}>
                  {isp.status === 'OPERATIONAL' ? 'STABİL' : 'KESİNTİ'}
                </span>
              </div>

              {/* Metrics bar */}
              <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono pt-1">
                <div className="p-2 rounded-xl bg-black/40 border border-slate-800/80">
                  <span className="text-[9px] text-slate-500 block">GECİKME (PING)</span>
                  <span className="text-xs font-bold text-cyan-300">{isp.avgLatencyMs || 12} ms</span>
                </div>
                <div className="p-2 rounded-xl bg-black/40 border border-slate-800/80">
                  <span className="text-[9px] text-slate-500 block">ANOMALİ SKORU</span>
                  <span className={`text-xs font-bold ${
                    (isp.anomalyScore || 0) > 30 ? 'text-rose-400' : 'text-emerald-400'
                  }`}>
                    %{isp.anomalyScore || 4}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. SUBTAB: CLOUD */}
      {subTab === 'CLOUD' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1 text-xs font-mono text-slate-400">
            <span>Küresel CDN ve Bulut Altyapısı</span>
            <span className="text-cyan-400 font-bold">{cloudList.length} Servis</span>
          </div>

          {cloudList.map((srv, idx) => (
            <div
              key={srv.id || idx}
              className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <Cloud className="w-5 h-5 text-blue-400" />
                <div>
                  <h4 className="text-xs font-bold text-white font-mono">{srv.name}</h4>
                  <span className="text-[10px] text-slate-500 font-mono">Gecikme: {srv.latencyMs || 24} ms</span>
                </div>
              </div>

              <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                srv.status === 'OPERATIONAL'
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                  : 'bg-amber-950/80 text-amber-300 border-amber-800'
              }`}>
                {srv.status === 'OPERATIONAL' ? 'OPERASYONEL' : 'YAVAŞLAMA'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* 4. SUBTAB: SELF HEALING */}
      {subTab === 'SELF_HEALING' && (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-950/60 to-indigo-950/40 border border-purple-500/40 space-y-1">
            <h4 className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-purple-400" />
              <span>Otonom Veri Onarım Motoru</span>
            </h4>
            <p className="text-[11px] text-purple-200 leading-relaxed font-sans">
              Zaman aşımına uğrayan veya hata veren CTI istihbarat kaynaklarını tek tıkla onarabilir ve telemetri akışını yeniden başlatabilirsiniz.
            </p>
          </div>

          <div className="space-y-2">
            {sourcesHealth.map((src, idx) => (
              <div
                key={src.id || idx}
                className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div>
                  <h5 className="text-xs font-bold text-white font-mono">{src.name}</h5>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Durum: <strong className={src.status === 'HEALTHY' ? 'text-emerald-400' : 'text-amber-400'}>{src.status}</strong>
                  </span>
                </div>

                <button
                  onClick={() => {
                    playKeyClick();
                    onHealSource && onHealSource(src.id);
                  }}
                  disabled={healingSourceId === src.id}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                    healingSourceId === src.id
                      ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                      : 'bg-purple-950 border border-purple-600 text-purple-200 hover:bg-purple-900 active:scale-95'
                  }`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${healingSourceId === src.id ? 'animate-spin text-purple-400' : ''}`} />
                  <span>{healingSourceId === src.id ? 'Onarılıyor...' : 'Onar'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
