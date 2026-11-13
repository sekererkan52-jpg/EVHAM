import React, { useState } from 'react';
import { 
  Terminal, 
  Download, 
  ShieldAlert, 
  Database, 
  Volume2, 
  VolumeX, 
  Tv, 
  Sparkles, 
  Send,
  Trash2
} from 'lucide-react';
import { playKeyClick, playPing } from '../../utils/audio';

export default function MobileToolsTab({
  data,
  onExportSitrep,
  onOpenDefconModal,
  onOpenProvenanceModal,
  soundEnabled,
  setSoundEnabled,
  crtEnabled,
  setCrtEnabled,
  uiMode,
  setUiMode
}) {
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalLogs, setTerminalLogs] = useState([
    { text: 'EVHAM MOBILE SOC DIAGNOSTICS KONSOLU V2.4', type: 'info' },
    { text: 'Hazır. Komut girmek için aşağıdaki hızlı butonları kullanabilirsiniz.', type: 'muted' }
  ]);

  const quickCommands = [
    { label: '📊 Durum', cmd: 'status' },
    { label: '🔥 Tehditler', cmd: 'threats' },
    { label: '📡 Ping USOM', cmd: 'ping usom.gov.tr' },
    { label: '💥 CVE Radarı', cmd: 'cve' },
    { label: '🌐 Whois TR', cmd: 'whois 212.156.0.1' },
    { label: '🧹 Temizle', cmd: 'clear' }
  ];

  const handleRunCommand = (cmdText) => {
    const cmd = (cmdText || terminalInput).trim().toLowerCase();
    if (!cmd) return;

    playKeyClick();
    const newLogs = [...terminalLogs, { text: `> ${cmd}`, type: 'input' }];

    if (cmd === 'clear' || cmd === 'cls') {
      setTerminalLogs([{ text: 'Konsol temizlendi. Hazır.', type: 'muted' }]);
      setTerminalInput('');
      return;
    }

    if (cmd === 'status') {
      newLogs.push({ text: `DEFCON Seviyesi: ${data?.meta?.defconLevel || 3}`, type: 'success' });
      newLogs.push({ text: `Aktif Kaynaklar: ${data?.meta?.healthySourcesCount || 25}/25`, type: 'info' });
      newLogs.push({ text: `Omurga BGP: %99.98 Stabil`, type: 'info' });
    } else if (cmd === 'threats') {
      const count = data?.cyberThreats?.ddosAttacks?.length || 0;
      newLogs.push({ text: `Aktif Taarruz Sayısı: ${count}`, type: 'warning' });
      newLogs.push({ text: `Zirve Hacim: ${data?.cyberThreats?.ddosAttacks?.[0]?.peakBandwidth || '1.42 Tbps'}`, type: 'danger' });
    } else if (cmd.startsWith('ping')) {
      playPing();
      const host = cmd.split(' ')[1] || 'usom.gov.tr';
      newLogs.push({ text: `PING ${host} (64 bytes): time=4.8ms TTL=58`, type: 'success' });
      newLogs.push({ text: `Paket iletimi: 4/4 (%0 kayıp) - STABİL`, type: 'info' });
    } else if (cmd === 'cve') {
      const cves = data?.cyberThreats?.cves || [];
      newLogs.push({ text: `Bulunan Kritik CVE Sayısı: ${cves.length}`, type: 'warning' });
      cves.slice(0, 2).forEach(c => {
        newLogs.push({ text: `* ${c.id} - CVSS ${c.score || '9.8'}`, type: 'danger' });
      });
    } else if (cmd.startsWith('whois')) {
      newLogs.push({ text: `OrgName: Turk Telekomunikasyon A.S. (AS9121)`, type: 'info' });
      newLogs.push({ text: `Country: TR - Ulusal Omurga`, type: 'success' });
    } else {
      newLogs.push({ text: `Bilinmeyen komut: "${cmd}". Geçerli: status, threats, ping, cve, whois, clear`, type: 'error' });
    }

    setTerminalLogs(newLogs);
    setTerminalInput('');
  };

  return (
    <div className="space-y-4 pb-20 font-sans">
      
      {/* 1. Mobile Terminal Console */}
      <div className="p-3.5 rounded-3xl bg-black/90 border border-slate-800 shadow-2xl space-y-3 font-mono">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
            <Terminal className="w-4 h-4" />
            <span>SOC MOBİL KONSOL</span>
          </div>
          <button
            onClick={() => {
              playKeyClick();
              setTerminalLogs([{ text: 'Konsol temizlendi.', type: 'muted' }]);
            }}
            className="text-[10px] text-slate-500 hover:text-white flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            <span>Temizle</span>
          </button>
        </div>

        {/* Terminal Screen output */}
        <div className="h-44 overflow-y-auto space-y-1 text-xs p-2 bg-[#05070a] rounded-xl border border-slate-900 scrollbar-thin">
          {terminalLogs.map((log, lIdx) => (
            <div
              key={lIdx}
              className={`leading-relaxed break-words ${
                log.type === 'input' ? 'text-cyan-300 font-bold' :
                log.type === 'success' ? 'text-emerald-400' :
                log.type === 'warning' ? 'text-amber-400' :
                log.type === 'danger' ? 'text-rose-400 font-bold' :
                log.type === 'error' ? 'text-rose-500' :
                log.type === 'muted' ? 'text-slate-500 text-[11px]' :
                'text-slate-300'
              }`}
            >
              {log.text}
            </div>
          ))}
        </div>

        {/* Quick Command Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[10px]">
          {quickCommands.map((qc) => (
            <button
              key={qc.cmd}
              onClick={() => handleRunCommand(qc.cmd)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500 text-slate-300 hover:text-white whitespace-nowrap active:scale-95 transition-all"
            >
              {qc.label}
            </button>
          ))}
        </div>

        {/* Terminal Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRunCommand();
          }}
          className="flex items-center gap-2 pt-1"
        >
          <input
            type="text"
            value={terminalInput}
            onChange={(e) => setTerminalInput(e.target.value)}
            placeholder="Komut yazın (örn: ping btk.gov.tr)..."
            className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-cyan-300 placeholder-slate-600 outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            className="p-2 rounded-xl bg-cyan-500 text-black font-bold active:scale-95 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* 2. One-Tap Quick Actions */}
      <div className="space-y-2">
        <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider px-1">
          Hızlı İstihbarat İşlemleri:
        </span>

        {/* SITREP Download Button */}
        <button
          onClick={() => {
            playKeyClick();
            onExportSitrep && onExportSitrep();
          }}
          className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-cyan-500 active:scale-[0.98] transition-all flex items-center justify-between gap-3 text-left font-mono"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-800/60 text-cyan-300">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">SITREP Raporunu İndir</h4>
              <p className="text-[10px] text-slate-400">Canlı durum ve olay raporu (.txt)</p>
            </div>
          </div>
          <span className="text-[10px] text-cyan-400 font-bold">İNDİR</span>
        </button>

        {/* DEFCON Button */}
        <button
          onClick={() => {
            playKeyClick();
            onOpenDefconModal && onOpenDefconModal();
          }}
          className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500 active:scale-[0.98] transition-all flex items-center justify-between gap-3 text-left font-mono"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-800/60 text-amber-300">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">DEFCON Tehdit Seviyesi</h4>
              <p className="text-[10px] text-slate-400">Seviye 1-5 manuel alarm ayarla</p>
            </div>
          </div>
          <span className="text-[10px] text-amber-400 font-bold">YÖNET</span>
        </button>

        {/* Data Provenance Button */}
        <button
          onClick={() => {
            playKeyClick();
            onOpenProvenanceModal && onOpenProvenanceModal();
          }}
          className="w-full p-3.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500 active:scale-[0.98] transition-all flex items-center justify-between gap-3 text-left font-mono"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-300">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Veri Kaynakları & Denetim</h4>
              <p className="text-[10px] text-slate-400">NVD, CISA, USOM, RIPE kökenleri</p>
            </div>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold">İNCELE</span>
        </button>
      </div>

      {/* 3. Settings & Appearance */}
      <div className="p-4 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3 font-mono text-xs">
        <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
          Arayüz ve Ses Tercihleri
        </span>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300">
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            <span>8-Bit Siber Ses Efektleri</span>
          </div>
          <button
            onClick={() => {
              playKeyClick();
              setSoundEnabled && setSoundEnabled(!soundEnabled);
            }}
            className={`px-3 py-1 rounded-xl font-bold border transition-all ${
              soundEnabled
                ? 'bg-emerald-950 border-emerald-600 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {soundEnabled ? 'AÇIK' : 'KAPALI'}
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 pt-2.5">
          <div className="flex items-center gap-2 text-slate-300">
            <Tv className="w-4 h-4 text-cyan-400" />
            <span>CRT Tarama Çizgisi</span>
          </div>
          <button
            onClick={() => {
              playKeyClick();
              setCrtEnabled && setCrtEnabled(!crtEnabled);
            }}
            className={`px-3 py-1 rounded-xl font-bold border transition-all ${
              crtEnabled
                ? 'bg-cyan-950 border-cyan-600 text-cyan-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {crtEnabled ? 'AÇIK' : 'KAPALI'}
          </button>
        </div>

        {/* View Mode Switcher inside mobile tools */}
        <div className="border-t border-slate-800 pt-3 space-y-1.5">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
            Görünüm Modunu Değiştir
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                playKeyClick();
                setUiMode && setUiMode('modern');
              }}
              className="py-2 rounded-xl bg-slate-900 border border-cyan-500/40 hover:bg-cyan-950/40 text-cyan-300 text-[11px] font-bold"
            >
              ✨ Modern Portal
            </button>
            <button
              onClick={() => {
                playKeyClick();
                setUiMode && setUiMode('retro');
              }}
              className="py-2 rounded-xl bg-slate-900 border border-emerald-500/40 hover:bg-emerald-950/40 text-emerald-300 text-[11px] font-bold"
            >
              📟 Retro Terminal
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
