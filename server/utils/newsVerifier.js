/**
 * EVHAM News Verification, Relevance Filtering & Cross-Source Corroboration Engine
 *
 * Responsibilities:
 *  1. Strict cyber-relevance scoring for general tech/community feeds (eliminating non-security noise)
 *  2. Deterministic URL/homepage checking and UTC timestamp validation
 *  3. Cross-source deduplication & corroboration (matching shared CVE IDs or high title similarity across distinct domains)
 *  4. Transparent credibility scoring & verification status modeling (separate from confidence percentage)
 */

export const SOURCE_TIERS = {
  TIER_1_CERT: {
    id: 'TIER_1_CERT',
    label: 'RESMİ CERT',
    baseScore: 93,
    rank: 4
  },
  TIER_1_RESEARCH: {
    id: 'TIER_1_RESEARCH',
    label: 'TEHDİT LAB',
    baseScore: 88,
    rank: 3
  },
  TIER_2_SPECIALIST: {
    id: 'TIER_2_SPECIALIST',
    label: 'UZMAN MEDYA',
    baseScore: 78,
    rank: 2
  },
  TIER_3_COMMUNITY: {
    id: 'TIER_3_COMMUNITY',
    label: 'TOPLULUK',
    baseScore: 60,
    rank: 1
  }
};

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'for', 'of', 'to', 'in', 'on', 'at', 'by', 'with', 'from',
  'is', 'are', 'was', 'were', 'be', 'been', 'being', 'has', 'have', 'had', 'as', 'that',
  'this', 'it', 'its', 'new', 'now', 'over', 'after', 'into', 'via', 'about', 'against',
  've', 'ile', 'bir', 'için', 'icin', 'olan', 'bu', 'da', 'de', 'ki', 'mi', 'mı', 'ne',
  'how', 'why', 'what', 'more', 'most', 'your', 'their', 'our', 'will', 'can', 'says', 'warns'
]);

// High-precision security terms that strongly indicate a real cyber/infosec item
const STRONG_CYBER_TERMS = [
  'cve-20', 'zero-day', '0-day', 'ransomware', 'malware', 'phishing', 'infostealer',
  'botnet', 'ddos', 'backdoor', 'trojan', 'spyware', 'rootkit', 'keylogger', 'wiper',
  'data breach', 'credential stuffing', 'supply chain attack', 'remote code execution',
  'privilege escalation', 'sql injection', 'xss', 'ssrf', 'csrf', 'buffer overflow',
  'use-after-free', 'authentication bypass', 'auth bypass', 'command injection',
  'threat actor', 'apt28', 'apt29', 'lazarus', 'lockbit', 'clop', 'akira', 'blackcat',
  'cisa', 'usom', 'ncsc', 'cert-eu', 'nist nvd', 'kev', 'cyberattack', 'cyber attack',
  'cybersecurity', 'exploit', 'exploited', 'vulnerability', 'vulnerabilities',
  'dark web', 'darknet', 'extortion', 'exfiltrat', 'compromised', 'intrusion',
  'siber saldırı', 'fidye yazılımı', 'veri sızıntısı', 'güvenlik açığı', 'sıfır-gün',
  'zararlı yazılım', 'oltalama', 'zafiyet'
];

// Secondary terms: only valid when combined with another security term
const WEAK_CYBER_TERMS = [
  'security', 'hack', 'hacked', 'hacker', 'breach', 'leak', 'patch', 'flaw',
  'firewall', 'encryption', 'vpn', 'kernel', 'advisory', 'critical', 'outage',
  'turkey', 'türkiye', 'telecom', 'dns', 'bgp'
];

// Noise / non-cyber exclusion patterns (especially important for HN & Ars Technica)
const NOISE_EXCLUSIONS = [
  'adblock', 'anti-adblock', 'youtube ad', 'sponsor', 'webinar', 'podcast',
  'ketone', 'wearable', 'glucose', 'diabetes', 'calorie', 'weight loss',
  'telescope', 'spacex launch', 'astronomy', 'exoplanet', 'climate change',
  'electric vehicle review', 'car review', 'movie review', 'box office',
  'album review', 'recipe', 'fitness tracker', 'smartwatch review',
  'nintendo switch', 'playstation', 'xbox', 'graphics card', 'unboxing',
  'smart glasses', 'cooking', 'solar flare', 'deal alert', 'discount'
];

