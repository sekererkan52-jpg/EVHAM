import axios from 'axios';
import { fetchAllNews } from '../sources/newsFetcher.js';
import { getCyberThreatData } from '../sources/cyberThreatFetcher.js';
import { fetchAllServiceStatuses } from '../sources/serviceStatusFetcher.js';
import { fetchAllIspStatuses } from '../sources/ispStatusFetcher.js';
import { selfHealingEngine } from './selfHealingService.js';

let inFlightSnapshot = null;
let lastSuccessfulSnapshot = null;

/**
 * Single centralized DEFCON calculator with explicit, auditable reasons.
 * Simulated/demo records are reported separately and do NOT falsely escalate
 * production DEFCON to Level 1 unless explicitly triggered by a test simulation.
 */
export function calculateDefcon({ threats, services, isps }) {
  const reasons = [];
  let score = 0;

  const ddosAttacks = Array.isArray(threats?.ddosAttacks) ? threats.ddosAttacks : [];
  const leakReports = Array.isArray(threats?.leakReports) ? threats.leakReports : [];
  const cves = Array.isArray(threats?.cves) ? threats.cves : [];

  const realCriticalAttacks = ddosAttacks.filter(
    (a) => !a.isSimulated && (a.severity === 'DEFCON-1' || a.severity === 'CRITICAL_VOLUMETRIC' || a.severity === 'CRITICAL')
  );
  const simCriticalAttacks = ddosAttacks.filter(
    (a) => a.isSimulated && (a.severity === 'DEFCON-1' || a.severity === 'CRITICAL_VOLUMETRIC')
  );

  if (realCriticalAttacks.length > 0) {
    score += realCriticalAttacks.length * 2;
    reasons.push(`${realCriticalAttacks.length} yüksek hacimli doğrulanmış DDoS sinyali`);
  }

  const majorOutages = (services || []).filter((s) => s.status === 'MAJOR_OUTAGE' || s.status === 'UNREACHABLE');
  const degradedServices = (services || []).filter((s) => s.status === 'DEGRADED');
  if (majorOutages.length > 0) {
    score += majorOutages.length * 2;
    reasons.push(`${majorOutages.length} küresel bulut/servis kesintisi (${majorOutages.map((s) => s.name).join(', ')})`);
  }
  if (degradedServices.length > 0) {
    score += degradedServices.length;
    reasons.push(`${degradedServices.length} bulut servisinde performans düşüşü`);
  }

  const disruptedIsps = (isps || []).filter(
    (i) => !i.isSimulated && (i.status === 'MAJOR_OUTAGE' || i.status === 'PARTIAL_OUTAGE')
  );
  if (disruptedIsps.length > 0) {
    score += disruptedIsps.length * 2;
    reasons.push(`${disruptedIsps.length} İSS omurgasında kesinti`);
  }

  const activeCves = cves.filter((c) => !c.isFallbackCache && parseFloat(c.score ?? c.cvssScore ?? 0) >= 9.0);
  if (activeCves.length >= 3) {
    score += 1;
    reasons.push(`${activeCves.length} kritik (CVSS 9.0+) CVE kaydı takipte`);
  }

  if (simCriticalAttacks.length > 0 && reasons.length === 0) {
    reasons.push(`Yalnızca simülasyon/demo telemetrisi aktif (${simCriticalAttacks.length} simüle vektör)`);
  }

  const nonDemoCriticalLeaks = leakReports.filter((l) => !l.isDemo && (l.severity === 'KRİTİK' || l.severity === 'CRITICAL'));
  if (nonDemoCriticalLeaks.length > 0) {
    score += 1;
    reasons.push(`${nonDemoCriticalLeaks.length} kritik sızıntı ihbarı incelemede`);
  }

  let defcon = 5;
  if (score >= 6) defcon = 1;
  else if (score >= 4) defcon = 2;
  else if (score >= 2) defcon = 3;
  else if (score >= 1) defcon = 4;

  if (reasons.length === 0) {
    reasons.push('Doğrulanmış kritik kesinti veya doğrulanmış aktif saldırı bulunmuyor');
  }

  return {
    defconLevel: defcon,
    activeIncidentCount: majorOutages.length + degradedServices.length + disruptedIsps.length + realCriticalAttacks.length,
    defconReasons: reasons
  };
}

