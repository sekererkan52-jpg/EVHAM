import React, { useState, useMemo } from 'react';
import { 
  Flame, 
  Search, 
  Filter, 
  ShieldAlert, 
  Bug, 
  ArrowUpDown, 
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react';
import { playKeyClick } from '../../utils/audio';

export default function MobileThreatsTab({
  data,
  onSelectAttack,
  onSelectCve
}) {
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('ALL'); // 'ALL', 'TR', 'DEFCON1', 'CVE'
  const [sortBy, setSortBy] = useState('VOLUME'); // 'VOLUME' or 'TIME'

  const ddosList = data?.cyberThreats?.ddosAttacks || [];
  const cveList = data?.cyberThreats?.cves || [];

  const parseBw = (str) => {
    if (!str) return 0;
    const num = parseFloat(str) || 0;
    if (String(str).toLowerCase().includes('tbps')) return num * 1000;
    return num;
  };

  const filteredAttacks = useMemo(() => {
    return ddosList.filter(atk => {
      if (filterMode === 'TR' && !atk.isTurkishTarget) return false;
      if (filterMode === 'DEFCON1' && atk.severity !== 'DEFCON-1' && atk.severity !== 'CRITICAL_VOLUMETRIC') return false;
      if (filterMode === 'CVE') return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTarget = atk.targetCountry?.toLowerCase().includes(q);
        const matchOrigin = atk.originCountry?.toLowerCase().includes(q);
        const matchVector = atk.vector?.toLowerCase().includes(q);
        if (!matchTarget && !matchOrigin && !matchVector) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'VOLUME') return parseBw(b.peakBandwidth) - parseBw(a.peakBandwidth);
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
  }, [ddosList, filterMode, search, sortBy]);

  const filteredCves = useMemo(() => {
    if (filterMode !== 'ALL' && filterMode !== 'CVE') return [];
    return cveList.filter(c => {
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchId = c.id?.toLowerCase().includes(q);
        const matchTitle = (c.turkishTitle || c.title)?.toLowerCase().includes(q);
        if (!matchId && !matchTitle) return false;
      }
      return true;
    });
  }, [cveList, filterMode, search]);

  return (
    <div className="space-y-4 pb-20 font-sans">
      
      {/* 1. Mobile Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Hedef, IP, Vektör veya CVE ara..."
          className="w-full pl-10 pr-9 py-3 rounded-2xl bg-slate-900 border border-slate-800 focus:border-cyan-500 text-xs text-white placeholder-slate-500 outline-none font-mono"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
          >
            ✕
          </button>
        )}
      </div>

      {/* 2. Filter Pills Horizontal Carousel */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none font-mono text-xs">
        {[
          { id: 'ALL', label: `Tümü (${ddosList.length + cveList.length})` },
          { id: 'TR', label: '🇹🇷 Türkiye Hedefli' },
          { id: 'DEFCON1', label: '🚨 DEFCON-1' },
          { id: 'CVE', label: `Zafiyetler (${cveList.length})` }
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => {
              playKeyClick();
              setFilterMode(f.id);
            }}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all border ${
              filterMode === f.id
                ? 'bg-cyan-500 text-black font-bold border-cyan-400 shadow-md shadow-cyan-500/20'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 3. Sort Mode Switch */}
      <div className="flex items-center justify-between px-1 text-xs font-mono text-slate-400">
        <span>Toplam {filteredAttacks.length + filteredCves.length} Tehdit</span>
        <button
          onClick={() => {
            playKeyClick();
            setSortBy(sortBy === 'VOLUME' ? 'TIME' : 'VOLUME');
          }}
          className="flex items-center gap-1 text-cyan-400 font-bold hover:underline"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>{sortBy === 'VOLUME' ? 'En Yüksek Hacim' : 'En Yeni'}</span>
        </button>
      </div>

      {/* 4. Stream of Attacks */}
      {filterMode !== 'CVE' && (
        <div className="space-y-2.5">
          {filteredAttacks.map((atk, index) => (
            <div
              key={atk.id || index}
              onClick={() => {
                playKeyClick();
                onSelectAttack && onSelectAttack(atk);
              }}
              className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 active:scale-[0.98] transition-all flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-black/40 border border-slate-800 flex items-center justify-center text-lg shrink-0">
                  {atk.originFlag || '🏴‍☠️'}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white truncate">
                      {atk.originCountry} ➔ {atk.targetCountry}
                    </span>
                    {atk.isTurkishTarget && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-red-950 text-red-300 font-mono font-bold border border-red-800">
                        TR
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono truncate">
                    {atk.vector} • {atk.port || 'TCP 443'}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-rose-400 font-mono block">
                  {atk.peakBandwidth}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {atk.packetRate || '120 Mpps'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. Stream of CVEs */}
      {(filterMode === 'ALL' || filterMode === 'CVE') && filteredCves.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <span className="text-[10px] text-amber-400 font-mono font-bold uppercase tracking-wider px-1">
            Tespit Edilen Sıfır-Gün ve Kritik Açıklar:
          </span>
          {filteredCves.map((cve, cIdx) => (
            <div
              key={cve.id || cIdx}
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
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
