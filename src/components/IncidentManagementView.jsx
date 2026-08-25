import React, { useState, useMemo } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Search, 
  Filter, 
  Clock, 
  ChevronRight, 
  ArrowUpDown,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function IncidentManagementView({ 
  incidents = [], 
  onSelectIncident,
  initialFilter = 'ALL'
}) {
  const [typeFilter, setTypeFilter] = useState(initialFilter);
  const [timeFilter, setTimeFilter] = useState('24H');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('TIME');

  const typeFilters = [
    { id: 'ALL', label: 'TÜMÜ' },
    { id: 'CRITICAL', label: '🚨 KRİTİK' },
    { id: 'TURKEY', label: '🇹🇷 TÜRKİYE' },
    { id: 'SİBER_TAARRUZ', label: '⚡ SİBER' },
    { id: 'BULUT_KESİNTİSİ', label: '🌐 BULUT' },
    { id: 'İSS_KESİNTİSİ', label: '📡 İSS' },
    { id: 'ZERO_DAY_CVE', label: '💥 CVE' }
  ];

  const timeFilters = ['5Dk', '15Dk', '1Sa', '6Sa', '24Sa', '7Gün'];

  const filteredIncidents = useMemo(() => {
    return incidents.filter(inc => {
      // Type Filter
      if (typeFilter === 'CRITICAL' && (inc.severity !== 'KRİTİK' && inc.severity !== 'CRITICAL')) return false;
      if (typeFilter === 'TURKEY' && inc.region !== 'TÜRKİYE') return false;
      if (typeFilter !== 'ALL' && typeFilter !== 'CRITICAL' && typeFilter !== 'TURKEY' && inc.type !== typeFilter) return false;

      // Search Query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchTitle = inc.title?.toLowerCase().includes(q);
        const matchId = inc.id?.toLowerCase().includes(q);
        const matchService = inc.affectedService?.toLowerCase().includes(q);
        if (!matchTitle && !matchId && !matchService) return false;
      }

      return true;
    });
  }, [incidents, typeFilter, timeFilter, search]);

  return (
    <div className="w-full space-y-3.5 font-mono">
      
      {/* Top Filter Ribbon */}
      <div className="bg-black/60 border border-[var(--border-color)] p-3 rounded flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        
        {/* Type Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none">
          <Filter className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
          {typeFilters.map(tf => (
            <button
              key={tf.id}
              onClick={() => setTypeFilter(tf.id)}
              className={`px-2.5 py-1 rounded text-xs transition-all shrink-0 font-bold ${
                typeFilter === tf.id
                  ? 'bg-[var(--primary-color)]/25 text-[var(--primary-color)] border border-[var(--primary-color)] shadow-[0_0_8px_var(--primary-glow)]'
                  : 'bg-black/40 text-[var(--text-muted)] border border-gray-800 hover:text-white'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        {/* Time Filters & Search Input */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          {/* Time Pills */}
          <div className="flex items-center gap-1 bg-black/60 p-0.5 rounded border border-[var(--border-color)] text-[10px]">
            {timeFilters.map(tf => (
              <button
                key={tf}
                onClick={() => setTimeFilter(tf)}
                className={`px-1.5 py-0.5 rounded transition-all ${
                  timeFilter === tf
                    ? 'bg-[var(--primary-color)] text-black font-bold'
                    : 'text-[var(--text-muted)] hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Table Search */}
          <div className="relative w-40 sm:w-56">
            <Search className="w-3 h-3 text-[var(--text-muted)] absolute left-2 top-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Olaylarda filtrele..."
              className="w-full bg-black/60 border border-[var(--border-color)] text-xs text-[var(--text-main)] rounded pl-7 pr-2 py-1 outline-none focus:border-[var(--primary-color)] font-mono"
            />
          </div>
        </div>
      </div>

      {/* Incidents Table / List */}
      <div className="bg-black/40 border border-[var(--border-color)] rounded overflow-hidden">
        <div className="h-10 px-3 bg-black/70 border-b border-[var(--border-color)] flex items-center justify-between text-[11px] text-[var(--text-muted)] font-bold">
          <span>OLAY LİSTESİ ({filteredIncidents.length} KAYIT)</span>
          <span>DÜNYA & TÜRKİYE MERKEZLİ OLAYLAR</span>
        </div>

        {filteredIncidents.length === 0 ? (
          <div className="p-12 text-center text-xs text-[var(--text-muted)] font-mono">
            ● EŞLEŞEN OLAY BULUNAMADI // Belirtilen kriterlere uygun aktif olay bulunamadı.
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredIncidents.map(inc => {
              const isCrit = inc.severity === 'KRİTİK' || inc.severity === 'CRITICAL';
              return (
                <div
                  key={inc.id}
                  onClick={() => onSelectIncident(inc)}
                  className="p-3 hover:bg-black/80 cursor-pointer transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
                >
                  {/* Left: ID + Title + Region */}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className="text-[var(--primary-color)] font-bold font-mono">
                        {inc.id}
                      </span>
                      <span className="text-gray-500">•</span>
                      <span className="text-gray-400">
                        {new Date(inc.startedAt).toLocaleTimeString('tr-TR')} UTC+3
                      </span>
                      <span className="text-gray-500">•</span>
                      <span className="px-1.5 py-0.2 rounded bg-black/60 border border-gray-800 text-gray-300">
                        {inc.regionFlag} {inc.region}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-gray-200 group-hover:text-[var(--primary-color)] transition-colors">
                      {inc.title}
                    </h4>
                  </div>

                  {/* Right: Badges & Confidence */}
                  <div className="flex items-center gap-3 shrink-0 text-xs">
                    <div className="text-right hidden md:block">
                      <span className="text-[10px] text-[var(--text-muted)] block">GÜVEN SKORU</span>
                      <span className="text-emerald-400 font-bold">
                        %{inc.confidenceScore} ({inc.confidenceLevel})
                      </span>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      isCrit 
                        ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' 
                        : 'bg-yellow-950 text-yellow-400 border border-yellow-800'
                    }`}>
                      {inc.status}
                    </span>

                    <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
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
