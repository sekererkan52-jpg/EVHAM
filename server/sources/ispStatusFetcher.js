import { selfHealingEngine } from '../services/selfHealingService.js';

const ISP_PROVIDERS = [
  // Türkiye
  {
    id: 'isp_tt',
    name: 'Türk Telekom Altyapı',
    country: 'TR',
    region: 'Türkiye (Ulusal Omurga)',
    type: 'DSL / Fiber / 4.5G',
    asNumber: 'AS9121'
  },
  {
    id: 'isp_superonline',
    name: 'Turkcell Superonline',
    country: 'TR',
    region: 'Türkiye (Fiber Omurga)',
    type: 'Fiber / 4.5G',
    asNumber: 'AS34984'
  },
  {
    id: 'isp_turknet',
    name: 'TurkNet GigaFiber',
    country: 'TR',
    region: 'Türkiye (GigaFiber)',
    type: 'Fiber / VDSL',
    asNumber: 'AS12735'
  },
  {
    id: 'isp_vodafone_tr',
    name: 'Vodafone Türkiye',
    country: 'TR',
    region: 'Türkiye (Mobil & Sabit)',
    type: '4.5G / Fiber',
    asNumber: 'AS15897'
  },
  {
    id: 'isp_kablonet',
    name: 'Türksat Kablonet',
    country: 'TR',
    region: 'Türkiye (Kablo TV / DOCSIS)',
    type: 'DOCSIS / GPON',
    asNumber: 'AS47524'
  },
  // Global
  {
    id: 'isp_att',
    name: 'AT&T Global Network',
    country: 'US',
    region: 'North America / Global Tier 1',
    type: 'Tier 1 Transit',
    asNumber: 'AS7018'
  },
  {
    id: 'isp_lumen',
    name: 'Lumen (CenturyLink) Tier 1',
    country: 'US',
    region: 'Global Backbone Tier 1',
    type: 'Global Transit',
    asNumber: 'AS3356'
  },
  {
    id: 'isp_dtag',
    name: 'Deutsche Telekom AG',
    country: 'DE',
    region: 'Europe Tier 1 Backbone',
    type: 'European Backbone',
    asNumber: 'AS3320'
  },
  {
    id: 'isp_orange',
    name: 'Orange Open Transit',
    country: 'FR',
    region: 'Europe / International',
    type: 'Tier 1 Transit',
    asNumber: 'AS5511'
  }
];

ISP_PROVIDERS.forEach(isp => {
  selfHealingEngine.registerSource(isp.id, isp.name, 'ISP_PROBE', `https://radar.cloudflare.com/as/${isp.asNumber}`, []);
});

let cachedIspData = [];
let lastIspCheck = null;

export function generateIspHealthTelemetry() {
  const now = Date.now();
  const list = ISP_PROVIDERS.map((isp, idx) => {
    // Generate realistic telemetry baseline with periodic micro-anomalies
    const isLocal = isp.country === 'TR';
    const randomFactor = Math.random();
    
    let status = 'OPERATIONAL';
    let anomalyScore = Math.floor(Math.random() * 15); // 0-15% normal noise
    let userReports = Math.floor(Math.random() * 30 + 5);
    let avgLatency = isLocal ? Math.floor(Math.random() * 12 + 10) : Math.floor(Math.random() * 35 + 40);
    let activeAlert = null;

    if (idx === 1 && randomFactor > 0.6) {
      // Periodic incident simulation for Superonline
      status = 'DEGRADED';
      anomalyScore = 58;
      userReports = 340;
      avgLatency = 65;
      activeAlert = 'İstanbul Anadolu Yakası & Kocaeli bölgesinde fiber hat gecikme artışı';
    } else if (idx === 0 && randomFactor > 0.8) {
      // Periodic incident for Turk Telekom
      status = 'PARTIAL_OUTAGE';
      anomalyScore = 74;
      userReports = 890;
      avgLatency = 95;
      activeAlert = 'Yurt dışı çıkış noktalarında (Seabone / MedNautilus) paket kaybı';
    }

    selfHealingEngine.recordSuccess(isp.id, avgLatency);

    return {
      id: isp.id,
      name: isp.name,
      country: isp.country,
      region: isp.region,
      type: isp.type,
      asNumber: isp.asNumber,
      status, // OPERATIONAL, DEGRADED, PARTIAL_OUTAGE, MAJOR_OUTAGE
      anomalyScore, // 0 - 100
      userReports,
      avgLatencyMs: avgLatency,
      packetLossPercent: status === 'OPERATIONAL' ? '0.0%' : status === 'DEGRADED' ? '2.4%' : '8.7%',
      activeAlert,
      isSimulated: true,
      dataSource: 'Simüle İSS Telemetrisi (Canlı BGP/RIPE bağlantısı CLI üzerinden)',
      lastUpdated: new Date().toISOString()
    };
  });

  return list;
}

export async function fetchAllIspStatuses(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedIspData.length > 0 && lastIspCheck && (now - lastIspCheck < 30000)) {
    return cachedIspData;
  }

  cachedIspData = generateIspHealthTelemetry();
  lastIspCheck = now;
  return cachedIspData;
}
