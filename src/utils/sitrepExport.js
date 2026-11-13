/**
 * EVHAM SITREP (Situation Report) Export Generator
 * Produces a retro ASCII intelligence briefing report for download.
 */

export function downloadSitrepReport(data) {
  const now = new Date();
  const timestamp = now.toLocaleString('tr-TR');
  const defcon = data?.meta?.defconLevel || 5;

  const attacks = data?.cyberThreats?.ddosAttacks || [];
  const turkishAttacks = attacks.filter(a => a.isTurkishTarget);
  const isps = data?.ispStatuses || [];
  const affectedIsps = isps.filter(i => i.status !== 'OPERATIONAL');
  const cloud = data?.globalServices || [];
  const cves = data?.cyberThreats?.cves || [];
  const news = (data?.news || []).slice(0, 10);

  const report = `
===============================================================================
               EVHAM // SİBER İSTİHBARAT & KESİNTİ DURUM RAPORU (SITREP)
===============================================================================
RAPOR KODU        : SITREP-${Date.now()}
ZAMAN DAMGASI     : ${timestamp}
DEFCON SEVİYESİ   : DEFCON ${defcon} [${defcon === 1 ? 'KRİTİK TAARRUZ / ACİL DURUM' : defcon <= 3 ? 'YÜKSEK ALARM' : 'NORMAL GÖZLEM'}]
KAYNAK SAĞLIĞI    : ${data?.meta?.healthySourcesCount || 0} / ${data?.meta?.totalSourcesCount || 0} Aktif Toplayıcı

-------------------------------------------------------------------------------
1. 🇹🇷 TÜRKİYE KRİTİK ALTYAPI & SİBER TAARRUZ TELEMETRİSİ
-------------------------------------------------------------------------------
${turkishAttacks.length === 0 ? 'Aktif kritik taarruz kaydı yok. Savunma filtreleri normal.' : turkishAttacks.map((a, i) => `
[${i + 1}] TAARRUZ: ${a.vector}
    Kaynak: ${a.originCountry} (${a.originCode}) -> Hedef: ${a.targetCountry} [${a.targetSector}]
    Hacim: ${a.peakBandwidth} | Paket Oranı: ${a.packetRate} | Seviye: ${a.severity}
    Mitigasyon: ${a.status}
`).join('')}

-------------------------------------------------------------------------------
2. 📡 İNTERNET SERVİS SAĞLAYICILARI (ISP) & OMURGA DURUMU
-------------------------------------------------------------------------------
${affectedIsps.length === 0 ? 'Tüm ulusal ve küresel İSS omurgaları stabil [0.0% paket kaybı].' : affectedIsps.map((isp, i) => `
[${i + 1}] ${isp.name} (${isp.asNumber}) - Durum: ${isp.status}
    Gecikme: ${isp.avgLatencyMs} ms | Paket Kaybı: ${isp.packetLossPercent} | Anomali Skoru: %${isp.anomalyScore}
    Uyarı: ${isp.activeAlert || 'Bölgesel gecikme artışı'}
`).join('')}

-------------------------------------------------------------------------------
3. 🌐 KÜRESEL BULUT ALTYAPILARI (CLOUD PROVIDERS)
-------------------------------------------------------------------------------
${cloud.map(c => `• ${c.name.padEnd(32, ' ')} : [${c.status.padEnd(12, ' ')}] (Ping: ${c.latencyMs} ms)`).join('\n')}

-------------------------------------------------------------------------------
4. 🔍 AKTİF ZERO-DAY & KRİTİK CVE AÇIKLARI (CVSS 9.0+)
-------------------------------------------------------------------------------
${cves.slice(0, 5).map(c => `• [${c.id}] CVSS ${c.score} - ${c.title}\n  Açıklama: ${c.description}`).join('\n\n')}

===============================================================================
5. 📰 SON DAKİKA SİBER İSTİHBARAT AKIŞI
-------------------------------------------------------------------------------
${news.map((n, i) => `[${i + 1}] ${n.title} (${n.source}) - ${new Date(n.pubDate).toLocaleTimeString('tr-TR')}${n.isDemo ? ' [DEMO VERİ]' : ''}`).join('\n')}

-------------------------------------------------------------------------------
6. ⚠ VERİ KÖKENİ VE DOĞRULUK BEYANI (PROVENANCE & INTEGRITY)
-------------------------------------------------------------------------------
• Telemetri Durumu: ${data?.meta?.isInitialSeed ? 'BAŞLANGIÇ SEED / DEMO MODU' : 'CANLI VERİ AKIŞI'}
• Simülasyon Kapsamı: Honeypot ve taarruz telemetrisi Anycast radar simülasyonudur.
• CVE Veri Sağlayıcı: NIST NVD 2.0 REST API / CISA KEV
• İSS Telemetrisi: BGP otonom sistem ve RIPE Atlas probe gecikme simülasyonu.
• Bu rapor otomatik olarak üretilmiştir; teyitsiz istihbarat ihbarları resmi bulgu niteliği taşımaz.

===============================================================================
                  EVHAM OMNI-INTEL PLATFORMU TARAFINDAN ÜRETİLDİ
===============================================================================
`;

  const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `EVHAM_SITREP_${now.toISOString().split('T')[0]}_${now.getHours()}${now.getMinutes()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