/**
 * Shared snapshot builder used by both Express (server/index.js) and Vercel (api/index.js).
 * Deduplicates concurrent requests so overlapping polls never hammer upstream APIs.
 */
export async function getFullTelemetrySnapshot(force = false) {
  if (!force && inFlightSnapshot) {
    return inFlightSnapshot;
  }

  const task = (async () => {
    const [newsRes, threatsRes, servicesRes, ispsRes] = await Promise.allSettled([
      fetchAllNews(force),
      getCyberThreatData(force),
      fetchAllServiceStatuses(force),
      fetchAllIspStatuses(force)
    ]);

    const news = newsRes.status === 'fulfilled' && Array.isArray(newsRes.value)
      ? newsRes.value
      : (lastSuccessfulSnapshot?.news || []);

    const threats = threatsRes.status === 'fulfilled' && threatsRes.value
      ? threatsRes.value
      : (lastSuccessfulSnapshot?.cyberThreats || { ddosAttacks: [], cves: [], cisaAdvisories: [], leakReports: [] });

    const services = servicesRes.status === 'fulfilled' && Array.isArray(servicesRes.value)
      ? servicesRes.value
      : (lastSuccessfulSnapshot?.globalServices || []);

    const isps = ispsRes.status === 'fulfilled' && Array.isArray(ispsRes.value)
      ? ispsRes.value
      : (lastSuccessfulSnapshot?.ispStatuses || []);

    const sources = selfHealingEngine.getAllSources();
    const incidents = selfHealingEngine.incidentLogs;
    const fetchedAt = new Date().toISOString();

    const { defconLevel, activeIncidentCount, defconReasons } = calculateDefcon({
      threats,
      services,
      isps
    });

    const snapshot = {
      meta: {
        appName: 'EVHAM // Cyber & Outage Terminal',
        defconLevel,
        defconReasons,
        serverTime: fetchedAt,
        fetchedAt,
        isInitialSeed: false,
        activeIncidentCount,
        healthySourcesCount: sources.filter((s) => s.status === 'HEALTHY').length,
        totalSourcesCount: sources.length
      },
      news,
      cyberThreats: threats,
      globalServices: services,
      ispStatuses: isps,
      sourcesHealth: sources,
      incidentLogs: incidents
    };

    lastSuccessfulSnapshot = snapshot;
    return snapshot;
  })();

  inFlightSnapshot = task;
  try {
    return await task;
  } finally {
    if (inFlightSnapshot === task) {
      inFlightSnapshot = null;
    }
  }
}

// Simple in-memory rate limiter for /api/tools/lookup (per IP, 20 req / min)
const lookupRateMap = new Map();
function checkLookupRateLimit(ip) {
  const now = Date.now();
  const windowMs = 60000;
  const entry = lookupRateMap.get(ip) || [];
  const recent = entry.filter((t) => now - t < windowMs);
  if (recent.length >= 20) return false;
  recent.push(now);
  lookupRateMap.set(ip, recent);
  return true;
}

// Strict validation to prevent SSRF / command injection
const DOMAIN_REGEX = /^(?!-)[a-zA-Z0-9-]{1,63}(?<!-)(\.[a-zA-Z0-9-]{1,63})+$/;
const ASN_REGEX = /^(?:AS)?(\d{1,10})$/i;

/**
 * Safe, SSRF-protected live OSINT lookup using public RDAP and RIPEstat APIs.
 */
