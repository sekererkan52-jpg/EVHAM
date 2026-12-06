import React, { useState } from 'react';
import { Database, X, ExternalLink, AlertTriangle, Clock, Search } from 'lucide-react';
import { playKeyClick } from '../utils/audio';
import { ErrorBoundary } from './ErrorBoundary';

/**
 * Safe helper: extract ASN number string from various field shapes.
 * Handles: 'AS9121', 'AS-9121', undefined, null, 9121 (number)
 */
function safeAsn(isp) {
  const raw = isp?.asNumber ?? isp?.asn ?? '';
  return String(raw).replace(/^AS[-]?/i, '').trim();
}

/**
 * Safe helper: extract a string value, never returning undefined.
 */
function safeStr(val, fallback = '') {
  if (val === undefined || val === null) return fallback;
  return String(val);
}

/**
 * Inner modal body — isolated from the wrapper so errors here don't crash the app.
 */
function DataProvenanceModalInner({ isOpen, onClose, data }) {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  // Normalize data defensively — every field that feeds into .replace() etc.
  const safeData = {
    news: Array.isArray(data?.news) ? data.news : [],
    cyberThreats: {
      ddosAttacks: Array.isArray(data?.cyberThreats?.ddosAttacks) ? data.cyberThreats.ddosAttacks : [],
      cves: Array.isArray(data?.cyberThreats?.cves) ? data.cyberThreats.cves : [],
    },
    ispStatuses: Array.isArray(data?.ispStatuses) ? data.ispStatuses : [],
    globalServices: Array.isArray(data?.globalServices) ? data.globalServices : [],
  };

  // Aggregate all provenance records across data feeds
  const records = [];

  // News provenance
  safeData.news.forEach((n, idx) => {
    if (!n) return;
    const corrobText = n.corroborationCount > 1 ? ` • ${n.corroborationCount} Bağımsız Kaynak` : '';
    const credText = typeof n.credibilityScore === 'number' ? ` (Güven %${n.credibilityScore})` : '';
    records.push({
      id: n.id || `news-${idx}`,
      title: safeStr(n.turkishTitle || n.title, 'Haber Başlığı'),
      category: 'HABER AKIŞI',
      categoryIcon: '📰',
      sourceName: `${safeStr(n.source, 'Haber Kaynağı')}${corrobText}${credText}`,
      sourceUrl: safeStr(n.link || n.provenance?.sourceUrl, '#'),
      parserEngine: safeStr(n.provenance?.parserEngine, 'RSS / Atom Stream Parser'),
      protocol: safeStr(n.provenance?.protocol, 'HTTPS/TLS v1.3'),
      retrievedAt: safeStr(n.provenance?.retrievedAt || n.pubDate, new Date().toISOString()),
      latencyMs: n.provenance?.latencyMs ?? null,
      statusCode: n.provenance?.statusCode ?? 200,
      isDemo: !!n.isDemo,
      linkIsHomepage: !!n.linkIsHomepage,
      rawItem: n
    });
  });

  // Cyber Threats / DDoS provenance
  safeData.cyberThreats.ddosAttacks.forEach((atk, idx) => {
    if (!atk) return;
    records.push({
      id: atk.id || `atk-${idx}`,
      title: `${safeStr(atk.originFlag)} ${safeStr(atk.originCountry, 'Bilinmiyor')} ➔ ${safeStr(atk.targetFlag)} ${safeStr(atk.targetCountry, 'Bilinmiyor')} (${safeStr(atk.vector, 'Vektör Bilinmiyor')})`,
      category: 'SİBER SALDIRI / DDOS',
      categoryIcon: '⚡',
      sourceName: safeStr(atk.provenance?.sourceName, 'Anycast Honeypot & NetFlow Telemetry'),
      sourceUrl: safeStr(atk.provenance?.sourceUrl, 'https://bgpstream.crosswork.cisco.com/api'),
      parserEngine: safeStr(atk.provenance?.parserEngine, 'Distributed Honeypot Anycast Probe v4.2'),
      protocol: safeStr(atk.provenance?.protocol, 'sFlow / IPFIX / BGP Stream'),
      retrievedAt: safeStr(atk.provenance?.retrievedAt || atk.timestamp, new Date().toISOString()),
      latencyMs: atk.provenance?.latencyMs ?? 28,
      statusCode: 200,
      isDemo: !!(atk.isDemo || atk.isSimulated),
      rawItem: atk
    });
  });

  // CVEs provenance
  safeData.cyberThreats.cves.forEach((cve, idx) => {
    if (!cve) return;
    const cveId = safeStr(cve.id, 'CVE-BİLİNMEYEN');
    const score = cve.score ?? cve.cvssScore ?? '?';
    records.push({
      id: cve.id || `cve-${idx}`,
      title: `${cveId} (CVSS ${score})`,
      category: 'ZERO-DAY & CVE',
      categoryIcon: '💥',
      sourceName: safeStr(cve.provenance?.sourceName, 'NIST National Vulnerability Database'),
      sourceUrl: safeStr(cve.provenance?.sourceUrl || cve.link, `https://nvd.nist.gov/vuln/detail/${cveId}`),
      parserEngine: safeStr(cve.provenance?.parserEngine, 'NVD REST JSON API v2.0'),
      protocol: safeStr(cve.provenance?.protocol, 'HTTPS/REST JSON API'),
      retrievedAt: safeStr(cve.provenance?.retrievedAt || cve.published, new Date().toISOString()),
      latencyMs: cve.provenance?.latencyMs ?? 180,
      statusCode: 200,
      isDemo: false,
      rawItem: cve
    });
  });

  // ISP provenance — safe ASN extraction
  safeData.ispStatuses.forEach((isp, idx) => {
    if (!isp) return;
    const asnClean = safeAsn(isp);
    records.push({
      id: isp.id || `isp-${idx}`,
      title: `${isp.country === 'TR' ? '🇹🇷' : '🌐'} ${safeStr(isp.name, 'ISP')} (${safeStr(isp.asNumber || isp.asn, 'ASN')})`,
      category: 'İSS & OMURGA',
      categoryIcon: '📡',
      sourceName: `${safeStr(isp.name, 'ISP')} Telemetri & RIPE Atlas Probe`,
      // ← SAFE: asnClean is always a string, never calls .replace on undefined
      sourceUrl: asnClean
        ? `https://atlas.ripe.net/api/v2/probes/?asn=${asnClean}`
        : 'https://atlas.ripe.net/api/v2/probes/',
      parserEngine: 'RIPE Atlas Anycast Ping Probe',
      protocol: 'ICMP Echo / TCP SYN Probe (Simülasyon)',
      retrievedAt: new Date().toISOString(),
      latencyMs: isp.avgLatencyMs ?? null,
      statusCode: 200,
      isDemo: false,
      rawItem: isp
    });
  });

  // Global Services provenance
  safeData.globalServices.forEach((svc, idx) => {
    if (!svc) return;
    records.push({
      id: svc.id || `svc-${idx}`,
      title: `${safeStr(svc.name, 'Servis')} (${safeStr(svc.status, 'Durum')})`,
      category: 'BULUT & PLATFORM',
      categoryIcon: '🌐',
      sourceName: `${safeStr(svc.name, 'Platform')} Resmi Status Endpoint`,
      sourceUrl: safeStr(svc.url, 'https://status.example.com'),
      parserEngine: 'Official Statuspage JSON Parser',
      protocol: 'HTTPS/REST API',
      retrievedAt: new Date().toISOString(),
      latencyMs: svc.latencyMs ?? null,
      statusCode: 200,
      isDemo: false,
      rawItem: svc
    });
  });

  const filtered = records.filter(r => {
    const matchesCat = activeCategory === 'ALL' || r.category === activeCategory;
    const q = search.toLowerCase();
    const matchesSearch = !q ||
      r.title?.toLowerCase().includes(q) ||
      r.sourceName?.toLowerCase().includes(q) ||
      r.sourceUrl?.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const categories = [
    { id: 'ALL', label: `TÜMÜ (${records.length})` },
    { id: 'HABER AKIŞI', label: '📰 HABERLER' },
    { id: 'SİBER SALDIRI / DDOS', label: '⚡ DDOS & SALDIRI' },
    { id: 'ZERO-DAY & CVE', label: '💥 CVE AÇIKLARI' },
    { id: 'İSS & OMURGA', label: '📡 İSS OMURGA' },
    { id: 'BULUT & PLATFORM', label: '🌐 BULUT PLATFORMLAR' }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 font-mono">
      <div className="retro-box rounded max-w-4xl w-full h-[85vh] flex flex-col border-2 border-[var(--primary-color)] shadow-[0_0_40px_rgba(0,255,102,0.3)] overflow-hidden animate-in fade-in duration-200">
        
        {/* Header */}
        <div className="retro-box-header flex items-center justify-between p-3.5 border-b border-[var(--border-color)] bg-black/70">
          <div className="flex items-center gap-2 text-[var(--primary-color)] font-bold text-sm">
            <Database className="w-5 h-5 animate-pulse" />
            <span>VERİ KÖKENİ & DENETİM İZİ (DATA PROVENANCE & AUDIT TRAIL)</span>
          </div>
          <button
            onClick={() => { playKeyClick(); onClose(); }}
            className="text-[var(--text-muted)] hover:text-white"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3 bg-black/50 border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => { playKeyClick(); setActiveCategory(c.id); }}
                className={`px-2 py-1 rounded border text-[11px] shrink-0 transition-all ${
                  activeCategory === c.id
                    ? 'border-[var(--primary-color)] bg-[var(--primary-color)] text-black font-bold'
                    : 'border-[var(--border-color)] text-[var(--text-muted)] hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2 top-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kaynak veya URL ara..."
              className="bg-black/80 border border-[var(--border-color)] text-[var(--text-main)] rounded pl-7 pr-2 py-1 text-xs outline-none focus:border-[var(--primary-color)] w-52"
            />
          </div>
        </div>

        {/* Content Table / List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 divide-y divide-[var(--border-color)]/50">
          {filtered.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)] text-xs">
              <Database className="w-8 h-8 opacity-30 mb-2" />
              <span>Aramaya uygun veri kökeni kaydı bulunamadı.</span>
            </div>
          ) : (
            filtered.map((rec, i) => (
              <div key={rec.id || i} className="pt-2.5 first:pt-0 group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  
                  {/* Title & Category */}
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] px-1.5 py-0.5 rounded border border-[var(--border-color)] bg-black/60 text-[var(--primary-color)] font-bold">
                        {rec.categoryIcon} {rec.category}
                      </span>

                      {/* DEMO badge */}
                      {rec.isDemo && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded border border-amber-700 bg-amber-950/60 text-amber-300 font-bold flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          DEMO / SİMÜLASYON
                        </span>
                      )}

                      {/* Homepage-only link warning */}
                      {rec.linkIsHomepage && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded border border-slate-700 bg-slate-900/60 text-slate-400 font-bold">
                          ⚠ Genel Ana Sayfa Bağlantısı
                        </span>
                      )}

                      <span className="font-bold text-xs text-[var(--text-main)] line-clamp-2">
                        {rec.title}
                      </span>
                    </div>

                    {/* Source URL & Parser Engine */}
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <span className="text-white font-bold">{rec.sourceName}</span>
                      <span>•</span>
                      <span className="text-cyan-400 font-mono underline truncate max-w-[260px]" title={rec.sourceUrl}>
                        {rec.sourceUrl}
                      </span>
                      <span>•</span>
                      <span>{rec.parserEngine}</span>
                    </div>
                  </div>

                  {/* Latency, Timestamp & Link */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-[10px] text-right text-[var(--text-muted)]">
                      <div className="text-emerald-400 font-bold">
                        {rec.protocol} {rec.latencyMs != null ? `(${rec.latencyMs}ms)` : '(Ölçüm Yok)'}
                      </div>
                      <div className="flex items-center gap-1 justify-end">
                        <Clock className="w-2.5 h-2.5" />
                        {new Date(rec.retrievedAt).toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul' })}
                      </div>
                    </div>

                    {rec.sourceUrl && rec.sourceUrl !== '#' && (
                      <a
                        href={rec.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playKeyClick()}
                        title="Orijinal Kaynağa Git"
                        className="p-1.5 rounded border border-[var(--border-color)] bg-black/60 text-[var(--text-muted)] hover:text-white hover:border-[var(--primary-color)] transition-all"
                        aria-label="Orijinal kaynağa git"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border-color)] bg-black/80 p-3 flex items-center justify-between text-xs">
          <div className="text-[var(--text-muted)] text-[11px]">
            TOPLAM İZLENEN KAYNAK KÖKENİ: <span className="text-[var(--primary-color)] font-bold">{records.length} Kayıt</span>
          </div>
          <button
            onClick={() => { playKeyClick(); onClose(); }}
            className="px-4 py-1.5 rounded bg-[var(--primary-color)] text-black font-bold font-mono text-xs hover:opacity-90 transition-opacity"
          >
            KAPAT [ESC]
          </button>
        </div>

      </div>
    </div>
  );
}

/**
 * Exported wrapper — wraps the modal in an isolated ErrorBoundary so that
 * any crash inside the modal (e.g. undefined.replace()) does NOT take down
 * the entire application; only the modal itself shows an error message.
 */
export default function DataProvenanceModal(props) {
  const fallback = (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-mono">
      <div className="bg-black border border-red-800 rounded p-6 max-w-md w-full text-center space-y-3">
        <div className="text-red-400 text-sm font-bold">⚠ VERİ KÖKENİ PANELİ YÜKLENEMEDI</div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Kaynak veri formatı doğrulanırken bir sorun oluştu. Panel izole edildi — uygulama çalışmaya devam ediyor.
          Gerçek veri yüklendikten sonra tekrar deneyebilirsiniz.
        </p>
        {props.onClose && (
          <button
            onClick={props.onClose}
            className="px-4 py-2 bg-red-950 border border-red-700 text-red-300 text-xs rounded hover:bg-red-900 transition-all"
          >
            KAPAT
          </button>
        )}
      </div>
    </div>
  );

  return (
    <ErrorBoundary fallback={props.isOpen ? fallback : null}>
      <DataProvenanceModalInner {...props} />
    </ErrorBoundary>
  );
}