export function extractCveIds(text = '') {
  const matches = String(text).match(/CVE-\d{4}-\d{4,7}/gi);
  if (!matches) return [];
  return [...new Set(matches.map((m) => m.toUpperCase()))];
}

export function extractDomain(url = '') {
  try {
    return new URL(url).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

export function isHomepageOnlyUrl(url = '') {
  if (!url) return true;
  try {
    const u = new URL(url);
    const path = (u.pathname || '').replace(/\/+$/, '');
    return path.length === 0 && !u.search;
  } catch {
    return true;
  }
}

export function normalizeUtcDate(rawDate) {
  if (!rawDate) return { iso: new Date().toISOString(), isDateValid: false };
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) {
    return { iso: new Date().toISOString(), isDateValid: false };
  }
  // Guard against malformed future dates (> 24h in the future)
  const now = Date.now();
  if (d.getTime() > now + 86400000) {
    return { iso: new Date(now).toISOString(), isDateValid: false };
  }
  return { iso: d.toISOString(), isDateValid: true };
}

/**
 * Evaluates whether an article is genuinely cyber-security relevant.
 * Dedicated cyber sources (Tier 1 & Tier 2) only filter out obvious ads/noise;
 * general community feeds (Tier 3) require strong security signals.
 */
export function isStrictlyCyberRelevant(title = '', snippet = '', sourceTier = 'TIER_2_SPECIALIST') {
  const text = `${title} ${snippet}`.toLowerCase();

  if (NOISE_EXCLUSIONS.some((kw) => text.includes(kw))) {
    return false;
  }

  // Dedicated CERT / Threat Lab / Specialist cyber outlets are inherently relevant
  if (sourceTier === 'TIER_1_CERT' || sourceTier === 'TIER_1_RESEARCH' || sourceTier === 'TIER_2_SPECIALIST') {
    return title.trim().length >= 10;
  }

  // Community / general tech feeds (HN, Ars Technica): strict filtering
  const strongHits = STRONG_CYBER_TERMS.filter((kw) => text.includes(kw)).length;
  if (strongHits >= 1) return true;

  const weakHits = WEAK_CYBER_TERMS.filter((kw) => text.includes(kw)).length;
  return weakHits >= 2;
}

function tokenizeTitle(title = '') {
  return String(title)
    .toLowerCase()
    .replace(/[^a-z0-9çğıöşü\s-]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function jaccardSimilarity(tokensA, tokensB) {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function areSameStory(a, b) {
  // 1. Exact normalized link match
  if (a.link && b.link && a.link.replace(/\/+$/, '') === b.link.replace(/\/+$/, '')) {
    return true;
  }
  // 2. Shared CVE ID within 7 days
  if (a._cves.length > 0 && b._cves.length > 0) {
    const sharedCve = a._cves.some((c) => b._cves.includes(c));
    if (sharedCve) {
      const timeDiff = Math.abs(new Date(a.pubDate).getTime() - new Date(b.pubDate).getTime());
      if (timeDiff < 7 * 86400000) return true;
    }
  }
  // 3. High title token overlap (Jaccard >= 0.48)
  const sim = jaccardSimilarity(a._tokens, b._tokens);
  if (sim >= 0.48) return true;

  // 4. Strong shared rare keywords (>= 4 meaningful shared words)
  if (a._tokens.length >= 4 && b._tokens.length >= 4) {
    const setB = new Set(b._tokens);
    let shared = 0;
    for (const t of new Set(a._tokens)) {
      if (t.length >= 5 && setB.has(t)) shared++;
    }
    if (shared >= 4) return true;
  }

  return false;
}

/**
 * Deduplicates news across sources, merges corroborating outlets,
 * and computes transparent credibility scores + verification status.
 */
export function deduplicateAndScoreNews(rawItems = []) {
  const prepared = rawItems.map((item) => {
    const tierInfo = SOURCE_TIERS[item.sourceTier] || SOURCE_TIERS.TIER_2_SPECIALIST;
    const cves = extractCveIds(`${item.title} ${item.snippet}`);
    const domain = extractDomain(item.link) || item.sourceId || item.source;
    const linkIsHomepage = isHomepageOnlyUrl(item.link);
    return {
      ...item,
      sourceTier: tierInfo.id,
      sourceTierLabel: tierInfo.label,
      _tierRank: tierInfo.rank,
      _baseScore: tierInfo.baseScore,
      _domain: domain,
      _cves: cves,
      _tokens: tokenizeTitle(item.title),
      linkIsHomepage
    };
  });

  // Sort by highest source tier first, then newest pubDate so the most authoritative record leads each cluster
  prepared.sort((a, b) => {
    if (b._tierRank !== a._tierRank) return b._tierRank - a._tierRank;
    return new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime();
  });

  const clusters = [];

  for (const item of prepared) {
    let matchedCluster = null;
    for (const cluster of clusters) {
      if (areSameStory(cluster.primary, item)) {
        matchedCluster = cluster;
        break;
      }
    }

    if (!matchedCluster) {
      clusters.push({
        primary: item,
        domains: new Set([item._domain]),
        corroboratingSources: [
          {
            source: item.source,
            sourceTier: item.sourceTier,
            sourceTierLabel: item.sourceTierLabel,
            link: item.link,
            pubDate: item.pubDate
          }
        ]
      });
    } else {
      // Only count as an independent corroboration if it comes from a distinct source/domain
      if (!matchedCluster.domains.has(item._domain)) {
        matchedCluster.domains.add(item._domain);
        matchedCluster.corroboratingSources.push({
          source: item.source,
          sourceTier: item.sourceTier,
          sourceTierLabel: item.sourceTierLabel,
          link: item.link,
          pubDate: item.pubDate
        });
        // Merge tags & CVEs
        matchedCluster.primary.tags = [...new Set([...(matchedCluster.primary.tags || []), ...(item.tags || [])])];
        matchedCluster.primary._cves = [...new Set([...matchedCluster.primary._cves, ...item._cves])];
        matchedCluster.primary.severity = Math.max(matchedCluster.primary.severity || 1, item.severity || 1);
        if (item.isTurkishEntity) matchedCluster.primary.isTurkishEntity = true;
      }
    }
  }

  const now = Date.now();

  return clusters.map(({ primary, corroboratingSources }) => {
    const independentCount = corroboratingSources.length;
    const ageDays = (now - new Date(primary.pubDate).getTime()) / 86400000;

    // Transparent, auditable credibility formula
    let credibilityScore = primary._baseScore;
    if (independentCount > 1) {
      credibilityScore += Math.min((independentCount - 1) * 6, 15);
    }
    if (primary._cves.length > 0) {
      credibilityScore += 4;
    }
    if (primary.linkIsHomepage) {
      credibilityScore -= 15;
    }
    if (ageDays > 14) {
      credibilityScore -= 8;
    }
    credibilityScore = Math.max(30, Math.min(99, Math.round(credibilityScore)));

    // Separate verification status from numeric credibility score
    let verificationStatus = 'TEK_KAYNAK';
    let verificationLabel = 'Tek Kaynak';
    if (primary.sourceTier === 'TIER_1_CERT') {
      verificationStatus = 'RESMİ_DUYURU';
      verificationLabel = independentCount > 1 ? `Resmi CERT + ${independentCount - 1} Teyit` : 'Resmi CERT Duyurusu';
    } else if (independentCount >= 2) {
      verificationStatus = 'ÇOKLU_TEYİT';
      verificationLabel = `${independentCount} Bağımsız Kaynak`;
    } else if (primary.sourceTier === 'TIER_1_RESEARCH') {
      verificationStatus = 'LAB_ANALİZ';
      verificationLabel = 'Tehdit Araştırma Labı';
    } else if (primary.sourceTier === 'TIER_2_SPECIALIST') {
      verificationStatus = 'UZMAN_KAYNAK';
      verificationLabel = 'Uzman Siber Medya';
    } else {
      verificationStatus = 'TOPLULUK_İHBAR';
      verificationLabel = 'Topluluk / Tek Kaynak';
    }

    const { _tierRank, _baseScore, _domain, _cves, _tokens, ...clean } = primary;

    return {
      ...clean,
      relatedCves: _cves,
      credibilityScore,
      verificationStatus,
      verificationLabel,
      corroborationCount: independentCount,
      corroboratingSources
    };
  });
}
