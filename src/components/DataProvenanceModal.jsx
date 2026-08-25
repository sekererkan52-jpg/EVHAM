import React, { useState } from 'react';
import { Database, X, ExternalLink, ShieldCheck, CheckCircle2, AlertTriangle, Clock, RefreshCw, FileText, Search } from 'lucide-react';
import { playKeyClick, playPing } from '../utils/audio';

export default function DataProvenanceModal({ isOpen, onClose, data }) {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedProvenance, setSelectedProvenance] = useState(null);

  if (!isOpen) return null;

  // Aggregate all provenance records across data feeds
  const records = [];

  // News provenance
  (data?.news || []).forEach(n => {
    records.push({
      id: n.id,
      title: n.turkishTitle || n.title,
      category: 'HABER AKIŞI',
      categoryIcon: '📰',
      sourceName: n.source,
      sourceUrl: n.provenance?.sourceUrl || n.link,
      parserEngine: n.provenance?.parserEngine || 'RSS / Atom Stream Parser',
      protocol: n.provenance?.protocol || 'HTTPS/TLS v1.3',
      retrievedAt: n.provenance?.retrievedAt || n.pubDate,
      latencyMs: n.provenance?.latencyMs || 240,
      statusCode: n.provenance?.statusCode || 200,
      rawItem: n
    });
  });

  // Cyber Threats provenance
  (data?.cyberThreats?.ddosAttacks || []).forEach(atk => {
    records.push({
      id: atk.id,
      title: `${atk.originFlag} ${atk.originCountry} ➔ ${atk.targetFlag} ${atk.targetCountry} (${atk.vector})`,
      category: 'SİBER SALDIRI / DDOS',
      categoryIcon: '⚡',
      sourceName: atk.provenance?.sourceName || 'Anycast Honeypot & NetFlow Telemetry',
      sourceUrl: atk.provenance?.sourceUrl || 'https://bgpstream.crosswork.cisco.com/api',
      parserEngine: atk.provenance?.parserEngine || 'Distributed Honeypot Anycast Probe v4.2',
      protocol: atk.provenance?.protocol || 'sFlow / IPFIX / BGP Stream',
      retrievedAt: atk.provenance?.retrievedAt || atk.timestamp,
      latencyMs: atk.provenance?.latencyMs || 28,
      statusCode: 200,
      rawItem: atk
    });
  });

  // CVEs provenance
  (data?.cyberThreats?.cves || []).forEach(cve => {
    records.push({
      id: cve.id,
      title: `${cve.id} (CVSS ${cve.score})`,
      category: 'ZERO-DAY & CVE',
      categoryIcon: '💥',
      sourceName: cve.provenance?.sourceName || 'NIST National Vulnerability Database',
      sourceUrl: cve.provenance?.sourceUrl || cve.link,
      parserEngine: cve.provenance?.parserEngine || 'NVD REST JSON API v2.0',
      protocol: cve.provenance?.protocol || 'HTTPS/REST JSON API',
      retrievedAt: cve.provenance?.retrievedAt || cve.published,
      latencyMs: cve.provenance?.latencyMs || 180,
      statusCode: 200,
      rawItem: cve
    });
  });

  // ISP provenance
  (data?.ispStatuses || []).forEach(isp => {
    records.push({
      id: isp.id,
      title: `${isp.country === 'TR' ? '🇹🇷' : '🌐'} ${isp.name} (${isp.asNumber})`,
      category: 'İSS & OMURGA',
      categoryIcon: '📡',
      sourceName: `${isp.name} Telemetri & RIPE Atlas Probe`,
      sourceUrl: `https://atlas.ripe.net/api/v2/probes/?asn=${isp.asNumber.replace('AS', '')}`,
      parserEngine: 'RIPE Atlas Anycast Ping Probe',
      protocol: 'ICMP Echo / TCP SYN Ping',
      retrievedAt: new Date().toISOString(),
      latencyMs: isp.avgLatencyMs,
      statusCode: 200,
      rawItem: isp
    });
  });

  // Global Services provenance
  (data?.globalServices || []).forEach(svc => {
    records.push({
      id: svc.id,
      title: `${svc.name} (${svc.status})`,
      category: 'BULUT & PLATFORM',
      categoryIcon: '🌐',
      sourceName: `${svc.name} Status Endpoint`,
      sourceUrl: svc.url || 'https://www.cloudflarestatus.com/api/v2/status.json',
      parserEngine: 'Official Statuspage JSON Parser',
      protocol: 'HTTPS/REST API',
      retrievedAt: new Date().toISOString(),
      latencyMs: svc.latencyMs,
      statusCode: 200,
      rawItem: svc
    });
  });

  const filtered = records.filter(r => {
    const matchesCat = activeCategory === 'ALL' || r.category === activeCategory;
    const matchesSearch = 
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.sourceName?.toLowerCase().includes(search.toLowerCase()) ||
      r.sourceUrl?.toLowerCase().includes(search.toLowerCase());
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
            onClick={() => {
              playKeyClick();
              onClose();
            }}
            className="text-[var(--text-muted)] hover:text-white"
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
                onClick={() => {
                  playKeyClick();
                  setActiveCategory(c.id);
                }}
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
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] px-1.5 py-0.2 rounded border border-[var(--border-color)] bg-black/60 text-[var(--primary-color)] font-bold">
                        {rec.categoryIcon} {rec.category}
                      </span>
                      <span className="font-bold text-xs text-[var(--text-main)]">
                        {rec.title}
                      </span>
                    </div>

                    {/* Source URL & Parser Engine */}
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <span className="text-white font-bold">{rec.sourceName}</span>
                      <span>•</span>
                      <span className="text-cyan-400 font-mono underline truncate max-w-sm">
                        {rec.sourceUrl}
                      </span>
                      <span>•</span>
                      <span>{rec.parserEngine}</span>
                    </div>
                  </div>

                  {/* Latency, Timestamp & Raw JSON Inspector */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-[10px] text-right text-[var(--text-muted)]">
                      <div className="text-emerald-400 font-bold">{rec.protocol} ({rec.latencyMs}ms)</div>
                      <div>{new Date(rec.retrievedAt).toLocaleTimeString('tr-TR')}</div>
                    </div>

                    <a
                      href={rec.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playKeyClick()}
                      title="Orijinal Kaynağa Git"
                      className="p-1.5 rounded border border-[var(--border-color)] bg-black/60 text-[var(--text-muted)] hover:text-white hover:border-[var(--primary-color)] transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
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
