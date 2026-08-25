import axios from 'axios';

const translationCache = new Map();

// High frequency cyber terms and data breach / leak glossary
export const CYBER_GLOSSARY = {
  'data breach': 'veri sızıntısı',
  'data breaches': 'veri sızıntıları',
  'leak': 'sızıntı',
  'leaks': 'sızıntılar',
  'leaked': 'sızdırıldı',
  'dark web': 'karanlık ağ (dark web)',
  'darknet': 'darknet ağı',
  'ransomware': 'fidye yazılımı',
  'malware': 'zararlı yazılım',
  'spyware': 'casus yazılım',
  'phishing': 'oltalama saldırısı',
  'spear phishing': 'hedefli oltalama saldırısı',
  'cyberattack': 'siber saldırı',
  'cyber attack': 'siber saldırı',
  'cyberattacks': 'siber saldırılar',
  'cyber attacks': 'siber saldırılar',
  'ddos attack': 'DDoS taarruzu',
  'denial of service': 'hizmet engelleme taarruzu',
  'outage': 'hizmet kesintisi',
  'outages': 'hizmet kesintileri',
  'critical': 'kritik',
  'hacked': 'siber taarruza uğradı / ele geçirildi',
  'hackers': 'siber korsanlar',
  'threat actor': 'tehdit aktörü',
  'threat actors': 'tehdit aktörleri',
  'zero-day': 'sıfır-gün (zero-day)',
  '0-day': 'sıfır-gün (0-day)',
  'vulnerability': 'güvenlik açığı',
  'vulnerabilities': 'güvenlik açıkları',
  'security flaw': 'güvenlik zafiyeti',
  'flaw': 'zafiyet',
  'flaws': 'zafiyetler',
  'patch': 'güvenlik güncellemesi/yama',
  'patched': 'yamalandı / giderildi',
  'remote code execution': 'uzaktan kod çalıştırma (RCE)',
  'privilege escalation': 'yetki yükseltme',
  'buffer overflow': 'arabellek taşması',
  'denial-of-service': 'hizmet dışı bırakma',
  'unauthenticated': 'kimlik doğrulaması gerektirmeyen',
  'authentication bypass': 'kimlik doğrulama atlatma',
  'database': 'veri tabanı',
  'dump': 'veri dökümü',
  'stolen': 'çalındı',
  'exfiltrated': 'dışarı aktarıldı/sızdırıldı',
  'extortion': 'şantaj / gasp',
  'credentials': 'giriş ve kimlik bilgileri',
  'infostealer': 'bilgi çalıcı truva atı',
  'trojan': 'truva atı',
  'backdoor': 'arka kapı zafiyeti',
  'botnet': 'zombi bilgisayar ağı (botnet)',
  'cve': 'CVE Güvenlik Açığı',
  'advisory': 'güvenlik uyarısı',
  'alert': 'güvenlik uyarısı',
  'compromised': 'ele geçirildi / ihlal edildi',
  'steals': 'ele geçirdi',
  'targeted': 'hedef alındı',
  'targets': 'hedef alıyor',
  'critical infrastructure': 'kritik ulusal altyapı',
  'supply chain': 'tedarik zinciri'
};

/**
 * Fallback glossary-based translator when offline or network fails
 */
export function translateWithGlossary(text) {
  if (!text || typeof text !== 'string') return '';
  let result = text;
  for (const [en, tr] of Object.entries(CYBER_GLOSSARY)) {
    const regex = new RegExp(`\\b${en}\\b`, 'gi');
    result = result.replace(regex, tr);
  }
  return result;
}

/**
 * Translates English headline/summary/advisory/leak to Turkish using Google Translate API with fallback mirror and glossary
 */
export async function translateToTurkish(text) {
  if (!text || typeof text !== 'string') return '';
  const trimmed = text.trim();
  if (!trimmed) return '';

  if (translationCache.has(trimmed)) {
    return translationCache.get(trimmed);
  }

  // Primary: Google Translate Client Endpoint
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=tr&dt=t&q=${encodeURIComponent(trimmed)}`;
    const response = await axios.get(url, { timeout: 4500 });
    
    if (response.data && response.data[0]) {
      const translated = response.data[0].map(segment => segment[0]).join('');
      if (translated && translated.trim()) {
        translationCache.set(trimmed, translated);
        return translated;
      }
    }
  } catch (err) {
    // Secondary: Free MyMemory Translate API Mirror
    try {
      const myMemUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed.substring(0, 450))}&langpair=en|tr`;
      const memRes = await axios.get(myMemUrl, { timeout: 3500 });
      if (memRes.data?.responseData?.translatedText && !memRes.data.responseData.translatedText.includes('QUERY LENGTH LIMIT')) {
        const memTrans = memRes.data.responseData.translatedText;
        translationCache.set(trimmed, memTrans);
        return memTrans;
      }
    } catch {
      // Proceed to glossary fallback
    }
  }

  // Tertiary fallback: rule-based glossary replacement
  const fallbackText = translateWithGlossary(trimmed);
  translationCache.set(trimmed, fallbackText);
  return fallbackText;
}

/**
 * Batch translation helper
 */
export async function translateBatch(items, fields = ['title', 'description']) {
  return Promise.all(
    items.map(async (item) => {
      const updated = { ...item };
      for (const field of fields) {
        if (item[field]) {
          const key = `turkish${field.charAt(0).toUpperCase() + field.slice(1)}`;
          updated[key] = await translateToTurkish(item[field]);
        }
      }
      return updated;
    })
  );
}
