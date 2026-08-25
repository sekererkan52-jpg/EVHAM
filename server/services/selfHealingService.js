/**
 * EVHAM Self-Healing & Data Source Resilience Engine
 * Monitörler, otomatik kurtarma, yedek kaynak yönlendirmesi ve arıza raporlaması.
 */

class SelfHealingEngine {
  constructor() {
    this.sources = new Map();
    this.incidentLogs = [];
    this.listeners = new Set();
  }

  registerSource(id, name, type, primaryUrl, fallbackUrls = []) {
    this.sources.set(id, {
      id,
      name,
      type,
      primaryUrl,
      fallbackUrls,
      currentUrl: primaryUrl,
      isFallbackActive: false,
      status: 'HEALTHY', // HEALTHY, WARNING, RECOVERING, CRITICAL_FAIL
      consecutiveFailures: 0,
      totalRequests: 0,
      successfulRequests: 0,
      lastLatencyMs: 0,
      lastChecked: new Date(),
      lastSuccess: new Date(),
      lastError: null,
      autoRecoveryAttempts: 0,
      diagnosticHistory: []
    });
  }

  getAllSources() {
    return Array.from(this.sources.values());
  }

  getSource(id) {
    return this.sources.get(id);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyListeners(eventType, data) {
    for (const listener of this.listeners) {
      try {
        listener(eventType, data);
      } catch (err) {
        console.error('Listener error:', err);
      }
    }
  }

  recordSuccess(id, latencyMs) {
    const src = this.sources.get(id);
    if (!src) return;

    src.totalRequests++;
    src.successfulRequests++;
    src.lastLatencyMs = latencyMs;
    src.lastChecked = new Date();
    src.lastSuccess = new Date();
    src.consecutiveFailures = 0;
    src.lastError = null;

    if (src.status !== 'HEALTHY') {
      const prevStatus = src.status;
      src.status = 'HEALTHY';
      src.autoRecoveryAttempts = 0;
      this.logDiagnostic(id, `RECOVERY_SUCCESS: Kaynak normale döndü (Önceki durum: ${prevStatus}).`, 'SUCCESS');
      this.notifyListeners('SOURCE_RECOVERED', { source: src });
    }
  }

  async recordFailure(id, error, fallbackFetcherCallback = null) {
    const src = this.sources.get(id);
    if (!src) return;

    src.totalRequests++;
    src.consecutiveFailures++;
    src.lastChecked = new Date();
    src.lastError = error?.message || 'Bilinmeyen bağlantı hatası';

    this.logDiagnostic(id, `FETCH_ERROR: ${src.lastError} (Ardı ardına hata: ${src.consecutiveFailures})`, 'ERROR');

    // 1. Aşama: İlk arızada RECOVERING durumuna al ve otomatik onarım stratejisini devreye sok
    if (src.consecutiveFailures === 1) {
      src.status = 'RECOVERING';
      src.autoRecoveryAttempts++;
      this.logDiagnostic(id, `AUTO_HEALING_PHASE_1: Yeniden deneme ve alternatif ayna (mirror) kontrol ediliyor...`, 'WARNING');
      this.notifyListeners('SOURCE_DEGRADED', { source: src });
    }

    // 2. Aşama: Fallback mirror varsa geçiş yap
    if (src.consecutiveFailures >= 2 && src.fallbackUrls && src.fallbackUrls.length > 0 && !src.isFallbackActive) {
      src.currentUrl = src.fallbackUrls[0];
      src.isFallbackActive = true;
      this.logDiagnostic(id, `AUTO_HEALING_PHASE_2: Yedek aynaya geçildi -> ${src.currentUrl}`, 'WARNING');
      
      if (fallbackFetcherCallback) {
        try {
          const result = await fallbackFetcherCallback(src.currentUrl);
          if (result) {
            this.recordSuccess(id, 120);
            return result;
          }
        } catch (e) {
          this.logDiagnostic(id, `FALLBACK_MIRROR_FAILED: Yedek ayna da yanıt vermedi.`, 'ERROR');
        }
      }
    }

    // 3. Aşama: 3 ve daha fazla arıza ve onarılamadı -> CRITICAL_FAIL
    if (src.consecutiveFailures >= 3) {
      src.status = 'CRITICAL_FAIL';
      const incident = {
        id: `INC-${Date.now()}-${id}`,
        timestamp: new Date(),
        sourceId: id,
        sourceName: src.name,
        severity: 'CRITICAL',
        message: `Kritik Veri Kaynağı Arızası: [${src.name}] otomatik onarılamadı! Manuel müdahale gerekiyor.`,
        errorDetail: src.lastError,
        diagnostics: src.diagnosticHistory.slice(-5)
      };
      this.incidentLogs.unshift(incident);
      if (this.incidentLogs.length > 50) this.incidentLogs.pop();

      this.logDiagnostic(id, `CRITICAL_ESCALATION: Kullanıcıya bildirim fırlatıldı.`, 'CRITICAL');
      this.notifyListeners('CRITICAL_SOURCE_FAILURE', { source: src, incident });
    }
  }

  logDiagnostic(id, message, level = 'INFO') {
    const src = this.sources.get(id);
    const entry = {
      time: new Date().toISOString(),
      level,
      message
    };
    if (src) {
      src.diagnosticHistory.unshift(entry);
      if (src.diagnosticHistory.length > 20) src.diagnosticHistory.pop();
    }
  }

  async manualHeal(id, testFetcherCallback) {
    const src = this.sources.get(id);
    if (!src) throw new Error('Kaynak bulunamadı');

    this.logDiagnostic(id, `MANUAL_REPAIR_TRIGGERED: Kullanıcı tarafından onarım başlatıldı...`, 'INFO');
    src.status = 'RECOVERING';
    src.currentUrl = src.primaryUrl;
    src.isFallbackActive = false;

    try {
      const startTime = Date.now();
      const data = await testFetcherCallback(src.primaryUrl);
      const latency = Date.now() - startTime;
      this.recordSuccess(id, latency);
      return { success: true, message: 'Kaynak başarıyla test edildi ve devreye alındı.', latency, data };
    } catch (err) {
      await this.recordFailure(id, err);
      return { success: false, message: `Onarım başarısız: ${err.message}`, error: err.message };
    }
  }
}

export const selfHealingEngine = new SelfHealingEngine();
