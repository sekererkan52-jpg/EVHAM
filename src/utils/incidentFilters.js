/**
 * EVHAM Centralized Incident Filtering & Severity Helper
 * Guarantees unified detection of critical and active incidents across all components.
 */

export function isCriticalIncident(incident) {
  if (!incident) return false;
  const sev = String(incident.severity || '').toUpperCase();
  const stat = String(incident.status || '').toUpperCase();

  const isCriticalSeverity = 
    sev === 'CRITICAL' || 
    sev === 'KRİTİK' || 
    sev === 'CRITICAL_VOLUMETRIC' || 
    sev === 'DEFCON-1' ||
    sev === 'DEFCON 1';

  const isUrgentStatus = 
    stat === 'ACTIVE' || 
    stat === 'AKTİF' || 
    stat === 'DOĞRULANDI' || 
    stat === 'İNCELEMEDE' || 
    stat === 'INVESTIGATING' ||
    stat === 'CONFIRMED' ||
    stat === 'ACTIVE_ONGOING';

  return isCriticalSeverity || (isUrgentStatus && (sev === 'HIGH' || sev === 'YÜKSEK' || isCriticalSeverity));
}

export function isActiveIncident(incident) {
  if (!incident) return false;
  const stat = String(incident.status || '').toUpperCase();
  return stat !== 'RESOLVED' && stat !== 'GİDERİLDİ' && stat !== 'KAPATILDI' && stat !== 'MITIGATED';
}

export function filterCriticalIncidents(incidents = []) {
  return incidents.filter(isCriticalIncident);
}

export function filterActiveIncidents(incidents = []) {
  return incidents.filter(isActiveIncident);
}
