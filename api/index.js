import express from 'express';
import cors from 'cors';
import { fetchAllNews } from '../server/sources/newsFetcher.js';
import { getCyberThreatData } from '../server/sources/cyberThreatFetcher.js';
import { fetchAllServiceStatuses } from '../server/sources/serviceStatusFetcher.js';
import { fetchAllIspStatuses } from '../server/sources/ispStatusFetcher.js';
import { selfHealingEngine } from '../server/services/selfHealingService.js';

const app = express();

app.use(cors());
app.use(express.json());

async function getFullTelemetrySnapshot(force = false) {
  const [newsRes, threatsRes, servicesRes, ispsRes] = await Promise.allSettled([
    fetchAllNews(force),
    getCyberThreatData(force),
    fetchAllServiceStatuses(force),
    fetchAllIspStatuses(force)
  ]);

  const news = newsRes.status === 'fulfilled' && Array.isArray(newsRes.value) && newsRes.value.length > 0
    ? newsRes.value 
    : [];

  const threats = threatsRes.status === 'fulfilled' && threatsRes.value
    ? threatsRes.value 
    : { ddosAttacks: [], cves: [], cisaAdvisories: [], leakReports: [] };

  const services = servicesRes.status === 'fulfilled' && Array.isArray(servicesRes.value) && servicesRes.value.length > 0
    ? servicesRes.value 
    : [];

  const isps = ispsRes.status === 'fulfilled' && Array.isArray(ispsRes.value) && ispsRes.value.length > 0
    ? ispsRes.value 
    : [];

  const sources = selfHealingEngine.getAllSources();
  const incidents = selfHealingEngine.incidentLogs;

  let criticalCount = 0;
  (threats.ddosAttacks || []).forEach(a => { if (a.severity === 'CRITICAL_VOLUMETRIC' || a.severity === 'DEFCON-1' || a.severity === 'CRITICAL') criticalCount++; });
  (threats.leakReports || []).forEach(l => { if (l.severity === 'KRİTİK' || l.severity === 'CRITICAL') criticalCount++; });
  services.forEach(s => { if (s.status === 'MAJOR_OUTAGE') criticalCount += 2; });
  isps.forEach(i => { if (i.status === 'MAJOR_OUTAGE' || i.status === 'PARTIAL_OUTAGE') criticalCount++; });

  let defcon = 5;
  if (criticalCount >= 6) defcon = 1;
  else if (criticalCount >= 4) defcon = 2;
  else if (criticalCount >= 2) defcon = 3;
  else if (criticalCount >= 1) defcon = 4;

  return {
    meta: {
      appName: 'EVHAM // Cyber & Outage Terminal',
      defconLevel: defcon,
      serverTime: new Date().toISOString(),
      activeIncidentCount: criticalCount,
      healthySourcesCount: sources.filter(s => s.status === 'HEALTHY').length,
      totalSourcesCount: sources.length
    },
    news,
    cyberThreats: threats,
    globalServices: services,
    ispStatuses: isps,
    sourcesHealth: sources,
    incidentLogs: incidents
  };
}

app.get('/api/status', async (req, res) => {
  try {
    const force = req.query.refresh === 'true';
    const snapshot = await getFullTelemetrySnapshot(force);
    res.json(snapshot);
  } catch (err) {
    console.error('Error in /api/status:', err);
    res.status(200).json({
      meta: { appName: 'EVHAM', defconLevel: 3, serverTime: new Date().toISOString(), activeIncidentCount: 0, healthySourcesCount: 5, totalSourcesCount: 5 },
      news: [],
      cyberThreats: { ddosAttacks: [], cves: [], cisaAdvisories: [], leakReports: [] },
      globalServices: [],
      ispStatuses: [],
      sourcesHealth: [],
      incidentLogs: []
    });
  }
});

app.get('/api/news', async (req, res) => {
  try {
    const news = await fetchAllNews(req.query.refresh === 'true');
    res.json(news);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/threats', async (req, res) => {
  try {
    const threats = await getCyberThreatData(req.query.refresh === 'true');
    res.json(threats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/services', async (req, res) => {
  try {
    const services = await fetchAllServiceStatuses(req.query.refresh === 'true');
    res.json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/isps', async (req, res) => {
  try {
    const isps = await fetchAllIspStatuses(req.query.refresh === 'true');
    res.json(isps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/sources', (req, res) => {
  res.json({
    sources: selfHealingEngine.getAllSources(),
    incidents: selfHealingEngine.incidentLogs
  });
});

app.post('/api/sources/:id/heal', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await selfHealingEngine.manualHeal(id, async (url) => {
      const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
      return res.ok;
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/simulate-threat', async (req, res) => {
  const testAttack = {
    id: `SIM-ATK-${Date.now()}`,
    timestamp: new Date().toISOString(),
    originCountry: 'Anonymous Botnet Swarm',
    originCode: 'XX',
    originFlag: '🏴‍☠️',
    targetCountry: 'Türkiye (Ulusal Omurga)',
    targetCode: 'TR',
    targetFlag: '🇹🇷',
    isTurkishTarget: true,
    vector: 'Massive Volumetric Multi-Vector SYN/UDP Flood',
    targetSector: 'Kritik Finans & Telekom Portalları (BTK/USOM)',
    peakBandwidth: '1.68 Tbps (RECORD LEVEL)',
    packetRate: '380.2 Mpps',
    severity: 'DEFCON-1',
    status: 'ACTIVE_ONGOING'
  };

  res.json({ success: true, message: 'DEFCON-1 Tehdit Simülasyonu', attack: testAttack });
});

export default app;
