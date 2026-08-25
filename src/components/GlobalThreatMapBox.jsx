import React, { useState } from 'react';
import { Globe, Crosshair, ArrowUpDown, Zap, ShieldAlert } from 'lucide-react';
import RetroThreatMap from './RetroThreatMap';

export default function GlobalThreatMapBox({ attacks = [], onSelectAttack }) {
  const [filterSeverity, setFilterSeverity] = useState('ALL');

  const filteredAttacks = attacks.filter(atk => {
    if (filterSeverity === 'DEFCON-1') return atk.severity === 'DEFCON-1';
    if (filterSeverity === 'CRITICAL') return atk.severity === 'CRITICAL' || atk.severity === 'DEFCON-1';
    if (filterSeverity === 'TR') return atk.isTurkishTarget;
    return true;
  });

  return (
    <div className="retro-box rounded flex flex-col font-mono h-full min-h-[520px]">
      {/* Box Header - Single Clean Header */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40">
        <div className="flex items-center gap-2 truncate">
          <Globe className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse" />
          <h3 className="text-xs sm:text-sm font-bold tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>KÜRESEL VEKTÖREL SİBER TAARRUZ RADARI</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-red-950/70 border border-red-800 text-red-400 rounded shrink-0">
              DEFCON 1 TELEMETRİ
            </span>
          </h3>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 text-[10px]">
          {['ALL', 'DEFCON-1', 'CRITICAL', 'TR'].map(sev => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all ${
                filterSeverity === sev
                  ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold shadow-[0_0_8px_var(--primary-glow)]'
                  : 'border-[var(--border-color)] bg-black/40 text-[var(--text-muted)] hover:text-white'
              }`}
            >
              {sev === 'TR' ? '🇹🇷 TR ÖNCELİK' : sev}
            </button>
          ))}
        </div>
      </div>

      {/* Sub Header HUD Strip */}
      <div className="h-8 px-3 py-0 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-3 text-[10px]">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="text-[var(--text-muted)]">Aktif Taarruz:</span>
            <span className="font-bold text-red-400">{filteredAttacks.length}</span>
          </div>
          <span className="text-[var(--text-muted)]">|</span>
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-yellow-400" />
            <span className="text-[var(--text-muted)]">Zirve Hacim:</span>
            <span className="font-bold text-yellow-300">
              {filteredAttacks.length > 0 ? filteredAttacks[0].peakBandwidth : '0 Gbps'}
            </span>
          </div>
        </div>

        <span className="text-[10px] text-cyan-400 font-bold">
          ANYCAST BAL KÜPÜ AĞI BAĞLI
        </span>
      </div>

      {/* Vector World Map */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3 bg-[#03060a]">
        <div className="flex-1 w-full min-h-[250px]">
          <RetroThreatMap attacks={filteredAttacks} onSelectAttack={onSelectAttack} />
        </div>

        {/* Live Attack Trajectory Ticker Table */}
        <div className="w-full bg-black/80 border border-[var(--border-color)] rounded p-2.5 space-y-1.5 text-xs">
          <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)] font-bold border-b border-white/5 pb-1">
            <span>CANLI TAARRUZ VEKTÖRÜ & GÜZERGAH</span>
            <span>HACİM / SEKTÖR</span>
          </div>

          <div className="divide-y divide-white/5 max-h-[90px] overflow-y-auto">
            {filteredAttacks.slice(0, 3).map((atk, idx) => (
              <div
                key={atk.id || idx}
                onClick={() => onSelectAttack && onSelectAttack(atk)}
                className="py-1.5 flex items-center justify-between gap-2 hover:bg-white/5 cursor-pointer text-[11px] group"
              >
                <div className="flex items-center gap-2">
                  <span className="text-gray-300 font-bold">
                    {atk.originFlag} {atk.originCountry} ➔ {atk.targetFlag} {atk.targetCountry}
                  </span>
                  <span className="text-[10px] text-gray-500">({atk.vector})</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-yellow-300 font-bold">{atk.peakBandwidth}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                    atk.severity === 'DEFCON-1' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                  }`}>
                    {atk.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
