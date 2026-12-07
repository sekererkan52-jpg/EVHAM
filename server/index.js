import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { fetchAllNews } from './sources/newsFetcher.js';
import { getCyberThreatData } from './sources/cyberThreatFetcher.js';
import { fetchAllServiceStatuses } from './sources/serviceStatusFetcher.js';
import { fetchAllIspStatuses } from './sources/ispStatusFetcher.js';
import { selfHealingEngine } from './services/selfHealingService.js';
import { getFullTelemetrySnapshot, performSafeOsintLookup } from './services/telemetryService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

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

// REST Endpoints (shared snapshot engine with api/index.js)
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
      const checkRes = await axios.get(url, {
        timeout: 5000,
        headers: { 'User-Agent': 'EVHAM-HealthCheck/2.0' },
        validateStatus: () => true
      });
      if (checkRes.status >= 500) {
        throw new Error(`HTTP ${checkRes.status}`);
      }
      return true;
    });
    
    // Broadcast updated state
    const snapshot = await getFullTelemetrySnapshot(true);
    broadcast({ type: 'TELEMETRY_UPDATE', payload: snapshot });

    res.json(result);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Safe OSINT lookup endpoint (RIPEstat ASN & RDAP WHOIS, SSRF-protected + rate limited)
app.get('/api/tools/lookup', async (req, res) => {
  try {
    const result = await performSafeOsintLookup({
      type: req.query.type,
      query: req.query.q,
      clientIp: req.ip || req.socket?.remoteAddress || 'local'
    });
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(err.statusCode || 500).json({ success: false, error: err.message });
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