export async function performSafeOsintLookup({ type, query, clientIp = 'local' }) {
  if (!checkLookupRateLimit(clientIp)) {
    const err = new Error('İstek limiti aşıldı. Lütfen 1 dakika içinde tekrar deneyin.');
    err.statusCode = 429;
    throw err;
  }

  const cleanQuery = String(query || '').trim();
  if (!cleanQuery || cleanQuery.length > 120) {
    const err = new Error('Geçersiz sorgu parametresi.');
    err.statusCode = 400;
    throw err;
  }

  if (type === 'asn') {
    const match = cleanQuery.match(ASN_REGEX);
    if (!match) {
      const err = new Error('Geçerli bir ASN girin (örn: AS9121 veya 9121).');
      err.statusCode = 400;
      throw err;
    }
    const asnNum = match[1];
    const [overviewRes, routingRes] = await Promise.allSettled([
      axios.get(`https://stat.ripe.net/data/as-overview/data.json?resource=AS${asnNum}&sourceapp=evham`, { timeout: 7000 }),
      axios.get(`https://stat.ripe.net/data/routing-status/data.json?resource=AS${asnNum}&sourceapp=evham`, { timeout: 9000 })
    ]);

    const overview = overviewRes.status === 'fulfilled' ? overviewRes.value.data?.data : null;
    const routing = routingRes.status === 'fulfilled' ? routingRes.value.data?.data : null;

    if (!overview && !routing) {
      const err = new Error('RIPEstat API yanıt vermedi.');
      err.statusCode = 502;
      throw err;
    }

    return {
      source: 'RIPEstat Live API',
      sourceUrl: `https://stat.ripe.net/AS${asnNum}`,
      asn: `AS${asnNum}`,
      holder: overview?.holder || 'Bilinmiyor',
      announced: overview?.announced ?? null,
      block: overview?.block?.desc || null,
      v4Prefixes: routing?.announced_space?.v4?.prefixes ?? null,
      v6Prefixes: routing?.announced_space?.v6?.prefixes ?? null,
      risPeersSeeingV4: routing?.visibility?.v4?.ris_peers_seeing ?? null,
      risPeersTotalV4: routing?.visibility?.v4?.total_ris_peers ?? null,
      neighbours: routing?.observed_neighbours ?? null,
      fetchedAt: new Date().toISOString()
    };
  }

  if (type === 'whois') {
    const domain = cleanQuery.toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
    if (!DOMAIN_REGEX.test(domain) || domain.endsWith('.local') || domain.endsWith('.internal')) {
      const err = new Error('Geçerli bir genel alan adı girin (örn: github.com, cloudflare.com).');
      err.statusCode = 400;
      throw err;
    }

    const res = await axios.get(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
      timeout: 8000,
      headers: { Accept: 'application/rdap+json, application/json' }
    });
    const d = res.data || {};
    const nameservers = (d.nameservers || []).map((ns) => ns.ldhName).filter(Boolean).slice(0, 6);
    const statuses = Array.isArray(d.status) ? d.status.slice(0, 6) : [];
    const events = {};
    (d.events || []).forEach((ev) => {
      if (ev.eventAction && ev.eventDate) events[ev.eventAction] = ev.eventDate;
    });

    let registrar = 'Bilinmiyor';
    const regEntity = (d.entities || []).find((e) => Array.isArray(e.roles) && e.roles.includes('registrar'));
    if (regEntity?.vcardArray?.[1]) {
      const fn = regEntity.vcardArray[1].find((v) => v[0] === 'fn');
      if (fn?.[3]) registrar = fn[3];
    }

    return {
      source: 'RDAP (Registration Data Access Protocol)',
      sourceUrl: `https://rdap.org/domain/${encodeURIComponent(domain)}`,
      domain: d.ldhName || domain,
      registrar,
      statuses,
      nameservers,
      registrationDate: events.registration || null,
      expirationDate: events.expiration || null,
      lastChanged: events['last changed'] || null,
      fetchedAt: new Date().toISOString()
    };
  }

  const err = new Error('Desteklenmeyen sorgu tipi (asn veya whois kullanın).');
  err.statusCode = 400;
  throw err;
}
