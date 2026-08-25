# EVHAM // Siber Güvenlik, Kesinti & Teknoloji İstihbarat Terminali

**EVHAM**, küresel ve yerel siber saldırıları (DDoS, zero-day, fidye yazılımları), internet servis sağlayıcılarındaki (ISP) anomalileri, küresel bulut/servis kesintilerini ve anlık teknoloji haberlerini tek bir merkezde toplayan, analiz eden ve **kendi kendini onaran (Self-Healing)** retro cyberpunk tasarımlı bir istihbarat kontrol merkezidir.

---

## ⚡ Temel Yetenekler & Özellikler

### 1. 🛡️ Siber Saldırı & DDoS Radarı
- Dünya genelindeki yüksek hacimli (50 Gbps - 1.4+ Tbps) DDoS saldırılarını ve saldırı vektörlerini (HTTP/2 Rapid Reset, DNS Amplification, SYN Flood vb.) anlık telemetri ile haritalandırır.
- Kaynak ve hedef ülkeler, hedef kritik sektörler ve savunma (mitigasyon) durumunu gösterir.

### 2. 🌐 Global Cloud & Servis Sağlayıcı Durumları
- **AWS, Cloudflare, Azure, Google Cloud, OpenAI, GitHub, Discord, Steam** gibi dev altyapıların anlık resmi durumlarını (`OPERATIONAL`, `DEGRADED`, `MAJOR_OUTAGE`) ve yanıt gecikmelerini (ping ms) canlı gösterir.

### 3. 📡 İSS (ISP) & Altyapı Kesinti Takibi
- **Türkiye**: Türk Telekom (Ulusal Omurga), Turkcell Superonline, TurkNet GigaFiber, Vodafone TR, Türksat Kablonet.
- **Global**: AT&T, Lumen Tier-1, Deutsche Telekom, Orange.
- Anomali skorları (%0-%100), paket kayıp oranları ve kullanıcı şikayet yoğunlukları.

### 4. 📰 Son Dakika Teknoloji & Siber İstihbarat Akışı
- *The Hacker News, BleepingComputer, DarkReading, Ars Technica, Hacker News* gibi güvenilir kaynaklardan canlı haber toplayıcı.
- Başlıkları otomatik NLP ile etiketler (`#ZERO-DAY`, `#RANSOMWARE`, `#DATA-BREACH`, `#DDOS`, `#AI-INTEL`).
- Anlık arama ve etiket filtreleme desteği.

### 5. 🔍 Zero-Day & Kritik CVE Güvenlik Açıkları
- NIST NVD ve CISA güvenlik bültenlerinden CVSS 9.0+ kritik açıklar ve sıfırıncı gün tehditleri.

### 6. 🩺 Otonom Sağlık & Self-Healing (Kendi Kendini Onarma) Motoru
- Tüm veri toplayıcıları periyodik olarak denetlenir.
- Bir kaynak çöktüğünde veya yanıt vermediğinde:
  1. Önce otomatik *exponential backoff* ve yeniden deneme uygular.
  2. Yanıt alınamazsa otomatik olarak **Yedek Ayna (Fallback Mirror)** kaynağına geçer.
  3. Çözülemeyen durumlarda ekranda **DEFCON kritik uyarı** fırlatır ve konsolda **"MÜDAHALE ET"** manuel onarım butonu sunar.

---

## 🕹️ Retro Kullanıcı Deneyimi (UI/UX)
- **4 Özel Retro Tema**:
  - 🟢 `PHOSPHOR GREEN` (Klasik CRT Mainframe)
  - 🟠 `AMBER VT100` (80'ler VT100 Terminali)
  - 🔵 `CYBERPUNK` (Fütüristik Neon Cyan/Magenta)
  - 🟩 `MATRIX` (Karanlık Siber Kod Matrisi)
- **CRT Scanline & Vignette**: Gerçek tüplü monitör tarama çizgisi ve kenar karartma efekti (açıp kapatılabilir).
- **8-Bit Retro Ses Efektleri**: Web Audio API ile klavye tıklamaları, radar pingleme sesleri ve DEFCON-1 alarm sirenleri.
- **DEFCON Tehdit Seviyesi Göstergesi**: Aktif tehdit yoğunluğuna göre dinamik seviye belirleme (DEFCON 1-5).
- **Test Alarm Butonu**: DEFCON-1 acil durum bildirimini ve alarmını tek tıkla simüle etme.

---

## 🚀 Çalıştırma Talimatları

### Hızlı Başlatma (Windows)
Klasördeki `start.bat` dosyasına çift tıklayarak uygulamayı tek adımda başlatabilirsiniz.

Veya terminalden:
```bash
# Bağımlılıkları yükleyin (ilk kurulum için)
npm install

# Sunucuyu ve Web Arayüzünü Başlatın
npm start
```
Tarayıcınızda: **`http://localhost:5000`** adresine gidin.

### Geliştirici Modu (Hot-Reload)
```bash
npm run dev
```
- Frontend: `http://localhost:3000`
- Backend API & WebSocket: `http://localhost:5000`
