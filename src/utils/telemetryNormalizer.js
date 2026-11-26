/**
 * EVHAM Frontend Telemetry Normalizer & Shared Formatters
 * Ensures every API response (including partial, null, or malformed payloads)
 * conforms to a safe, predictable schema before reaching any UI component.
 */

export function safeStr(val, fallback = '') {
  if (val === undefined || val === null) return fallback;
  return String(val);
}

export function extractAsnNumber(isp) {
  const raw = isp?.asNumber ?? isp?.asn ?? '';
  return String(raw).replace(/^AS[-]?/i, '').trim();
}

export function formatIstanbulTime(isoOrDate) {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('tr-TR', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

export function formatIstanbulDateTime(isoOrDate) {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('tr-TR', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Matches ISP objects regardless of whether they came from initialTelemetry
 * (e.g. 'turk-telekom') or backend ispStatusFetcher (e.g. 'isp_tt', 'AS9121').
 */
export function findIspByKey(isps = [], { ids = [], asns = [], nameIncludes = '' } = {}) {
  if (!Array.isArray(isps)) return null;
  const lowerIds = ids.map((x) => x.toLowerCase());
  const cleanAsns = asns.map((x) => String(x).replace(/^AS/i, '').trim());
  const needle = nameIncludes.toLowerCase();

  return (
    isps.find((isp) => {
      if (!isp) return false;
      const id = String(isp.id || '').toLowerCase();
      if (lowerIds.includes(id)) return true;
      const asn = extractAsnNumber(isp);
      if (asn && cleanAsns.includes(asn)) return true;
      if (needle && String(isp.name || '').toLowerCase().includes(needle)) return true;
      return false;
    }) || null
  );
}

/**
 * Validates and normalizes raw /api/status or WebSocket payload.
 */
export function normalizeTelemetryPayload(raw, previousData = null) {
  if (!raw || typeof raw !== 'object') {
    return previousData;
  }

  const rawMeta = raw.meta && typeof raw.meta === 'object' ? raw.meta : {};
  const sourcesHealth = Array.isArray(raw.sourcesHealth) ? raw.sourcesHealth.filter(Boolean) : [];
  const globalServices = Array.isArray(raw.globalServices) ? raw.globalServices.filter(Boolean) : [];
  const ispStatuses = Array.isArray(raw.ispStatuses)
    ? raw.ispStatuses.filter(Boolean).map((isp, idx) => ({
        ...isp,
        id: isp.id || `isp-${idx}`,
        name: safeStr(isp.name, 'Bilinmeyen İSS'),
        asNumber: safeStr(isp.asNumber || isp.asn, 'ASN'),
        status: safeStr(isp.status, 'UNKNOWN'),
        avgLatencyMs: typeof isp.avgLatencyMs === 'number' ? isp.avgLatencyMs : null,
        anomalyScore: typeof isp.anomalyScore === 'number' ? isp.anomalyScore : 0,
        packetLossPercent: isp.packetLossPercent ?? 'Ölçüm yok'
      }))
    : [];

  const rawThreats = raw.cyberThreats && typeof raw.cyberThreats === 'object' ? raw.cyberThreats : {};
  const ddosAttacks = Array.isArray(rawThreats.ddosAttacks)
    ? rawThreats.ddosAttacks.filter(Boolean).map((atk, idx) => ({
        ...atk,
        id: atk.id || `ATK-${idx}`,
        originCountry: safeStr(atk.originCountry, 'Bilinmiyor'),
        targetCountry: safeStr(atk.targetCountry, 'Bilinmiyor'),
        vector: safeStr(atk.vector, 'Bilinmeyen Vektör'),
        peakBandwidth: safeStr(atk.peakBandwidth, 'Ölçüm yok'),
        packetRate: safeStr(atk.packetRate, 'Ölçüm yok'),
        severity: safeStr(atk.severity, 'HIGH'),
        timestamp: atk.timestamp || rawMeta.serverTime || new Date().toISOString()
      }))
    : [];

  const cves = Array.isArray(rawThreats.cves)
    ? rawThreats.cves.filter(Boolean).map((cve, idx) => ({
        ...cve,
        id: safeStr(cve.id, `CVE-UNKNOWN-${idx}`),
        title: safeStr(cve.title || cve.turkishTitle, 'Başlıksız CVE'),
        turkishTitle: safeStr(cve.turkishTitle || cve.title, 'Başlıksız CVE'),
        score: cve.score ?? cve.cvssScore ?? null,
        severity: safeStr(cve.severity, 'HIGH')
      }))
    : [];

  const leakReports = Array.isArray(rawThreats.leakReports) ? rawThreats.leakReports.filter(Boolean) : [];
  const cisaAdvisories = Array.isArray(rawThreats.cisaAdvisories) ? rawThreats.cisaAdvisories.filter(Boolean) : [];
  const news = Array.isArray(raw.news) ? raw.news.filter(Boolean) : [];
  const incidentLogs = Array.isArray(raw.incidentLogs) ? raw.incidentLogs.filter(Boolean) : [];

  const defconLevel = Number.isInteger(rawMeta.defconLevel) && rawMeta.defconLevel >= 1 && rawMeta.defconLevel <= 5
    ? rawMeta.defconLevel
    : 5;

  return {
    meta: {
      appName: safeStr(rawMeta.appName, 'EVHAM // Cyber & Outage Terminal'),
      defconLevel,
      defconReasons: Array.isArray(rawMeta.defconReasons) ? rawMeta.defconReasons : [],
      serverTime: rawMeta.serverTime || new Date().toISOString(),
      fetchedAt: rawMeta.fetchedAt || rawMeta.serverTime || new Date().toISOString(),
      isInitialSeed: Boolean(rawMeta.isInitialSeed),
      activeIncidentCount: Number.isFinite(rawMeta.activeIncidentCount) ? rawMeta.activeIncidentCount : 0,
      healthySourcesCount: Number.isFinite(rawMeta.healthySourcesCount)
        ? rawMeta.healthySourcesCount
        : sourcesHealth.filter((s) => s.status === 'HEALTHY').length,
      totalSourcesCount: Number.isFinite(rawMeta.totalSourcesCount)
        ? rawMeta.totalSourcesCount
        : sourcesHealth.length
    },
    news,
    cyberThreats: {
      ddosAttacks,
      cves,
      cisaAdvisories,
      leakReports
    },
    globalServices,
    ispStatuses,
    sourcesHealth,
    incidentLogs
  };
}
