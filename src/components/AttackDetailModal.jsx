import React from 'react';
import { X, ShieldAlert, Crosshair, Server, Activity, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { playKeyClick } from '../utils/audio';

export default function AttackDetailModal({ attack, onClose }) {
  if (!attack) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="retro-box rounded max-w-2xl w-full border-2 border-red-500/80 shadow-[0_0_35px_rgba(255,0,85,0.6)] font-mono overflow-hidden animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="retro-box-header bg-red-950/40 flex items-center justify-between p-3 border-b border-red-800">
          <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
            <Crosshair className="w-5 h-5 text-red-500 animate-spin" />
            <span>SİBER TAARRUZ VE DDOS DERİN ANALİZİ // {attack.id}</span>
          </div>
          <button
            onClick={() => {
              playKeyClick();
              onClose();
            }}
            className="text-[var(--text-muted)] hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 space-y-4 text-xs">
          
          {/* Route HUD Box */}
          <div className="bg-black/60 p-3 rounded border border-[var(--border-color)] flex items-center justify-around text-center">
            <div>
              <div className="text-2xl mb-1">{attack.originFlag}</div>
              <div className="text-[var(--text-muted)] text-[10px]">KAYNAK / BOTNET</div>
              <div className="font-bold text-[var(--text-main)]">{attack.originCountry}</div>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-red-500 font-bold text-sm animate-pulse">
                {attack.peakBandwidth}
              </span>
              <ArrowRight className="w-6 h-6 text-red-500 my-1 animate-pulse" />
              <span className="text-[10px] text-cyan-400">{attack.packetRate}</span>
            </div>

            <div>
              <div className="text-2xl mb-1">{attack.targetFlag}</div>
              <div className="text-[var(--text-muted)] text-[10px]">HEDEF ALTYAPI</div>
              <div className="font-bold text-white">{attack.targetCountry}</div>
            </div>
          </div>

          {/* Grid Attributes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-black/40 p-2.5 rounded border border-[var(--border-color)]">
              <span className="text-[var(--text-muted)] block text-[10px]">SALDIRI TİPİ / VEKTÖR</span>
              <span className="font-bold text-[var(--primary-color)] text-xs">{attack.vector}</span>
            </div>

            <div className="bg-black/40 p-2.5 rounded border border-[var(--border-color)]">
              <span className="text-[var(--text-muted)] block text-[10px]">HEDEF SEKTÖR / KRİTİK ALTYAPI</span>
              <span className="font-bold text-yellow-300 text-xs">{attack.targetSector}</span>
            </div>

            <div className="bg-black/40 p-2.5 rounded border border-[var(--border-color)]">
              <span className="text-[var(--text-muted)] block text-[10px]">TEHDİT SEVİYESİ</span>
              <span className="font-bold text-red-400 text-xs">{attack.severity}</span>
            </div>

            <div className="bg-black/40 p-2.5 rounded border border-[var(--border-color)]">
              <span className="text-[var(--text-muted)] block text-[10px]">DURUM & MİTİGASYON</span>
              <span className="font-bold text-emerald-400 text-xs flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {attack.status === 'ACTIVE_ONGOING' ? 'SAVUNMA AKTİF (SCRUBBING)' : 'SÖNDÜRÜLDÜ (MITIGATED)'}
              </span>
            </div>
          </div>

          {/* Technical Telemetry Log */}
          <div className="bg-black/80 p-3 rounded border border-[var(--border-color)] font-mono text-[11px] text-[var(--text-muted)] space-y-1">
            <div className="text-[var(--primary-color)] font-bold mb-1">// TELEMETRİ LOGU</div>
            <div>[+] BGP Anycast scrubbing merkezleri tarafından trafik filtreleme devrede.</div>
            <div>[+] SYN Cookie ve Rate-Limiting kuralları ISP omurgasına enjekte edildi.</div>
            <div>[+] Paket Boyutu: 1420 Bytes / UDP Amplification Faktörü: ~50x.</div>
            <div>[+] Zaman Damgası: {new Date(attack.timestamp).toLocaleString('tr-TR')}</div>
          </div>

        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border-color)] bg-black/60 p-3 flex justify-end">
          <button
            onClick={() => {
              playKeyClick();
              onClose();
            }}
            className="px-4 py-1.5 rounded bg-[var(--primary-color)] text-black font-bold font-mono text-xs hover:opacity-90 transition-opacity"
          >
            KAPAT [ESC]
          </button>
        </div>

      </div>
    </div>
  );
}
