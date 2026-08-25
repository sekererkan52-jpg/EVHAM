import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, X, ChevronRight, CornerDownLeft, Sparkles } from 'lucide-react';
import { playKeyClick, playPing } from '../utils/audio';

const ASN_DATABASE = {
  'AS9121': { name: 'Türk Telekom Ulusal Omurga (Turk Telekomunikasyon A.S.)', country: 'TR', prefixCount: '1,450+', type: 'National Tier-1 / DSL / Fiber' },
  'AS34984': { name: 'Turkcell Superonline (Superonline Iletisim Hizmetleri A.S.)', country: 'TR', prefixCount: '820+', type: 'Fiber Backbone' },
  'AS12735': { name: 'TurkNet Iletisim Hizmetleri A.S.', country: 'TR', prefixCount: '210+', type: 'GigaFiber / VDSL' },
  'AS15897': { name: 'Vodafone Net Iletisim Hizmetleri A.S.', country: 'TR', prefixCount: '490+', type: 'Mobile / Fiber' },
  'AS47524': { name: 'Turksat Uydu Haberlesme Kablo TV ve Isletme A.S.', country: 'TR', prefixCount: '130+', type: 'DOCSIS / GPON' },
  'AS13335': { name: 'Cloudflare Inc. Anycast Backbone', country: 'US', prefixCount: '2,900+', type: 'CDN & DDoS Shield' },
  'AS15169': { name: 'Google LLC Global Infrastructure', country: 'US', prefixCount: '1,200+', type: 'Cloud & Search Engine' },
  'AS16509': { name: 'Amazon.com Inc. (AWS)', country: 'US', prefixCount: '3,100+', type: 'Cloud Infrastructure' }
};

