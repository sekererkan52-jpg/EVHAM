/**
 * EVHAM Multi-Signal Correlation & Root-Cause Analysis Engine
 * Correlates outages, ISP metrics, and DDoS telemetry to detect systemic infrastructure failures.
 */

export function runCorrelationAnalysis(data, incidents = []) {
  if (!data) return [];
  const correlations = [];

  const degradedServices = (data.globalServices || []).filter(s => s.status !== 'OPERATIONAL');
  const degradedIsps = (data.ispStatuses || []).filter(i => i.status !== 'OPERATIONAL' || i.anomalyScore > 35);
  const activeAttacks = (data.cyberThreats?.ddosAttacks || []).filter(a => a.status === 'ACTIVE_ONGOING');

  // Rule 1: Multi-Cloud / Tier-1 Transit Backbone Failure Correlation
  if (degradedServices.length >= 2 || (degradedServices.length >= 1 && degradedIsps.length >= 2)) {
    const affectedNames = [
      ...degradedServices.map(s => s.name),
      ...degradedIsps.map(i => i.name)
    ];

    correlations.push({
      id: 'CORR-TRANSIT-01',
      title: 'OLASI SİSTEMİK ALTYAPI VE BULUT KESİNTİSİ',
      status: degradedServices.some(s => s.status === 'MAJOR_OUTAGE') ? 'DOĞRULANDI' : 'ŞÜPHELİ',
      confidence: Math.min(65 + affectedNames.length * 6, 94),
      summary: 'Eşzamanlı küresel bulut platformu ve omurga sağlayıcı anomalileri tespit edildi.',
      signals: affectedNames.slice(0, 6),
      impactArea: 'Küresel Bulut & Çok Bölgeli Transit Omurga',
      timestamp: new Date().toISOString()
    });
  }

  // Rule 2: Turkey Domestic DNS / BGP Routing Disruption
  const trIsps = (data.ispStatuses || []).filter(i => i.country === 'TR' && (i.anomalyScore > 35 || i.packetLossPercent !== '0%'));
  if (trIsps.length >= 2) {
    correlations.push({
      id: 'CORR-TR-BACKBONE',
      title: 'TÜRKİYE ULUSAL OMURGA & YÖNLENDİRME ANOMALİSİ',
      status: 'İLİŞKİLENDİRİLDİ',
      confidence: 84,
      summary: 'Birden fazla ulusal İSS omurgasında eşzamanlı paket kaybı ve gecikme sapması gözlemleniyor.',
      signals: trIsps.map(i => `${i.name || 'ISP'} (${i.asNumber || i.asn || 'ASN'})`).filter(Boolean),
      impactArea: 'Türkiye Ulusal Omurgası & DNS Çözümleme',
      timestamp: new Date().toISOString()
    });
  }

  // Rule 3: Volumetric DDoS & Service Availability Correlation
  if (activeAttacks.length > 0 && degradedServices.length > 0) {
    const criticalAttacks = activeAttacks.filter(a => a.severity === 'DEFCON-1' || a.severity === 'CRITICAL');
    if (criticalAttacks.length > 0) {
      correlations.push({
        id: 'CORR-DDOS-TARGET',
        title: 'HEDEF ODAKLI SİBER TAARRUZ KÜMELENMESİ',
        status: 'OLASI',
        confidence: 76,
        summary: 'Yüksek hacimli DDoS taarruzları ile eşzamanlı altyapı erişilebilirlik düşüşü ilişkilendirildi.',
        signals: [
          ...criticalAttacks.map(a => `${a.targetCountry} ${a.targetSector} (${a.peakBandwidth})`),
          ...degradedServices.slice(0, 2).map(s => s.name)
        ],
        impactArea: 'Hedef Anycast Kümeleri',
        timestamp: new Date().toISOString()
      });
    }
  }

  return correlations;
}
