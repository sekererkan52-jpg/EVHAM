import React, { useState } from 'react';
import { Bug, AlertTriangle, ExternalLink, ShieldAlert, ArrowUpDown, Languages } from 'lucide-react';
import { playKeyClick } from '../utils/audio';
import { INITIAL_TELEMETRY } from '../data/initialTelemetry';

export default function CveRadarBox({ cves = [], cisaAdvisories = [], heightClass = 'h-[520px]' }) {
  const [sortBy, setSortBy] = useState('SCORE'); // SCORE, ID
  const [language, setLanguage] = useState('TR'); // TR or EN

  const effectiveCves = cves && cves.length > 0 ? cves : (INITIAL_TELEMETRY.cyberThreats.cves || []);

  const sortedCves = [...effectiveCves].sort((a, b) => {
    if (sortBy === 'SCORE') {
      const scoreA = parseFloat(a.score ?? a.cvssScore) || 0;
      const scoreB = parseFloat(b.score ?? b.cvssScore) || 0;
      return scoreB - scoreA;
    }
    if (sortBy === 'ID') {
      return (b.id || '').localeCompare(a.id || '');
    }
    return 0;
  });

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden ${heightClass}`}>
      {/* Box Header - Standardized Height */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 gap-2 flex-wrap sm:flex-nowrap shrink-0">
        <div className="flex items-center gap-2 truncate">
          <Bug className="w-4 h-4 text-red-400 shrink-0" />
          <h2 className="text-xs sm:text-sm font-bold font-mono tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>ZERO-DAY & KRİTİK CVE</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-red-950/70 border border-red-800 text-red-400 rounded shrink-0">
              NIST NVD
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
          {/* Language Switch Button */}
          <div className="flex items-center gap-0.5 bg-black/60 p-0.5 rounded border border-[var(--border-color)] text-[10px] font-mono">
            <button
              onClick={() => {
                playKeyClick();
                setLanguage('TR');
              }}
              title="Açıklamaları Türkçe Göster"
              className={`px-1.5 py-0.5 rounded text-[10px] transition-all flex items-center gap-0.5 ${
                language === 'TR'
                  ? 'bg-red-950/80 text-red-300 font-bold border border-red-800'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              <span>🇹🇷 TR</span>
            </button>
            <button
              onClick={() => {
                playKeyClick();
                setLanguage('EN');
              }}
              title="Orijinal İngilizce Açıklamaları Göster"
              className={`px-1.5 py-0.5 rounded text-[10px] transition-all flex items-center gap-0.5 ${
                language === 'EN'
                  ? 'bg-red-950/80 text-red-300 font-bold border border-red-800'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              <span>🇬🇧 EN</span>
            </button>
          </div>

          <div className="text-[10px] font-mono text-red-400 font-bold hidden sm:inline">
            {effectiveCves.length} KAYIT
          </div>
        </div>
      </div>

      {/* Sub Header Bar - Standardized Height */}
      <div className="h-8 px-3 py-0 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)] shrink-0">
        <span className="text-[10px] truncate text-[var(--text-muted)]">ULUSAL ZAFİYET RADARI</span>

        {/* Dynamic Sorting Pills */}
        <div className="flex items-center gap-1 text-[10px] shrink-0">
          <span className="text-[var(--text-muted)] hidden sm:flex items-center gap-0.5 mr-0.5 text-[10px]">
            <ArrowUpDown className="w-3 h-3" /> Sırala:
          </span>
          {[
            { id: 'SCORE', label: '💥 CVSS Skoru' },
            { id: 'ID', label: '🔢 En Yeni' }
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

      {/* CVE Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 sm:p-3 space-y-2.5">
        {sortedCves.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] text-xs font-mono p-4 text-center">
            <span>Kritik güvenlik açığı akışı taranıyor...</span>
          </div>
        ) : (
          sortedCves.map(cve => (
            <div 
              key={cve.id} 
              className="p-2.5 rounded border border-[var(--border-color)] bg-black/40 hover:border-red-500/70 hover:bg-black/60 hover:shadow-[0_0_12px_rgba(255,42,85,0.15)] transition-all flex flex-col justify-between gap-1.5 group"
            >
              {/* Header: CVE ID & CVSS Score */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <a
                  href={cve.link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => playKeyClick()}
                  className="font-mono font-bold text-xs text-red-400 hover:text-white flex items-center gap-1.5 transition-colors"
                >
                  <span className="underline">{cve.id}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-white" />
                </a>

                {/* Score Pill */}
                <div className="px-2 py-0.5 rounded border border-red-500/80 bg-red-950/60 text-red-300 text-[10px] font-mono font-bold flex items-center gap-1 shadow-[0_0_8px_rgba(255,42,85,0.4)]">
                  <ShieldAlert className="w-3 h-3 text-red-400" />
                  <span>CVSS {cve.score ?? cve.cvssScore ?? '9.0+'}</span>
                </div>
              </div>

              {/* Title & Desc */}
              <div className="text-xs font-semibold text-[var(--text-main)] font-mono">
                {language === 'TR' ? (cve.turkishTitle || cve.titleTr || cve.title) : cve.title}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] font-mono line-clamp-2 bg-black/30 p-1.5 rounded border border-[var(--border-color)]/40 break-words">
                {language === 'TR' ? (cve.turkishDescription || cve.descriptionTr || cve.description) : cve.description}
              </p>

              {/* Footer Metrics */}
              <div className="flex items-center justify-between gap-2 text-[9px] text-[var(--text-muted)] font-mono pt-0.5">
                <div className="flex items-center gap-2">
                  <span>YAYIN: {cve.published ? new Date(cve.published).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' }) : 'BİLİNMİYOR'}</span>
                  {cve.isFallbackCache && (
                    <span className="px-1 py-0.2 rounded bg-amber-950/80 border border-amber-700 text-amber-300 font-bold">
                      ÖNBELLEK
                    </span>
                  )}
                </div>
                <span className="text-red-400 font-bold bg-red-950/40 px-1.5 py-0.2 rounded border border-red-900/50">
                  {cve.severity}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--border-color)] bg-black/40 px-3 py-1.5 text-[10px] text-[var(--text-muted)] font-mono flex items-center justify-between">
        <span className="truncate">KAYNAK: NIST NVD VULNERABILITY REPOSITORY</span>
        <span className="text-red-400 shrink-0 ml-2">YÜKSEK ETKİ</span>
      </div>
    </div>
  );
}