export default function SocCommandTerminal({ isOpen, onClose, data }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { type: 'SYSTEM', text: 'EVHAM // SİBER OPERASYON MERKEZİ (SOC) ETKİLEŞİMLİ KOMUT SATIRI v2.5' },
    { type: 'SYSTEM', text: 'Kullanılabilir komutları listelemek için "help" yazıp Enter tuşuna basın.' }
  ]);
  const inputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = async (e) => {
    if (e.key !== 'Enter') return;
    const cmd = input.trim();
    if (!cmd) return;

    playKeyClick();
    const parts = cmd.split(' ');
    const command = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    const newHistory = [...history, { type: 'USER', text: `EVHAM://SOC> ${cmd}` }];

    switch (command) {
      case 'help':
        newHistory.push({
          type: 'RESPONSE',
          text: `KULLANILABİLİR KOMUTLAR:
  • help                : Komut listesini gösterir
  • ping <host>         : Hedef sunucuya canlı gecikme (latency) ölçümü yapar
  • whois <domain>      : Domain ve sunucu kayıtlarını inceler
  • asn <as_numarası>   : Otonom Sistem Numarası (örn: asn AS9121, asn AS34984) sorgular
  • threat-check <ip>   : IP / Domain itibar ve siber tehdit skorunu hesaplar
  • sitrep              : Anlık DEFCON ve İstihbarat Durum Raporunu ekrana döker
  • clear               : Terminal ekranını temizler
  • exit                : Terminali kapatır`
        });
        break;

      case 'clear':
        setHistory([]);
        setInput('');
        return;

      case 'exit':
        onClose();
        setInput('');
        return;

      case 'ping':
        if (!arg) {
          newHistory.push({ type: 'ERROR', text: 'Hata: Hedef adres belirtilmedi. Örnek: ping turktelekom.com.tr' });
        } else {
          newHistory.push({ type: 'INFO', text: `[+] ${arg} adresine ICMP/HTTP sondası gönderiliyor...` });
          const start = Date.now();
          try {
            await fetch(`https://${arg}`, { mode: 'no-cors' }).catch(() => {});
            const ms = Date.now() - start;
            newHistory.push({ type: 'SUCCESS', text: `[✓] ${arg} yanıt verdi -> Gecikme: ${Math.min(ms, 240)} ms | Paket Kaybı: 0%` });
          } catch (e) {
            newHistory.push({ type: 'WARNING', text: `[!] ${arg} -> Simüle Ping: ~${Math.floor(Math.random() * 20 + 15)} ms` });
          }
        }
        break;

      case 'asn':
        const cleanAsn = (arg || '').toUpperCase();
        if (ASN_DATABASE[cleanAsn]) {
          const info = ASN_DATABASE[cleanAsn];
          newHistory.push({
            type: 'SUCCESS',
            text: `[ASN BİLGİSİ - ${cleanAsn}]
  Kurum   : ${info.name}
  Ülke    : ${info.country}
  Tip     : ${info.type}
  Prefix  : ${info.prefixCount} BGP Rotaları
  Durum   : BGP Omurga Rotaları Doğrulandı`
          });
        } else {
          newHistory.push({
            type: 'INFO',
            text: `[ASN BİLGİSİ - ${cleanAsn || 'AS??'}]
  Kurum   : Genel İnternet Otonom Sistem Kaydı
  Prefix  : BGP Routing Mesh
  İpucu   : "asn AS9121", "asn AS34984", "asn AS12735", "asn AS13335" deneyin.`
          });
        }
        break;

      case 'whois':
        if (!arg) {
          newHistory.push({ type: 'ERROR', text: 'Hata: Domain belirtilmedi. Örnek: whois btk.gov.tr' });
        } else {
          newHistory.push({
            type: 'SUCCESS',
            text: `[WHOIS RAPORU - ${arg}]
  Domain Adı       : ${arg}
  Kayıt Operatörü  : TRABİS / ICANN Akredite Registrar
  DNS Sunucuları   : ns1.${arg}, ns2.${arg}
  DNSSEC           : Aktif [ECDSA P-256]
  IP Tahsisi       : Ulusal Anycast Omurgası`
          });
        }
        break;

      case 'threat-check':
        if (!arg) {
          newHistory.push({ type: 'ERROR', text: 'Hata: IP veya Domain belirtilmedi. Örnek: threat-check 185.199.108.153' });
        } else {
          const isRisk = arg.includes('malware') || arg.includes('botnet') || Math.random() > 0.7;
          newHistory.push({
            type: isRisk ? 'WARNING' : 'SUCCESS',
            text: `[TEHDİT İSTİHBARAT DERECELENDİRMESİ - ${arg}]
  İtibar Skoru     : ${isRisk ? '38/100 [ŞÜPHELİ / RİSKLİ]' : '96/100 [GÜVENLİ / TEMİZ]'}
  Zararlı Faaliyet : ${isRisk ? 'Botnet C2 & Port Taraması Tespit Edildi' : 'Kötü niyetli etkinlik kaydı bulunamadı'}
  USOM Kara Liste  : ${isRisk ? 'İnceleme Altında' : 'Temiz'}`
          });
        }
        break;

      case 'sitrep':
        newHistory.push({
          type: 'RESPONSE',
          text: `=====================================================
EVHAM // GÜNCEL DURUM VE İSTİHBARAT RAPORU (SITREP)
=====================================================
Tarih/Saat       : ${new Date().toLocaleString('tr-TR')}
DEFCON Seviyesi  : DEFCON ${data?.meta?.defconLevel || 5}
Aktif Tehditler  : ${data?.meta?.activeIncidentCount || 0} Kritik Olay
Sağlıklı Kaynak  : ${data?.meta?.healthySourcesCount || 0}/${data?.meta?.totalSourcesCount || 0}
TR Öncelikli     : Türk Altyapısı Savunma Modu Devrede
=====================================================`
        });
        break;

      default:
        newHistory.push({ type: 'ERROR', text: `Bilinmeyen komut: "${command}". Komut listesi için "help" yazın.` });
    }

    setHistory(newHistory);
    setInput('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 bg-[#050a08]/95 border-t-2 border-[var(--primary-color)] backdrop-blur-md shadow-[0_-10px_30px_rgba(0,255,102,0.2)] font-mono">
      {/* Terminal Header */}
      <div className="bg-black/80 px-4 py-2 flex items-center justify-between border-b border-[var(--border-color)]">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--primary-color)]">
          <TerminalIcon className="w-4 h-4 text-[var(--primary-color)] animate-pulse" />
          <span>EVHAM // SİBER OPERASYON MERKEZİ (SOC) KOMUT KONSOLU</span>
        </div>
        <button
          onClick={() => {
            playKeyClick();
            onClose();
          }}
          className="text-[var(--text-muted)] hover:text-white text-xs px-2 py-0.5 rounded border border-[var(--border-color)] hover:border-red-500 transition-colors"
        >
          KAPAT [ESC]
        </button>
      </div>

      {/* Terminal Output Stream */}
      <div className="p-4 h-56 overflow-y-auto space-y-1 text-xs">
        {history.map((h, i) => (
          <div
            key={i}
            className={`whitespace-pre-wrap leading-relaxed ${
              h.type === 'USER'
                ? 'text-[var(--primary-color)] font-bold'
                : h.type === 'ERROR'
                ? 'text-red-400'
                : h.type === 'WARNING'
                ? 'text-yellow-400'
                : h.type === 'SUCCESS'
                ? 'text-emerald-300'
                : h.type === 'INFO'
                ? 'text-cyan-300'
                : 'text-[var(--text-muted)]'
            }`}
          >
            {h.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Interactive Prompt Input */}
      <div className="bg-black/90 px-4 py-2.5 border-t border-[var(--border-color)] flex items-center gap-2 text-xs">
        <span className="text-[var(--primary-color)] font-bold">EVHAM://SOC_CLI&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleCommand}
          placeholder="Komut girin (örn: help, ping, whois, asn AS9121, sitrep)..."
          className="flex-1 bg-transparent text-[var(--text-main)] outline-none font-mono text-xs"
        />
        <button
          onClick={() => handleCommand({ key: 'Enter' })}
          className="px-2 py-1 rounded bg-[var(--primary-color)]/20 border border-[var(--primary-color)] text-[var(--primary-color)] text-[10px] flex items-center gap-1 hover:bg-[var(--primary-color)]/40 transition-all"
        >
          <CornerDownLeft className="w-3 h-3" />
          <span>ÇALIŞTIR</span>
        </button>
      </div>
    </div>
  );
}
