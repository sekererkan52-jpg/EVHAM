import Parser from 'rss-parser';
import axios from 'axios';
import { selfHealingEngine } from '../services/selfHealingService.js';

const parser = new Parser({
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  },
  timeout: 10000
});

const NEWS_SOURCES = [
  {
    id: 'src_thn',
    name: 'The Hacker News',
    type: 'RSS',
    url: 'https://feeds.feedburner.com/TheHackersNews',
    fallback: ['https://thehackernews.com/feeds/posts/default?alt=rss']
  },
  {
    id: 'src_bleeping',
    name: 'BleepingComputer',
    type: 'RSS',
    url: 'https://feeds.feedburner.com/BleepingComputer',
    fallback: ['https://www.bleepingcomputer.com/feed/']
  },
  {
    id: 'src_darkreading',
    name: 'Dark Reading',
    type: 'RSS',
    url: 'https://www.darkreading.com/rss.xml',
    fallback: ['https://www.darkreading.com/rss_simple.asp']
  },
  {
    id: 'src_arstechnica',
    name: 'Ars Technica',
    type: 'RSS',
    url: 'https://feeds.arstechnica.com/arstechnica/index',
    fallback: ['https://arstechnica.com/feed/']
  },
  {
    id: 'src_krebsonsecurity',
    name: 'Krebs on Security',
    type: 'RSS',
    url: 'https://krebsonsecurity.com/feed/',
    fallback: ['https://krebsonsecurity.com']
  },
  {
    id: 'src_hn',
    name: 'Hacker News (YCombinator)',
    type: 'API',
    url: 'https://hacker-news.firebaseio.com/v0/topstories.json',
    fallback: ['https://api.hnpwa.com/v0/news/1.json']
  }
];

// Register sources in self-healing engine
NEWS_SOURCES.forEach(s => {
  selfHealingEngine.registerSource(s.id, s.name, s.type, s.url, s.fallback);
});

const TURKISH_KEYWORDS = [
  'turkey', 'türkiye', 'turkish', 'türk telekom', 'turkcell', 'superonline', 
  'turknet', 'vodafone tr', 'btk', 'usom', 'aselsan', 'havelsan', 'baykar', 
  'garanti', 'akbank', 'isbank', 'iş bankası', 'ziraat', 'yapı kredi', 'yapi kredi', 
  'trendyol', 'hepsiburada', 'getir', 'tubitak', 'tübitak', 'epdk', 'e-devlet', 
  'turksat', 'türksat', '.tr domain'
];

function analyzeThreatTags(title = '', snippet = '') {
  const text = (title + ' ' + snippet).toLowerCase();
  const tags = [];
  let severity = 1;
  let isTurkishEntity = false;

  // Turkish Entity Detection & Prioritization
  const isTr = TURKISH_KEYWORDS.some(kw => text.includes(kw));
  if (isTr) {
    tags.push('TR-PRIORITY');
    isTurkishEntity = true;
    severity = Math.max(severity, 8); // High priority baseline for Turkish entities
  }

  if (text.includes('zero-day') || text.includes('0-day') || text.includes('critical') || text.includes('sıfır-gün')) {
    tags.push('ZERO-DAY');
    severity = Math.max(severity, 9);
  }
  if (text.includes('breach') || text.includes('leak') || text.includes('stolen') || text.includes('hacked') || text.includes('sızıntı') || text.includes('ihbar') || text.includes('veri tabanı') || text.includes('dark web') || text.includes('dump') || text.includes('exfiltrat')) {
    tags.push('DATA-BREACH');
    tags.push('LEAK-REPORT');
    severity = Math.max(severity, 8);
  }
  if (text.includes('ransomware') || text.includes('lockbit') || text.includes('blackcat') || text.includes('akira') || text.includes('fidye')) {
    tags.push('RANSOMWARE');
    severity = Math.max(severity, 8);
  }
  if (text.includes('ddos') || text.includes('botnet') || text.includes('mirai') || text.includes('flood')) {
    tags.push('DDOS');
    severity = Math.max(severity, 7);
  }
  if (text.includes('malware') || text.includes('trojan') || text.includes('spyware') || text.includes('infostealer') || text.includes('zararlı')) {
    tags.push('MALWARE');
    severity = Math.max(severity, 6);
  }
  if (text.includes('ai') || text.includes('llm') || text.includes('deepfake') || text.includes('yapay zeka')) {
    tags.push('AI-INTEL');
  }
  if (text.includes('cloud') || text.includes('aws') || text.includes('azure') || text.includes('outage') || text.includes('kesinti')) {
    tags.push('INFRASTRUCTURE');
  }
  if (text.includes('vulnerability') || text.includes('patch') || text.includes('cve') || text.includes('zafiyet') || text.includes('açık')) {
    tags.push('EXPLOIT-ALERT');
    severity = Math.max(severity, 7);
  }

  if (tags.length === 0) tags.push('TECH-INTEL');

  return { tags: [...new Set(tags)], severity, isTurkishEntity };
}

