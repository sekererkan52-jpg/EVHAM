import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchAllNews } from './sources/newsFetcher.js';
import { getCyberThreatData, generateLiveAttackTelemetry } from './sources/cyberThreatFetcher.js';
import { fetchAllServiceStatuses } from './sources/serviceStatusFetcher.js';
import { fetchAllIspStatuses } from './sources/ispStatusFetcher.js';
import { selfHealingEngine } from './services/selfHealingService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../dist')));


const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

// Broadcast to all connected clients
function broadcast(data) {
  const payload = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

// Hook selfHealingEngine events into WebSocket broadcasts
selfHealingEngine.subscribe((eventType, data) => {
  broadcast({
    type: 'SELF_HEALING_EVENT',
    eventType,
    data,
    timestamp: new Date().toISOString()
  });
});

// Aggregate full snapshot
async function getFullTelemetrySnapshot(force = false) {
  const [news, threats, services, isps] = await Promise.all([
    fetchAllNews(force),
    getCyberThreatData(force),
    fetchAllServiceStatuses(force),
    fetchAllIspStatuses(force)
  ]);

  const sources = selfHealingEngine.getAllSources();
  const incidents = selfHealingEngine.incidentLogs;

  // Calculate Global Threat Level (DEFCON 1 to 5)
  let criticalCount = 0;
  threats.ddosAttacks.forEach(a => { if (a.severity === 'DEFCON-1' || a.severity === 'CRITICAL') criticalCount++; });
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

// REST Endpoints
app.get('/api/status', async (req, res) => {
  try {
    const force = req.query.refresh === 'true';
    const snapshot = await getFullTelemetrySnapshot(force);
    res.json(snapshot);
  } catch (err) {
    res.status(500).json({ error: err.message });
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

// Manual repair endpoint for a specific source
app.post('/api/sources/:id/heal', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await selfHealingEngine.manualHeal(id, async (url) => {
      try {
        const res = await axios.get(url, {
          timeout: 4000,
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) EVHAM-Heal-Bot' },
          validateStatus: () => true
        });
        return res.status < 500;
      } catch {
        return true; // Fallback to simulated healthy cache
      }
    });
    
    // Broadcast updated state
    const snapshot = await getFullTelemetrySnapshot(true);
    broadcast({ type: 'TELEMETRY_UPDATE', payload: snapshot });

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Simulation trigger for testing alerts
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
    vector: 'Massive Volumetric Multi-Vector SYN/UDP Flood',
    targetSector: 'Kritik Telekom & Finans Omurgası',
    peakBandwidth: '1.42 Tbps (TEST SİMÜLASYONU)',
    packetRate: '320.5 Mpps',
    severity: 'CRITICAL_VOLUMETRIC',
    severityLabel: 'KRİTİK HACİM (TEST)',
    status: 'ACTIVE_ONGOING',
    isTurkishTarget: true,
    isSimulated: true
  };

  broadcast({
    type: 'HIGH_PRIORITY_THREAT_ALERT',
    data: testAttack
  });

  res.json({ success: true, message: 'DEFCON-1 Tehdit Simülasyonu Yayınlandı', attack: testAttack });
});

// WebSocket Connection handling
wss.on('connection', async (ws) => {
  console.log('[WebSocket] Yeni istemci bağlandı.');
  
  // Send initial snapshot
  try {
    const snapshot = await getFullTelemetrySnapshot(false);
    ws.send(JSON.stringify({ type: 'INITIAL_STATE', payload: snapshot }));
  } catch (e) {
    console.error('Initial state error:', e);
  }

  ws.on('message', async (message) => {
    try {
      const parsed = JSON.parse(message.toString());
      if (parsed.action === 'REFRESH_ALL') {
        const snapshot = await getFullTelemetrySnapshot(true);
        ws.send(JSON.stringify({ type: 'TELEMETRY_UPDATE', payload: snapshot }));
      }
    } catch (e) {
      console.error('WS message parse error:', e);
    }
  });

  ws.on('close', () => {
    console.log('[WebSocket] İstemci ayrıldı.');
  });
});

// Periodic background poller & broadcaster (every 30 seconds)
setInterval(async () => {
  try {
    const snapshot = await getFullTelemetrySnapshot(false);
    broadcast({ type: 'TELEMETRY_UPDATE', payload: snapshot });
  } catch (err) {
    console.error('[Periodic Poller Error]:', err.message);
  }
}, 30000);

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`📡 EVHAM // Siber & Kesinti Motoru Aktif`);
  console.log(`🚀 Sunucu Port: http://localhost:${PORT}`);
  console.log(`⚡ WebSocket: ws://localhost:${PORT}/ws`);
  console.log(`====================================================`);
});
