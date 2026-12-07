import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { fetchAllNews } from '../server/sources/newsFetcher.js';
import { getCyberThreatData } from '../server/sources/cyberThreatFetcher.js';
import { fetchAllServiceStatuses } from '../server/sources/serviceStatusFetcher.js';
import { fetchAllIspStatuses } from '../server/sources/ispStatusFetcher.js';
import { selfHealingEngine } from '../server/services/selfHealingService.js';
import { getFullTelemetrySnapshot, performSafeOsintLookup } from '../server/services/telemetryService.js';

const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(cors());
app.use(express.json());

app.get('/api/status', async (req, res) => {
  try {
    const force = req.query.refresh === 'true';
    const snapshot = await getFullTelemetrySnapshot(force);
    res.json(snapshot);
  } catch (err) {
    console.error('Error in /api/status:', err);
    res.status(503).json({
      error: err.message || 'Telemetri servisi geçici olarak yanıt vermiyor',
      meta: {
        appName: 'EVHAM // Cyber & Outage Terminal',
        defconLevel: 5,
        defconReasons: ['API hatası — canlı ölçüm alınamadı'],
        serverTime: new Date().toISOString(),
        fetchedAt: null,
        isError: true,
        activeIncidentCount: 0,
        healthySourcesCount: 0,
        totalSourcesCount: selfHealingEngine.getAllSources().length
      }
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
      const checkRes = await axios.get(url, {
        timeout: 5000,
        headers: { 'User-Agent': 'EVHAM-HealthCheck/2.0' },
        validateStatus: () => true
      });
      if (checkRes.status >= 500) throw new Error(`HTTP ${checkRes.status}`);
      return true;
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/tools/lookup', async (req, res) => {
  try {
    const result = await performSafeOsintLookup({
      type: req.query.type,
      query: req.query.q,
      clientIp: req.headers['x-forwarded-for'] || req.ip || 'vercel'
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, error: err.message });
  }
});

app.post('/api/simulate-threat', async (req, res) => {
  const testAttack = {
    id: `SIM-ATK-${Date.now()}`,
    timestamp: new Date().toISOString(),
    originCountry: 'Darknet Botnet (Simülasyon)',
    originCode: 'XX',
    originFlag: '🏴‍☠️',
    targetCountry: 'Türkiye (Ulusal DNS & Finans)',
    targetCode: 'TR',
    targetFlag: '🇹🇷',
    isTurkishTarget: true,
    isSimulated: true,
    vector: 'Massive Volumetric Multi-Vector SYN/UDP Flood',
    targetSector: 'Kritik Telekom & Finans Omurgası',
    peakBandwidth: '1.42 Tbps (TEST SİMÜLASYONU)',
    packetRate: '320.5 Mpps',
    severity: 'DEFCON-1',
    severityLabel: 'KRİTİK HACİM (TEST)',
    status: 'ACTIVE_ONGOING'
  };

  res.json({ success: true, message: 'DEFCON-1 Tehdit Simülasyonu', attack: testAttack });
});

export default app;