function isCyberRelevant(title = '', snippet = '') {
  const text = (title + ' ' + snippet).toLowerCase();
  
  // Exclude non-cyber lifestyle / consumer gadget / medical articles
  const nonCyberKeywords = [
    'ketone', 'wearable', 'glucose', 'diabetes', 'fda authorizes', 'calorie',
    'glow-in-the-dark', 'telescope', 'spacex launch', 'astronomy', 'exoplanet',
    'electric vehicle review', 'car review', 'movie review', 'box office',
    'album review', 'recipe', 'weight loss', 'fitness tracker', 'smartwatch review',
    'nintendo switch', 'playstation 5 review', 'graphics card unboxing',
    'smart glasses review', 'cooking', 'solar flare', 'climate change study'
  ];
  if (nonCyberKeywords.some(kw => text.includes(kw))) {
    return false;
  }

  // Must match security, threat intel, hacking, infrastructure, or Turkish keyword
  const cyberKeywords = [
    'cyber', 'security', 'hack', 'breach', 'leak', 'vulnerab', 'cve', 'patch',
    'ransomware', 'malware', 'phish', 'ddos', 'botnet', 'exploit', 'zero-day', '0-day',
    'infostealer', 'threat', 'spyware', 'trojan', 'backdoor', 'cisa', 'usom',
    'firewall', 'encryption', 'decryption', 'payload', 'attack', 'credential', 'auth',
    'rce', 'bypass', 'dark web', 'darknet', 'data dump', 'extortion', 'apt', 'nsa', 'fbi',
    'turkey', 'türkiye', 'telecom', 'outage', 'cert', 'defense', 'cybersecurity',
    'flaw', 'advisory', 'linux kernel', 'microsoft', 'google chrome', 'apple ios'
  ];
  
  return cyberKeywords.some(kw => text.includes(kw));
}

import { translateToTurkish } from '../utils/translator.js';

let cachedNews = [];
let lastFetchTime = null;

export async function fetchSingleSource(sourceConfig) {
  const startTime = Date.now();
  try {
    const srcObj = selfHealingEngine.getSource(sourceConfig.id);
    const targetUrl = srcObj ? srcObj.currentUrl : sourceConfig.url;

    let rawItems = [];

    if (sourceConfig.type === 'RSS') {
      const feed = await parser.parseURL(targetUrl);
      rawItems = (feed.items || []).slice(0, 15).map((item, idx) => ({
        id: `${sourceConfig.id}-${item.guid || item.link || idx}`,
        title: item.title || '',
        link: item.link || '',
        pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
        source: sourceConfig.name,
        sourceId: sourceConfig.id,
        snippet: (item.contentSnippet || item.summary || '').substring(0, 250),
        raw: item
      }));
    } else if (sourceConfig.id === 'src_hn') {
      const topIdsRes = await axios.get(targetUrl, { timeout: 8000 });
      const topIds = (topIdsRes.data || []).slice(0, 10);
      const storyPromises = topIds.map(async id => {
        try {
          const itemRes = await axios.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { timeout: 5000 });
          const item = itemRes.data;
          if (!item || !item.title) return null;
          return {
            id: `hn-${item.id}`,
            title: item.title,
            link: item.url || `https://news.ycombinator.com/item?id=${item.id}`,
            pubDate: new Date(item.time * 1000).toISOString(),
            source: 'Hacker News',
            sourceId: sourceConfig.id,
            snippet: `Puan: ${item.score} | Yorum: ${item.descendants || 0}`
          };
        } catch {
          return null;
        }
      });
      rawItems = (await Promise.all(storyPromises)).filter(Boolean);
    }

    // Filter strictly for cyber relevance
    rawItems = rawItems.filter(item => isCyberRelevant(item.title, item.snippet));

    const latency = Date.now() - startTime;
    selfHealingEngine.recordSuccess(sourceConfig.id, latency);

    // Process translation & provenance in parallel
    const items = await Promise.all(rawItems.map(async item => {
      const { tags, severity, isTurkishEntity } = analyzeThreatTags(item.title, item.snippet);
      const turkishTitle = await translateToTurkish(item.title);
      const turkishSnippet = await translateToTurkish(item.snippet);

      return {
        id: item.id,
        title: item.title,
        turkishTitle: turkishTitle || item.title,
        link: item.link,
        pubDate: item.pubDate,
        source: item.source,
        sourceId: item.sourceId,
        snippet: item.snippet,
        turkishSnippet: turkishSnippet || item.snippet,
        tags,
        severity,
        isTurkishEntity,
        provenance: {
          sourceName: item.source,
          sourceUrl: targetUrl,
          retrievedAt: new Date().toISOString(),
          parserEngine: sourceConfig.type === 'RSS' ? 'RSS 2.0 / Atom Stream Parser' : 'HackerNews v0 REST API',
          protocol: targetUrl.startsWith('https') ? 'HTTPS/TLS v1.3' : 'HTTP/1.1',
          latencyMs: latency,
          statusCode: 200,
          rawLink: item.link
        }
      };
    }));

    return items;
  } catch (err) {
    console.error(`[NewsFetcher] Error fetching ${sourceConfig.name}:`, err.message);
    await selfHealingEngine.recordFailure(sourceConfig.id, err);
    return [];
  }
}

export async function fetchAllNews(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedNews.length > 0 && lastFetchTime && (now - lastFetchTime < 30000)) {
    return cachedNews;
  }

  const results = await Promise.allSettled(
    NEWS_SOURCES.map(source => fetchSingleSource(source))
  );

  let combined = [];
  results.forEach(res => {
    if (res.status === 'fulfilled' && Array.isArray(res.value)) {
      combined.push(...res.value);
    }
  });

  // Sort Turkish priority first, then newest
  combined.sort((a, b) => {
    if (a.isTurkishEntity && !b.isTurkishEntity) return -1;
    if (!a.isTurkishEntity && b.isTurkishEntity) return 1;
    return new Date(b.pubDate) - new Date(a.pubDate);
  });
  
  if (combined.length > 0) {
    cachedNews = combined.slice(0, 60);
    lastFetchTime = now;
  }

  return cachedNews;
}
