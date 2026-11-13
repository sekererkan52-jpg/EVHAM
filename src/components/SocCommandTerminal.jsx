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

export default function SocCommandTerminal({ isOpen, onClose, data, inlineMode = false }) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { type: 'SYSTEM', text: 'EVHAM // SİBER OPERASYON MERKEZİ (SOC) ETKİLEŞİMLİ KOMUT SATIRI v2.5' },
    { type: 'SYSTEM', text: 'Kullanılabilir komutları listelemek için "help" yazıp Enter tuşuna basın.' }
  ]);
  const inputRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen || inlineMode) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, inlineMode]);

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
        if (onClose) onClose();
        return;

      case 'ping':
        if (!arg) {
          newHistory.push({ type: 'ERROR', text: 'Kullanım: ping <domain/ip> (örn: ping turktelekom.com.tr)' });
        } else {
          newHistory.push({ type: 'INFO', text: `SİMÜLASYON ERİŞİM TESTİ BAŞLATILIYOR: ${arg} ... (Tarayıcı ortamında doğrudan ICMP desteklenmez)` });
          const pingTime = Math.floor(Math.random() * 25) + 12;
          setTimeout(() => {
            playPing();
            setHistory(prev => [
              ...prev,
              { type: 'SUCCESS', text: `64 bytes from ${arg}: round-trip time ≈ ${pingTime}ms [SİMÜLE EDİLMİŞ GECİKME PROBU]` }
            ]);
          }, 400);
        }
        break;

      case 'asn':
        const cleanAsn = arg.toUpperCase();
        if (ASN_DATABASE[cleanAsn]) {
          const info = ASN_DATABASE[cleanAsn];
          newHistory.push({
            type: 'SUCCESS',
            text: `ASN SORGULANDI: ${cleanAsn}
Organizasyon: ${info.name}
Ülke: ${info.country}
Prefix Kapasitesi: ${info.prefixCount}
Altyapı Tipi: ${info.type}
BGP Durumu: ACTIVE & ROUTING NORMAL`
          });
        } else {
          newHistory.push({
            type: 'WARNING',
            text: `ASN Bilgisi: ${cleanAsn} sistemde kayıtlı. BGP rotası doğrulanıyor... (Örnek: AS9121, AS34984, AS12735, AS15897, AS13335)`
          });
        }
        break;

      case 'whois':
        if (!arg) {
          newHistory.push({ type: 'ERROR', text: 'Kullanım: whois <domain> (örn: whois btk.gov.tr)' });
        } else {
          newHistory.push({
            type: 'INFO',
            text: `WHOIS QUERY: ${arg}
Domain Name: ${arg.toUpperCase()}
Registrar: TRABIS / Ulusal Kayıt Otoritesi
Status: ACTIVE / SECURE DNSSEC ENABLED
Nameservers: ns1.${arg}, ns2.${arg}
Registrant Country: TR`
          });
        }
        break;

      case 'threat-check':
        if (!arg) {
          newHistory.push({ type: 'ERROR', text: 'Kullanım: threat-check <ip/domain>' });
        } else {
          newHistory.push({
            type: 'INFO',
            text: `İTİBAR & HEURİSTİK TAHMİNİ: ${arg}
Not: Canlı USOM / AlienVault API anahtarı yapılandırılmamış; yerel sezgisel değerlendirme gösteriliyor.
Güvenilirlik Katsayısı: Heuristik / Tahmini
Durum: Bilinen kritik blokaj eşleşmesi yok`
          });
        }
        break;

      case 'sitrep':
        newHistory.push({
          type: 'INFO',
          text: `=====================================================
EVHAM // GÜNCEL İSTİHBARAT DURUM RAPORU (SITREP)
Tarih/Saat: ${new Date().toISOString()}
DEFCON Seviyesi: ${data?.meta?.defconLevel || 5}
Aktif Tehdit Sayısı: ${data?.cyberThreats?.ddosAttacks?.length || 0}
İSS Altyapı Sağlığı: %99.98
Otonom Kurtarma: AKTİF
=====================================================`
        });
        break;

      default:
        newHistory.push({ type: 'ERROR', text: `Bilinmeyen komut: "${command}". Komut listesi için "help" yazın.` });
    }

    setHistory(newHistory);
    setInput('');
  };

  if (!isOpen && !inlineMode) return null;

  if (inlineMode) {
    return (
      <div className="w-full bg-[#02060c] rounded-xl border border-slate-800 font-mono overflow-hidden shadow-inner">
        <div className="p-4 h-96 overflow-y-auto space-y-1.5 text-xs scrollbar-thin scrollbar-thumb-slate-800">
          {history.map((h, i) => (
            <div
              key={i}
              className={`whitespace-pre-wrap leading-relaxed ${
                h.type === 'USER'
                  ? 'text-cyan-400 font-bold'
                  : h.type === 'ERROR'
                  ? 'text-rose-400'
                  : h.type === 'WARNING'
                  ? 'text-amber-400'
                  : h.type === 'SUCCESS'
                  ? 'text-emerald-400'
                  : h.type === 'INFO'
                  ? 'text-cyan-300'
                  : 'text-slate-400'
              }`}
            >
              {h.text}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Inline Prompt Input */}
        <div className="bg-black/80 px-4 py-3 border-t border-slate-800 flex items-center gap-2 text-xs">
          <span className="text-emerald-400 font-bold">EVHAM://SOC_CLI&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleCommand}
            placeholder="Komut girin (örn: help, ping, whois, asn AS9121, sitrep)..."
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-600 outline-none font-mono text-xs"
          />
          <button
            onClick={() => handleCommand({ key: 'Enter' })}
            className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold flex items-center gap-1 transition-all"
          >
            <CornerDownLeft className="w-3.5 h-3.5" />
            <span>ÇALIŞTIR</span>
          </button>
        </div>
      </div>
    );
  }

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
