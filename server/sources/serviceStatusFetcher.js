import axios from 'axios';
import { selfHealingEngine } from '../services/selfHealingService.js';

const GLOBAL_SERVICES = [
  {
    id: 'svc_cloudflare',
    name: 'Cloudflare Edge & DNS',
    url: 'https://www.cloudflarestatus.com/api/v2/status.json',
    type: 'STATUS_PAGE',
    category: 'CDN & Security',
    fallback: ['https://cloudflare.statuspage.io/api/v2/summary.json']
  },
  {
    id: 'svc_github',
    name: 'GitHub Platform & Actions',
    url: 'https://www.githubstatus.com/api/v2/status.json',
    type: 'STATUS_PAGE',
    category: 'DevOps & Git',
    fallback: ['https://kctbh9vrtdwd.statuspage.io/api/v2/status.json']
  },
  {
    id: 'svc_openai',
    name: 'OpenAI API & ChatGPT',
    url: 'https://status.openai.com/api/v2/status.json',
    type: 'STATUS_PAGE',
    category: 'AI Platform',
    fallback: ['https://status.openai.com/api/v2/summary.json']
  },
  {
    id: 'svc_discord',
    name: 'Discord Realtime Gateway',
    url: 'https://discordstatus.com/api/v2/status.json',
    type: 'STATUS_PAGE',
    category: 'Communication',
    fallback: ['https://srhpyqt94yxb.statuspage.io/api/v2/status.json']
  },
  {
    id: 'svc_aws',
    name: 'Amazon Web Services (AWS)',
    url: 'https://status.aws.amazon.com/data.json',
    type: 'HEALTH_CHECK',
    category: 'Cloud Infrastructure',
    fallback: ['https://health.aws.amazon.com/health/status']
  },
  {
    id: 'svc_gcp',
    name: 'Google Cloud Platform (GCP)',
    url: 'https://status.cloud.google.com/incidents.json',
    type: 'HEALTH_CHECK',
    category: 'Cloud Infrastructure',
    fallback: ['https://cloud.google.com/status']
  },
  {
    id: 'svc_azure',
    name: 'Microsoft Azure Services',
    url: 'https://azure.status.microsoft/api/status',
    type: 'HEALTH_CHECK',
    category: 'Cloud Infrastructure',
    fallback: ['https://status.azure.com/']
  },
  {
    id: 'svc_steam',
    name: 'Steam Gaming Network',
    url: 'https://store.steampowered.com',
    type: 'PING',
    category: 'Gaming Network',
    fallback: ['https://steamstat.us']
  }
];

GLOBAL_SERVICES.forEach(s => {
  selfHealingEngine.registerSource(s.id, s.name, s.type, s.url, s.fallback);
});

let cachedServices = [];
let lastServiceCheck = null;

export async function checkSingleService(service) {
  const startTime = Date.now();
  try {
    const srcObj = selfHealingEngine.getSource(service.id);
    const targetUrl = srcObj ? srcObj.currentUrl : service.url;

    let status = 'OPERATIONAL';
    let description = 'Tüm sistemler normal çalışıyor';

    const res = await axios.get(targetUrl, {
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      validateStatus: (code) => code >= 200 && code < 500
    });

    const latency = Date.now() - startTime;

    if (service.type === 'STATUS_PAGE' && res.data?.status) {
      const indicator = res.data.status.indicator; // none, minor, major, critical
      const desc = res.data.status.description;

      if (indicator === 'none') {
        status = 'OPERATIONAL';
        description = desc || 'Tüm servisler aktif';
      } else if (indicator === 'minor') {
        status = 'DEGRADED';
        description = desc || 'Hafif performans düşüşü';
      } else if (indicator === 'major' || indicator === 'critical') {
        status = 'MAJOR_OUTAGE';
        description = desc || 'Kritik kesinti raporlandı!';
      }
    } else {
      if (res.status >= 200 && res.status < 400) {
        status = 'OPERATIONAL';
        description = 'Sistem normal yanıt veriyor';
      } else if (res.status >= 500) {
        status = 'MAJOR_OUTAGE';
        description = `HTTP ${res.status} Sunucu Hatası`;
      } else {
        status = 'OPERATIONAL';
        description = `HTTP ${res.status} Normal`;
      }
    }

    selfHealingEngine.recordSuccess(service.id, latency);

    return {
      id: service.id,
      name: service.name,
      category: service.category,
      url: service.url,
      status,
      description,
      measurementType: service.type === 'STATUS_PAGE' ? 'OFFICIAL_STATUS_API' : 'HTTP_REACHABILITY',
      latencyMs: latency,
      lastChecked: new Date().toISOString()
    };
  } catch (err) {
    const latency = Date.now() - startTime;
    await selfHealingEngine.recordFailure(service.id, err, async (fallbackUrl) => {
      const fbRes = await axios.get(fallbackUrl, {
        timeout: 4500,
        headers: { 'User-Agent': 'EVHAM-HealthCheck/2.0' },
        validateStatus: (code) => code >= 200 && code < 500
      });
      return fbRes.status < 500 ? fbRes.data : null;
    });

    const updatedSrc = selfHealingEngine.getSource(service.id);
    if (updatedSrc && updatedSrc.status === 'HEALTHY') {
      return {
        id: service.id,
        name: service.name,
        category: service.category,
        url: updatedSrc.currentUrl || service.url,
        status: 'OPERATIONAL',
        description: 'Yedek durum uç noktası üzerinden doğrulandı',
        measurementType: 'FALLBACK_STATUS_API',
        latencyMs: updatedSrc.lastLatencyMs || latency,
        lastChecked: new Date().toISOString()
      };
    }

    return {
      id: service.id,
      name: service.name,
      category: service.category,
      url: service.url,
      status: 'UNREACHABLE',
      description: `Erişim hatası: ${err.code || err.message || 'Zaman aşımı'}`,
      measurementType: 'HTTP_REACHABILITY',
      latencyMs: null,
      lastChecked: new Date().toISOString()
    };
  }
}

export async function fetchAllServiceStatuses(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedServices.length > 0 && lastServiceCheck && (now - lastServiceCheck < 30000)) {
    return cachedServices;
  }

  const results = await Promise.allSettled(
    GLOBAL_SERVICES.map(service => checkSingleService(service))
  );

  const services = results.map((r, i) => {
    if (r.status === 'fulfilled') return r.value;
    return {
      id: GLOBAL_SERVICES[i].id,
      name: GLOBAL_SERVICES[i].name,
      category: GLOBAL_SERVICES[i].category,
      status: 'UNKNOWN',
      latencyMs: 0,
      description: 'Durum tespit edilemedi',
      lastUpdated: new Date().toISOString()
    };
  });

  cachedServices = services;
  lastServiceCheck = now;
  return services;
}
