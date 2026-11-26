import React from 'react';
import { ShieldAlert, X, CheckCircle2, AlertTriangle, Radio, RefreshCw, Zap } from 'lucide-react';
import { playKeyClick, playPing, playRecoverySound } from '../utils/audio';

const DEFCON_LEVELS = [
  {
    level: 1,
    name: 'DEFCON 1 // MAKSİMUM KRİTİK ALARM',
    desc: 'Ulusal ve küresel omurgaya yönelik devasa hacimli taarruz veya çoklu kritik kesinti.',
    color: 'border-red-500 bg-red-950/70 text-red-300 shadow-[0_0_15px_#ff0055]'
  },
  {
    level: 2,
    name: 'DEFCON 2 // YÜKSEK SİBER TEYAKKUZ',
    desc: 'Aktif büyük DDoS akınları veya kritik servis sağlayıcılarında bölgesel çöküş.',
    color: 'border-orange-500 bg-orange-950/60 text-orange-300 shadow-[0_0_12px_#ff6600]'
  },
  {
    level: 3,
    name: 'DEFCON 3 // ELEVATED / ANOMALİ TESPİTİ',
    desc: 'Ağ genelinde olağandışı trafik artışı, paket kayıpları veya zero-day sömürüleri.',
    color: 'border-yellow-500 bg-yellow-950/50 text-yellow-300'
  },
  {
    level: 4,
    name: 'DEFCON 4 // GUARDED / GÖZETİM MODU',
    desc: 'Normal istihbarat döngüsü, rutin güvenlik taramaları ve hafif kesinti sinyalleri.',
    color: 'border-cyan-500 bg-cyan-950/40 text-cyan-300'
  },
  {
    level: 5,
    name: 'DEFCON 5 // NORMAL / SAKİN DURUM',
    desc: 'Tüm ulusal ve küresel ağlar stabil, aktif kritik tehdit bulunmuyor.',
    color: 'border-emerald-500 bg-emerald-950/40 text-emerald-300'
  }
];

export default function DefconInspectorModal({ 
  isOpen, 
  onClose, 
  currentDefcon = 5, 
  onSetDefcon, 
  activeIncidents = 0,
  defconReasons = []
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="retro-box rounded max-w-xl w-full border-2 border-red-500/80 shadow-[0_0_40px_rgba(255,0,85,0.4)] font-mono overflow-hidden animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="retro-box-header bg-black/80 flex items-center justify-between p-3 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 animate-pulse" />
            <span>DEFCON TEHDİT SEVİYESİ DENETİM & KONTROL PANELİ</span>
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
          
          {/* Current Level Status Box */}
          <div className="bg-black/60 p-3 rounded border border-[var(--border-color)] flex items-center justify-between">
            <div>
              <div className="text-[var(--text-muted)] text-[10px]">MEVCUT TEHDİT DURUMU</div>
              <div className="text-sm font-bold text-[var(--primary-color)] flex items-center gap-2 mt-0.5">
                <span>DEFCON {currentDefcon}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded border border-[var(--border-color)] text-white">
                  {activeIncidents} Aktif Kritik Faktör
                </span>
              </div>
            </div>

            {/* Quick Reset to DEFCON 5 Button */}
            <button
              onClick={() => {
                playRecoverySound();
                onSetDefcon(5);
              }}
              className="px-3 py-1.5 rounded bg-emerald-950/60 border border-emerald-600 text-emerald-300 font-mono text-xs hover:bg-emerald-900/80 transition-all flex items-center gap-1.5 font-bold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>NORMAL MODA GEÇ (DEFCON 5)</span>
            </button>
          </div>

          <p className="text-[var(--text-muted)] leading-relaxed text-[11px]">
            DEFCON seviyesini doğrudan değiştirebilir veya alarmları sıfırlayabilirsiniz. Seçtiğiniz seviye anında tüm panellere yansır:
          </p>

          {Array.isArray(defconReasons) && defconReasons.length > 0 && (
            <div className="bg-black/50 p-2.5 rounded border border-cyan-900/50 space-y-1 text-[11px]">
              <div className="text-cyan-400 font-bold text-[10px]">HESAPLAMA GEREKÇELERİ:</div>
              {defconReasons.map((reason, idx) => (
                <div key={idx} className="text-gray-300">• {reason}</div>
              ))}
            </div>
          )}

          {/* List of all DEFCON Levels */}
          <div className="space-y-2">
            {DEFCON_LEVELS.map(def => {
              const isSelected = currentDefcon === def.level;
              return (
                <div
                  key={def.level}
                  onClick={() => {
                    playKeyClick();
                    onSetDefcon(def.level);
                  }}
                  className={`p-2.5 rounded border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                    isSelected 
                      ? def.color + ' ring-1 ring-white/40' 
                      : 'border-[var(--border-color)] bg-black/40 hover:border-gray-500 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-2">
                      <span>{def.name}</span>
                      {isSelected && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-white text-black font-extrabold animate-pulse">
                          AKTİF SEVİYE
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] opacity-80 mt-0.5">
                      {def.desc}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      playKeyClick();
                      onSetDefcon(def.level);
                    }}
                    className={`px-2 py-1 rounded text-[10px] font-bold border transition-all shrink-0 ${
                      isSelected 
                        ? 'bg-white text-black border-white' 
                        : 'border-[var(--border-color)] bg-black/60 text-[var(--text-muted)] hover:text-white'
                    }`}
                  >
                    {isSelected ? 'SEÇİLİ' : 'SEÇ'}
                  </button>
                </div>
              );
            })}
          </div>

        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border-color)] bg-black/80 p-3 flex justify-end">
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
