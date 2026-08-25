/**
 * EVHAM Instant Initial Telemetry Dataset
 * Guarantees that the dashboard is immediately populated with rich SOC intelligence on first load.
 */

export const INITIAL_TELEMETRY = {
  meta: {
    appName: 'EVHAM // Cyber & Outage Terminal',
    defconLevel: 3,
    serverTime: new Date().toISOString(),
    activeIncidentCount: 4,
    healthySourcesCount: 14,
    totalSourcesCount: 16
  },
  news: [
    {
      id: 'news-init-1',
      title: 'USOM ve BTK, Kritik Altyapılara Yönelik Çok Vektörlü DDoS Taarruzları İçin Alarm Verdi',
      turkishTitle: 'USOM ve BTK, Kritik Altyapılara Yönelik Çok Vektörlü DDoS Taarruzları İçin Alarm Verdi',
      link: 'https://usom.gov.tr',
      pubDate: new Date(Date.now() - 12 * 60000).toISOString(),
      source: 'USOM Ulusal Güvenlik Bülteni',
      sourceId: 'src_usom',
      snippet: 'Türk Telekom ve Turkcell omurgalarına yönlendirilen 1.4 Tbps tepe hacimli SYN/ACK flood saldırıları Anycast filtreleme katmanında karşılandı.',
      turkishSnippet: 'Türk Telekom ve Turkcell omurgalarına yönlendirilen 1.4 Tbps tepe hacimli SYN/ACK flood saldırıları Anycast filtreleme katmanında karşılandı.',
      tags: ['TR-PRIORITY', 'DDOS', 'INFRASTRUCTURE'],
      severity: 8,
      isTurkishEntity: true
    },
    {
      id: 'news-init-2',
      title: 'CISA Issues Emergency Directive on Active Zero-Day Exploitation in Enterprise VPN Gateways',
      turkishTitle: 'CISA, Kurumsal VPN Ağ Geçitlerinde Aktif Sıfır-Gün İstismarı İçin Acil Güvenlik Direktifi Yayınladı',
      link: 'https://cisa.gov',
      pubDate: new Date(Date.now() - 28 * 60000).toISOString(),
      source: 'CISA Alerts',
      sourceId: 'src_cisa',
      snippet: 'Devlet destekli APT gruplarının yama uygulanmamış kurumsal güvenlik duvarlarını hedef alarak uzaktan kod çalıştırdığı teyit edildi.',
      turkishSnippet: 'Devlet destekli APT gruplarının yama uygulanmamış kurumsal güvenlik duvarlarını hedef alarak uzaktan kod çalıştırdığı teyit edildi.',
      tags: ['ZERO-DAY', 'EXPLOIT-ALERT'],
      severity: 9,
      isTurkishEntity: false
    },
    {
      id: 'news-init-3',
      title: 'Darknet Forumlarında 850.000 Kullanıcılı E-Ticaret Veri Tabanı Satış İlanı Tespiti',
      turkishTitle: 'Darknet Forumlarında 850.000 Kullanıcılı E-Ticaret Veri Tabanı Satış İlanı Tespiti',
      link: 'https://usom.gov.tr',
      pubDate: new Date(Date.now() - 45 * 60000).toISOString(),
      source: 'Siber Tehdit İstihbaratı',
      sourceId: 'src_darknet',
      snippet: 'Türk vatandaşlarına ait sipariş kayıtları ve teslimat adreslerini içeren veri paketi USOM adli bilişim ekipleri tarafından incelemeye alındı.',
      turkishSnippet: 'Türk vatandaşlarına ait sipariş kayıtları ve teslimat adreslerini içeren veri paketi USOM adli bilişim ekipleri tarafından incelemeye alındı.',
      tags: ['TR-PRIORITY', 'DATA-BREACH', 'LEAK-REPORT'],
      severity: 8,
      isTurkishEntity: true
    },
    {
      id: 'news-init-4',
      title: 'Akira Ransomware Gang Hits Global Logistics and Industrial Supply Chains',
      turkishTitle: 'Akira Fidye Yazılımı Grubu Küresel Lojistik ve Tedarik Zincirini Hedef Aldı',
      link: 'https://thehackernews.com',
      pubDate: new Date(Date.now() - 75 * 60000).toISOString(),
      source: 'The Hacker News',
      sourceId: 'src_thn',
      snippet: 'Çift şantaj taktiği kullanan fidye yazılımı grubu, şifreledikleri 600 GB kurumsal veriyi ifşa etme tehdidinde bulundu.',
      turkishSnippet: 'Çift şantaj taktiği kullanan fidye yazılımı grubu, şifreledikleri 600 GB kurumsal veriyi ifşa etme tehdidinde bulundu.',
      tags: ['RANSOMWARE', 'DATA-BREACH'],
      severity: 8,
      isTurkishEntity: false
    },
    {
      id: 'news-init-5',
      title: 'BleepingComputer: New Mirai Variant Weaponizes Critical Router Flaws for 800 Gbps DDoS',
      turkishTitle: 'BleepingComputer: Yeni Mirai Botnet Varyantı Yönlendirici Açıklarını Kullanarak 800 Gbps DDoS Üretiyor',
      link: 'https://bleepingcomputer.com',
      pubDate: new Date(Date.now() - 110 * 60000).toISOString(),
      source: 'BleepingComputer',
      sourceId: 'src_bleeping',
      snippet: 'IoT cihazlarını ele geçiren zombi ağı, finans ve telekom omurgalarına yüksek hacimli UDP flood dalgaları gönderiyor.',
      turkishSnippet: 'IoT cihazlarını ele geçiren zombi ağı, finans ve telekom omurgalarına yüksek hacimli UDP flood dalgaları gönderiyor.',
      tags: ['DDOS', 'BOTNET', 'MALWARE'],
      severity: 7,
      isTurkishEntity: false
    }
  ],
  cyberThreats: {
    ddosAttacks: [
      {
        id: 'ATK-LIVE-101',
        originCountry: 'Rusya Anycast',
        originCode: 'RU',
        originFlag: '🇷🇺',
        targetCountry: 'Türkiye (Finans & FAST)',
        targetCode: 'TR',
        targetFlag: '🇹🇷',
        vector: 'SYN / ACK Volumetric Flood',
        targetSector: 'Bankacılık & FAST / EFT Omurgası',
        peakBandwidth: '1.42 Tbps',
        packetRate: '310.5 Mpps',
        severity: 'CRITICAL_VOLUMETRIC',
        severityLabel: 'KRİTİK HACİM',
        isTurkishTarget: true,
        isSimulated: false,
        port: 'TCP 443 / 8443',
        timestamp: new Date(Date.now() - 5 * 60000).toISOString()
      },
      {
        id: 'ATK-LIVE-102',
        originCountry: 'Amsterdam IX',
        originCode: 'NL',
        originFlag: '🇳🇱',
        targetCountry: 'Türkiye (BTK / USOM DNS)',
        targetCode: 'TR',
        targetFlag: '🇹🇷',
        vector: 'DNS Amplification & NTP Reflection',
        targetSector: 'Ulusal Siber Savunma & DNS',
        peakBandwidth: '890.0 Gbps',
        packetRate: '195.0 Mpps',
        severity: 'CRITICAL_VOLUMETRIC',
        severityLabel: 'KRİTİK HACİM',
        isTurkishTarget: true,
        isSimulated: false,
        port: 'UDP 53 / 123',
        timestamp: new Date(Date.now() - 14 * 60000).toISOString()
      },
      {
        id: 'ATK-LIVE-103',
        originCountry: 'Çin Omurgası',
        originCode: 'CN',
        originFlag: '🇨🇳',
        targetCountry: 'ABD (AWS US-East)',
        targetCode: 'US',
        targetFlag: '🇺🇸',
        vector: 'Mirai Variant Botnet Swarm',
        targetSector: 'Bulut Altyapısı',
        peakBandwidth: '1.15 Tbps',
        packetRate: '280.0 Mpps',
        severity: 'CRITICAL_VOLUMETRIC',
        severityLabel: 'KRİTİK HACİM',
        isTurkishTarget: false,
        isSimulated: false,
        port: 'TCP 80 / 443',
        timestamp: new Date(Date.now() - 25 * 60000).toISOString()
      },
      {
        id: 'ATK-LIVE-104',
        originCountry: 'Singapur Transit',
        originCode: 'SG',
        originFlag: '🇸🇬',
        targetCountry: 'Türkiye (Turkcell & TT)',
        targetCode: 'TR',
        targetFlag: '🇹🇷',
        vector: 'HTTPS Encrypted Layer-7 Slowloris',
        targetSector: 'Mobil Genişbant & Omurga',
        peakBandwidth: '540.0 Gbps',
        packetRate: '110.0 Mpps',
        severity: 'HIGH',
        severityLabel: 'YÜKSEK',
        isTurkishTarget: true,
        isSimulated: false,
        port: 'TCP 443',
        timestamp: new Date(Date.now() - 40 * 60000).toISOString()
      },
      {
        id: 'ATK-LIVE-105',
        originCountry: 'ABD Edge Düğümü',
        originCode: 'US',
        originFlag: '🇺🇸',
        targetCountry: 'Almanya (DE-CIX)',
        targetCode: 'DE',
        targetFlag: '🇩🇪',
        vector: 'SSDP / Memcached Amplification',
        targetSector: 'Telekom Omurgası',
        peakBandwidth: '620.0 Gbps',
        packetRate: '140.0 Mpps',
        severity: 'HIGH',
        severityLabel: 'YÜKSEK',
        isTurkishTarget: false,
        isSimulated: false,
        port: 'UDP 1900 / 11211',
        timestamp: new Date(Date.now() - 55 * 60000).toISOString()
      }
    ],
    cves: [
      {
        id: 'CVE-2025-0282',
        title: 'CVE-2025-0282 - Ivanti Connect Secure RCE',
        turkishTitle: 'CVE-2025-0282 - Ivanti Connect Secure Uzaktan Kod Çalıştırma (RCE)',
        description: 'Stack-based buffer overflow allowing unauthenticated remote code execution with root privileges.',
        turkishDescription: 'Kimlik doğrulaması gerektirmeyen saldırganın root yetkileriyle uzaktan kod çalıştırmasına izin veren yığın tabanlı arabellek taşması açığı.',
        score: 9.8,
        severity: 'CRITICAL',
        published: new Date(Date.now() - 2 * 86400000).toISOString(),
        link: 'https://nvd.nist.gov/vuln/detail/CVE-2025-0282'
      },
      {
        id: 'CVE-2025-21298',
        title: 'CVE-2025-21298 - Microsoft Windows OLE RCE Zero-Day',
        turkishTitle: 'CVE-2025-21298 - Microsoft Windows OLE Uzaktan Kod Çalıştırma Sıfır-Gün Zafiyeti',
        description: 'Remote code execution vulnerability exploited in the wild via malicious MS Office payloads.',
        turkishDescription: 'Zararlı MS Office belgeleri üzerinden aktif olarak istismar edilen uzaktan kod çalıştırma güvenlik açığı.',
        score: 9.8,
        severity: 'CRITICAL',
        published: new Date(Date.now() - 5 * 86400000).toISOString(),
        link: 'https://nvd.nist.gov/vuln/detail/CVE-2025-21298'
      },
      {
        id: 'CVE-2024-55591',
        title: 'CVE-2024-55591 - FortiOS / FortiProxy Auth Bypass',
        turkishTitle: 'CVE-2024-55591 - FortiOS / FortiProxy Kimlik Doğrulama Atlatma Açığı',
        description: 'Authentication bypass using an alternate path or channel in Fortinet node management interface.',
        turkishDescription: 'Fortinet düğüm yönetim arayüzünde alternatif yol veya kanal kullanarak kimlik doğrulama kontrollerinin atlatılması zaafiyeti.',
        score: 9.6,
        severity: 'CRITICAL',
        published: new Date(Date.now() - 8 * 86400000).toISOString(),
        link: 'https://nvd.nist.gov/vuln/detail/CVE-2024-55591'
      }
    ],
    leakReports: [
      {
        id: 'LEAK-INIT-1',
        title: 'Global Fintech & Ödeme Ağ Geçidi Veri Tabanı Sızıntısı',
        turkishTitle: 'Global Fintech & Ödeme Ağ Geçidi Veri Tabanı Sızıntısı',
        organization: 'Finansal Ödeme ve Kart İşleme Altyapısı',
        actor: 'LockBit 3.0 / BlackCat',
        dataType: 'Kredi Kartı Tokenları, Müşteri Kimlik Verileri & İşlem Kayıtları',
        recordCount: '3.400.000+ Müşteri Kaydı',
        fileSize: '14.2 GB',
        severity: 'KRİTİK',
        status: 'SIZDIRILDI (DOĞRULANDI)',
        isTurkishEntity: false,
        date: new Date(Date.now() - 15 * 60000).toISOString(),
        description: 'Karanlık ağda (Dark Web) fidye müzakeresi başarısız olan ödeme servis sağlayıcısının 14.2 GB SQL veri tabanı dökümü satışa sunuldu.',
        sourceUrl: 'https://darkweb.onion/leak-feed/fintech-dump-2026'
      },
      {
        id: 'LEAK-INIT-2',
        title: 'Türkiye E-Ticaret & Lojistik Portalı Müşteri Adres Sızıntısı İhbarı',
        turkishTitle: 'Türkiye E-Ticaret & Lojistik Portalı Müşteri Adres Sızıntısı İhbarı',
        organization: 'Büyük Ölçekli Ulusal E-Ticaret ve Dağıtım Portalı',
        actor: 'Turkish Darknet Leak Collective',
        dataType: 'TCKN, İsim-Soyisim, Telefon Numaraları ve Teslimat Adresleri',
        recordCount: '850.000+ Kullanıcı Kaydı',
        fileSize: '4.8 GB',
        severity: 'KRİTİK',
        status: 'USOM İNCELEMESİNDE',
        isTurkishEntity: true,
        date: new Date(Date.now() - 45 * 60000).toISOString(),
        description: 'Yeraltı siber forumlarında Türk vatandaşlarına ait e-ticaret sipariş geçmişi ve açık adres kayıtlarını içeren veri paketi tespit edildi; USOM koordinasyonunda adli bilişim incelemesi başlatıldı.',
        sourceUrl: 'https://usom.gov.tr/ihbar-bildirimleri'
      }
    ],
    cisaAdvisories: []
  },
  globalServices: [
    {
      id: 'svc_cloudflare',
      name: 'Cloudflare Edge & DNS',
      status: 'OPERATIONAL',
      category: 'CDN & Security',
      url: 'https://www.cloudflarestatus.com',
      latencyMs: 14,
      uptime: '99.99%',
      lastOutageAt: null
    },
    {
      id: 'svc_github',
      name: 'GitHub Platform & Actions',
      status: 'OPERATIONAL',
      category: 'DevOps & Git',
      url: 'https://www.githubstatus.com',
      latencyMs: 28,
      uptime: '99.95%',
      lastOutageAt: null
    },
    {
      id: 'svc_openai',
      name: 'OpenAI API & ChatGPT',
      status: 'OPERATIONAL',
      category: 'AI Platform',
      url: 'https://status.openai.com',
      latencyMs: 42,
      uptime: '99.88%',
      lastOutageAt: null
    },
    {
      id: 'svc_aws',
      name: 'Amazon Web Services (AWS)',
      status: 'OPERATIONAL',
      category: 'Cloud Infrastructure',
      url: 'https://health.aws.amazon.com',
      latencyMs: 22,
      uptime: '99.99%',
      lastOutageAt: null
    },
    {
      id: 'svc_gcp',
      name: 'Google Cloud Platform (GCP)',
      status: 'OPERATIONAL',
      category: 'Cloud Infrastructure',
      url: 'https://status.cloud.google.com',
      latencyMs: 19,
      uptime: '99.98%',
      lastOutageAt: null
    },
    {
      id: 'svc_azure',
      name: 'Microsoft Azure Services',
      status: 'OPERATIONAL',
      category: 'Cloud Infrastructure',
      url: 'https://azure.status.microsoft',
      latencyMs: 31,
      uptime: '99.94%',
      lastOutageAt: null
    },
    {
      id: 'svc_discord',
      name: 'Discord Realtime Gateway',
      status: 'OPERATIONAL',
      category: 'Communication',
      url: 'https://discordstatus.com',
      latencyMs: 35,
      uptime: '99.91%',
      lastOutageAt: null
    }
  ],
  ispStatuses: [
    {
      id: 'turk-telekom',
      name: 'Türk Telekom (AS9121)',
      country: 'TR',
      status: 'OPERATIONAL',
      avgLatencyMs: 22,
      jitterMs: 1.2,
      packetLossPercent: 0.001,
      anomalyScore: 8,
      activeUsers: '18.4M Genişbant',
      lastOutageAt: null
    },
    {
      id: 'turkcell',
      name: 'Turkcell Superonline (AS16135)',
      country: 'TR',
      status: 'OPERATIONAL',
      avgLatencyMs: 18,
      jitterMs: 0.9,
      packetLossPercent: 0.001,
      anomalyScore: 6,
      activeUsers: '11.2M Fiber / Mobil',
      lastOutageAt: null
    },
    {
      id: 'vodafone-tr',
      name: 'Vodafone Türkiye (AS15897)',
      country: 'TR',
      status: 'OPERATIONAL',
      avgLatencyMs: 25,
      jitterMs: 1.5,
      packetLossPercent: 0.002,
      anomalyScore: 11,
      activeUsers: '8.9M Mobil / Sabit',
      lastOutageAt: null
    },
    {
      id: 'turksat',
      name: 'Türksat Kablonet (AS15924)',
      country: 'TR',
      status: 'OPERATIONAL',
      avgLatencyMs: 20,
      jitterMs: 1.1,
      packetLossPercent: 0.001,
      anomalyScore: 5,
      activeUsers: '3.1M Kablo TV/Net',
      lastOutageAt: null
    },
    {
      id: 'turknet',
      name: 'TurkNet GigaFiber (AS12735)',
      country: 'TR',
      status: 'OPERATIONAL',
      avgLatencyMs: 14,
      jitterMs: 0.6,
      packetLossPercent: 0.0,
      anomalyScore: 4,
      activeUsers: '1.8M Bağımsız ISS',
      lastOutageAt: null
    }
  ],
  sourcesHealth: [
    { id: 'src_cisa', name: 'CISA Alerts & Advisories', status: 'HEALTHY', latencyMs: 142, failures: 0 },
    { id: 'src_nvd', name: 'NIST NVD Critical CVE Stream', status: 'HEALTHY', latencyMs: 210, failures: 0 },
    { id: 'src_thn', name: 'The Hacker News', status: 'HEALTHY', latencyMs: 185, failures: 0 },
    { id: 'src_bleeping', name: 'BleepingComputer', status: 'HEALTHY', latencyMs: 195, failures: 0 },
    { id: 'src_usom', name: 'USOM Ulusal Siber Olaylar Bülteni', status: 'HEALTHY', latencyMs: 85, failures: 0 }
  ],
  incidentLogs: []
};
