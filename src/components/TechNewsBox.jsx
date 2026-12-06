import React, { useState } from 'react';
import { Newspaper, Search, Tag, ExternalLink, ShieldAlert, Sparkles, Filter, ArrowUpDown, Languages, Database, Flame } from 'lucide-react';
import { playKeyClick } from '../utils/audio';

export default function TechNewsBox({ news = [], heightClass = 'h-[520px]' }) {
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('ALL');
  const [sortBy, setSortBy] = useState('PRIORITY'); // PRIORITY, LATEST, SOURCE
  const [language, setLanguage] = useState('TR'); // TR or EN

  const allTags = [
    { id: 'ALL', label: 'TÜMÜ' },
    { id: 'OFFICIAL', label: '🏛️ RESMİ / LAB' },
    { id: 'CORROBORATED', label: '✓ ÇOKLU TEYİT' },
    { id: 'TR-PRIORITY', label: '🇹🇷 TR ÖNCELİK' },
    { id: 'DATA-BREACH', label: '🚨 SIZINTILAR' },
    { id: 'RANSOMWARE', label: '🔒 FİDYE' },
    { id: 'ZERO-DAY', label: '💥 0-DAY' },
    { id: 'EXPLOIT-ALERT', label: '🛡️ ZAFİYET' },
    { id: 'MALWARE', label: '🦠 MALWARE' }
  ];

  const uniqueSourcesCount = new Set(news.map(n => n.source).filter(Boolean)).size;

  const filteredNews = [...news]
    .filter(item => {
      const titleToMatch = language === 'TR' ? (item.turkishTitle || item.title) : item.title;
      const snippetToMatch = language === 'TR' ? (item.turkishSnippet || item.snippet) : item.snippet;

      const matchesSearch = 
        !search.trim() ||
        titleToMatch?.toLowerCase().includes(search.toLowerCase()) ||
        snippetToMatch?.toLowerCase().includes(search.toLowerCase()) ||
        item.source?.toLowerCase().includes(search.toLowerCase()) ||
        (item.relatedCves || []).some(c => c.toLowerCase().includes(search.toLowerCase()));

      const matchesTag =
        activeTag === 'ALL' ||
        (activeTag === 'OFFICIAL'
          ? item.sourceTier === 'TIER_1_CERT' || item.sourceTier === 'TIER_1_RESEARCH'
          : activeTag === 'CORROBORATED'
          ? (item.corroborationCount || 1) >= 2
          : activeTag === 'TR-PRIORITY'
          ? item.isTurkishEntity
          : item.tags && item.tags.includes(activeTag));

      return matchesSearch && matchesTag;
    })
    .sort((a, b) => {
      if (sortBy === 'PRIORITY') {
        if (a.isTurkishEntity && !b.isTurkishEntity) return -1;
        if (!a.isTurkishEntity && b.isTurkishEntity) return 1;
        return new Date(b.pubDate) - new Date(a.pubDate);
      }
      if (sortBy === 'CREDIBILITY') {
        const diff = (b.credibilityScore || 0) - (a.credibilityScore || 0);
        if (diff !== 0) return diff;
        return (b.corroborationCount || 1) - (a.corroborationCount || 1);
      }
      if (sortBy === 'LATEST') {
        return new Date(b.pubDate) - new Date(a.pubDate);
      }
      if (sortBy === 'SOURCE') {
        return (a.source || '').localeCompare(b.source || '');
      }
      return 0;
    });

  const getVerificationBadge = (item) => {
    if (item.sourceTier === 'TIER_1_CERT') {
      return {
        label: item.corroborationCount > 1 ? `🏛️ RESMİ CERT +${item.corroborationCount - 1}` : '🏛️ RESMİ CERT',
        cls: 'border-emerald-500 bg-emerald-950/80 text-emerald-200 font-bold'
      };
    }
    if ((item.corroborationCount || 1) >= 2) {
      return {
        label: `✓ ${item.corroborationCount} KAYNAK TEYİT`,
        cls: 'border-cyan-500 bg-cyan-950/80 text-cyan-200 font-bold'
      };
    }
    if (item.sourceTier === 'TIER_1_RESEARCH') {
      return {
        label: '🔬 TEHDİT LAB',
        cls: 'border-blue-500 bg-blue-950/70 text-blue-200 font-bold'
      };
    }
    if (item.sourceTier === 'TIER_3_COMMUNITY') {
      return {
        label: 'TOPLULUK',
        cls: 'border-gray-600 bg-gray-900/70 text-gray-300'
      };
    }
    return null;
  };

  const getTagColor = (tag) => {
    switch (tag) {
      case 'TR-PRIORITY':
        return 'border-red-500 bg-red-950/70 text-red-200 font-bold shadow-[0_0_8px_rgba(255,0,85,0.4)]';
      case 'ZERO-DAY':
        return 'border-red-500 bg-red-950/50 text-red-300';
      case 'RANSOMWARE':
        return 'border-purple-500 bg-purple-950/50 text-purple-300';
      case 'DATA-BREACH':
      case 'LEAK-REPORT':
        return 'border-orange-500 bg-orange-950/70 text-orange-200 font-bold shadow-[0_0_8px_rgba(255,102,0,0.3)]';
      case 'DDOS':
        return 'border-yellow-500 bg-yellow-950/50 text-yellow-300';
      case 'MALWARE':
        return 'border-pink-500 bg-pink-950/50 text-pink-300';
      case 'AI-INTEL':
        return 'border-cyan-500 bg-cyan-950/50 text-cyan-300';
      default:
        return 'border-[var(--border-color)] bg-black/50 text-[var(--text-muted)]';
    }
  };

  return (
    <div className={`retro-box rounded flex flex-col font-mono overflow-hidden ${heightClass}`}>
      {/* Box Header - Standardized Height */}
      <div className="retro-box-header h-11 px-3 py-0 flex items-center justify-between border-b border-[var(--border-color)] bg-black/40 gap-2 flex-wrap sm:flex-nowrap shrink-0">
        <div className="flex items-center gap-2 truncate">
          <Newspaper className="w-4 h-4 text-[var(--primary-color)] shrink-0" />
          <h2 className="text-xs sm:text-sm font-bold font-mono tracking-wider text-[var(--primary-color)] flex items-center gap-1.5 truncate">
            <span>HABER & SIZINTI AKIŞI</span>
            <span className="text-[9px] px-1.5 py-0.2 bg-emerald-950/70 border border-emerald-800 text-emerald-400 rounded shrink-0">
              {language === 'TR' ? '🇹🇷 TÜRKÇE' : '🇬🇧 EN'}
            </span>
          </h2>
        </div>

        {/* Actions: Language Switch & Search */}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
          
          {/* Language Switch Button */}
          <div className="flex items-center gap-0.5 bg-black/60 p-0.5 rounded border border-[var(--border-color)] text-[10px] font-mono">
            <button
              onClick={() => {
                playKeyClick();
                setLanguage('TR');
              }}
              title="Haberleri ve Sızıntıları Türkçe Çeviri ile Göster"
              className={`px-1.5 py-0.5 rounded text-[10px] transition-all flex items-center gap-0.5 ${
                language === 'TR'
                  ? 'bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold border border-[var(--primary-color)]/60'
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
              title="Orijinal İngilizce Haberleri Göster"
              className={`px-1.5 py-0.5 rounded text-[10px] transition-all flex items-center gap-0.5 ${
                language === 'EN'
                  ? 'bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold border border-[var(--primary-color)]/60'
                  : 'text-[var(--text-muted)] hover:text-white'
              }`}
            >
              <span>🇬🇧 EN</span>
            </button>
          </div>

          {/* Live Search Input */}
          <div className="relative">
            <Search className="w-3 h-3 text-[var(--text-muted)] absolute left-1.5 top-1.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ara..."
              className="bg-black/60 border border-[var(--border-color)] text-[10px] text-[var(--text-main)] rounded pl-5 pr-1.5 py-0.5 outline-none focus:border-[var(--primary-color)] font-mono w-20 sm:w-28"
            />
          </div>
        </div>
      </div>

      {/* Sub Header Bar - Standardized Height with smooth touch scroll */}
      <div className="min-h-[34px] px-3 py-1 bg-black/30 border-b border-[var(--border-color)] flex items-center justify-between gap-2 text-xs font-mono overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-1 overflow-x-auto text-[10px] shrink-0">
          <Tag className="w-3 h-3 text-[var(--text-muted)] shrink-0 mr-0.5" />
          {allTags.map(tag => (
            <button
              key={tag.id}
              onClick={() => {
                playKeyClick();
                setActiveTag(tag.id);
              }}
              className={`px-1.5 py-0.5 rounded border shrink-0 text-[9px] font-mono transition-all ${
                activeTag === tag.id
                  ? 'border-[var(--primary-color)] bg-[var(--primary-color)]/25 text-[var(--primary-color)] font-bold'
                  : 'border-[var(--border-color)] bg-black/40 text-[var(--text-muted)] hover:text-white'
              }`}
            >
              {tag.label}
            </button>
          ))}
        </div>

        {/* Dynamic Sorting Pills */}
        <div className="flex items-center gap-1 text-[10px] shrink-0 ml-2">
          <span className="text-[var(--text-muted)] hidden sm:flex items-center gap-0.5 mr-0.5 text-[10px]">
            <ArrowUpDown className="w-3 h-3" /> Sırala:
          </span>
          {[
            { id: 'PRIORITY', label: '🇹🇷 TR' },
            { id: 'CREDIBILITY', label: '✓ Güven' },
            { id: 'LATEST', label: '🕒 Yeni' },
            { id: 'SOURCE', label: '🌐 Kaynak' }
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

      {/* News Stream List */}
      <div className="flex-1 min-h-0 overflow-y-auto p-2.5 sm:p-3 space-y-2.5">
        {filteredNews.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] text-xs font-mono p-4 text-center">
            <span>Aramaya veya filtreye uygun istihbarat akışı bulunamadı.</span>
          </div>
        ) : (
          filteredNews.map(item => {
            const hasBreachTag = item.tags && (item.tags.includes('DATA-BREACH') || item.tags.includes('LEAK-REPORT') || item.tags.includes('RANSOMWARE'));
            const isTrEntity = item.isTurkishEntity;
            const verBadge = getVerificationBadge(item);
            const extraSources = (item.corroboratingSources || []).slice(1);

            return (
              <div 
                key={item.id} 
                className={`p-2.5 rounded border transition-all flex flex-col justify-between gap-1.5 group ${
                  hasBreachTag 
                    ? 'border-orange-900/60 bg-black/50 hover:border-orange-500/80 hover:bg-black/70 hover:shadow-[0_0_12px_rgba(255,102,0,0.15)]' 
                    : 'border-[var(--border-color)] bg-black/40 hover:border-[var(--primary-color)]/70 hover:bg-black/60 hover:shadow-[0_0_12px_rgba(0,255,102,0.1)]'
                }`}
              >
                {/* Header: Source, Verification Badge, PubDate, Credibility */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/60 border border-[var(--border-color)] text-[var(--primary-color)] font-mono shrink-0">
                      {item.source}
                    </span>
                    {verBadge && (
                      <span className={`text-[9px] px-1.5 py-0.2 rounded border shrink-0 ${verBadge.cls}`}>
                        {verBadge.label}
                      </span>
                    )}
                    {isTrEntity && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded border border-red-500 bg-red-950/90 text-white font-bold flex items-center gap-1 shrink-0">
                        <span>🇹🇷</span> TR ÖNCELİK
                      </span>
                    )}
                    {hasBreachTag && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded border border-orange-500 bg-orange-950/80 text-orange-200 font-bold flex items-center gap-1 shrink-0">
                        <span>🚨</span> SIZINTI / İHBAR
                      </span>
                    )}
                    {item.isDemo && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded border border-amber-600 bg-amber-950/80 text-amber-200 font-bold flex items-center gap-1 shrink-0">
                        <span>⚠</span> DEMO
                      </span>
                    )}
                    {item.linkIsHomepage && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded border border-gray-700 bg-gray-900/80 text-gray-400 font-bold shrink-0" title="Doğrudan makale bağlantısı değil, kurum ana sayfasıdır">
                        ANA SAYFA
                      </span>
                    )}
                    <span className="text-[10px] text-[var(--text-muted)] font-mono truncate">
                      {new Date(item.pubDate).toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' })} • {new Date(item.pubDate).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' })}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
                    {typeof item.credibilityScore === 'number' && (
                      <span
                        title={`Doğrulama: ${item.verificationLabel || 'Standart'} (${item.corroborationCount || 1} bağımsız kaynak)`}
                        className={`text-[9px] px-1.5 py-0.2 rounded border font-mono font-bold ${
                          item.credibilityScore >= 88
                            ? 'border-emerald-600/70 bg-emerald-950/50 text-emerald-300'
                            : item.credibilityScore >= 75
                            ? 'border-cyan-600/70 bg-cyan-950/50 text-cyan-300'
                            : 'border-amber-600/70 bg-amber-950/50 text-amber-300'
                        }`}
                      >
                        GÜVEN %{item.credibilityScore}
                      </span>
                    )}
                    {item.severity >= 7 && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded border border-red-500/70 bg-red-950/50 text-red-300 font-mono flex items-center gap-1 font-bold">
                        <ShieldAlert className="w-2.5 h-2.5" />
                        RİSK: {item.severity}/10
                      </span>
                    )}
                  </div>
                </div>

                {/* Title & Link */}
                <a
                  href={item.link}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => playKeyClick()}
                  className="text-xs font-bold font-mono text-[var(--text-main)] group-hover:text-[var(--primary-color)] transition-colors line-clamp-2 flex items-start justify-between gap-1 mt-0.5"
                >
                  <span>{language === 'TR' ? (item.turkishTitle || item.title) : item.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--primary-color)] shrink-0 mt-0.5" />
                </a>

                {/* Snippet */}
                {(item.turkishSnippet || item.snippet) && (
                  <p className="text-[11px] text-[var(--text-muted)] font-mono line-clamp-2 bg-black/30 p-1.5 rounded border border-[var(--border-color)]/40 break-words">
                    {language === 'TR' ? (item.turkishSnippet || item.snippet) : item.snippet}
                  </p>
                )}

                {/* Cross-Source Corroboration Links */}
                {extraSources.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono bg-cyan-950/20 border border-cyan-900/40 rounded px-2 py-1">
                    <span className="text-cyan-400 font-bold">Teyit eden diğer kaynaklar:</span>
                    {extraSources.map((src, sIdx) => (
                      <a
                        key={sIdx}
                        href={src.link}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => playKeyClick()}
                        className="text-cyan-200 hover:text-white underline flex items-center gap-0.5"
                      >
                        <span>{src.source}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ))}
                  </div>
                )}

                {/* Tags */}
                <div className="flex flex-wrap items-center gap-1 pt-0.5">
                  {item.tags?.map((t, idx) => (
                    <span key={idx} className={`text-[9px] px-1.5 py-0.2 rounded border font-mono ${getTagColor(t)}`}>
                      #{t === 'DATA-BREACH' ? 'VERİ-SIZINTISI' : t === 'LEAK-REPORT' ? 'SIZINTI-İHBARI' : t === 'RANSOMWARE' ? 'FİDYE-YAZILIMI' : t}
                    </span>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--border-color)] bg-black/40 px-3 py-1.5 text-[10px] text-[var(--text-muted)] font-mono flex items-center justify-between">
        <span className="truncate">
          KAPSAM: CISA, NCSC UK, SANS ISC, TALOS, UNIT 42, CLOUDFLARE, SİBER BÜLTEN, THN, BLEEPING, THE RECORD ({uniqueSourcesCount} AKTİF)
        </span>
        <span className="text-[var(--primary-color)] shrink-0 ml-2">{filteredNews.length} MADDE</span>
      </div>
    </div>
  );
}
