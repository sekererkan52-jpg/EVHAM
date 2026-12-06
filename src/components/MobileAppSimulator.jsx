import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  RotateCw, 
  X, 
  ZoomIn, 
  ZoomOut, 
  Share2, 
  Download, 
  Wifi, 
  ExternalLink,
  ShieldCheck,
  QrCode,
  Layers,
  Sparkles,
  Check
} from 'lucide-react';
import { playKeyClick } from '../utils/audio';

export default function MobileAppSimulator({ isOpen, onClose }) {
  const [device, setDevice] = useState('iphone16'); // iphone16, galaxyS24, pixel9, tablet
  const [isLandscape, setIsLandscape] = useState(false);
  const [scale, setScale] = useState(85);
  const [showQrGuide, setShowQrGuide] = useState(false);
  const [copied, setCopied] = useState(false);
  const [simMode, setSimMode] = useState('mobile'); // 'mobile' or 'modern'

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000';

  const devices = {
    iphone16: {
      name: 'iPhone 16 Pro',
      brand: 'Apple iOS',
      width: 393,
      height: 852,
      radius: 'rounded-[50px]',
      island: true
    },
    galaxyS24: {
      name: 'Samsung Galaxy S24',
      brand: 'Android OneUI',
      width: 412,
      height: 915,
      radius: 'rounded-[44px]',
      island: false
    },
    pixel9: {
      name: 'Google Pixel 9 Pro',
      brand: 'Google Android',
      width: 412,
      height: 892,
      radius: 'rounded-[46px]',
      island: false
    },
    tablet: {
      name: 'iPad / Tablet SOC',
      brand: 'Tablet View',
      width: 768,
      height: 1024,
      radius: 'rounded-[36px]',
      island: false
    }
  };

  const selectedDevice = devices[device] || devices.iphone16;
  const frameWidth = isLandscape ? selectedDevice.height : selectedDevice.width;
  const frameHeight = isLandscape ? selectedDevice.width : selectedDevice.height;

  const copyUrl = () => {
    playKeyClick();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-2 sm:p-4 pt-[max(1rem,env(safe-area-inset-top))] overflow-y-auto font-sans">
      <div className="w-full max-w-6xl h-full max-h-[96vh] flex flex-col bg-[#030712] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        
        {/* Top Simulator Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-slate-800 bg-slate-950/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Smartphone className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <span>EVHAM Mobil Uygulama Test Laboratuvarı</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700 font-mono font-bold">
                  PWA AKTİF
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Gerçek zamanlı cihaz emülatörü & fiziksel telefon test arayüzü
              </p>
            </div>
          </div>

          {/* Controls: Device select, orientation, scale, close */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Device Selector */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-mono">
              {Object.entries(devices).map(([key, d]) => (
                <button
                  key={key}
                  onClick={() => {
                    playKeyClick();
                    setDevice(key);
                  }}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    device === key
                      ? 'bg-cyan-500 text-black font-bold shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {d.name.split(' ')[0]}
                </button>
              ))}
            </div>

            {/* Simulation Interface Mode Toggle */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-mono">
              <button
                onClick={() => {
                  playKeyClick();
                  setSimMode('mobile');
                }}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  simMode === 'mobile'
                    ? 'bg-purple-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                📱 Mobil App
              </button>
              <button
                onClick={() => {
                  playKeyClick();
                  setSimMode('modern');
                }}
                className={`px-2.5 py-1 rounded-lg transition-all ${
                  simMode === 'modern'
                    ? 'bg-cyan-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                ✨ Portal
              </button>
            </div>

            {/* Rotate Orientation */}
            <button
              onClick={() => {
                playKeyClick();
                setIsLandscape(!isLandscape);
              }}
              title="Yönü Değiştir (Dikey / Yatay)"
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white transition-all text-xs flex items-center gap-1 font-mono"
            >
              <RotateCw className="w-4 h-4" />
              <span className="hidden sm:inline">{isLandscape ? 'Yatay' : 'Dikey'}</span>
            </button>

            {/* Scale Controls */}
            <div className="hidden sm:flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-mono">
              <button
                onClick={() => setScale(Math.max(60, scale - 10))}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                title="Küçült"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1 text-[11px] text-cyan-300 font-bold">%{scale}</span>
              <button
                onClick={() => setScale(Math.min(100, scale + 10))}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                title="Büyüt"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* QR Guide Toggle */}
            <button
              onClick={() => {
                playKeyClick();
                setShowQrGuide(!showQrGuide);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                showQrGuide
                  ? 'bg-purple-950 border-purple-600 text-purple-200'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-purple-500/40'
              }`}
            >
              <QrCode className="w-4 h-4 text-purple-400" />
              <span>Gerçek Telefonda Aç</span>
            </button>

            {/* Close Button */}
            <button
              onClick={() => {
                playKeyClick();
                onClose();
              }}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-rose-500 text-slate-400 hover:text-rose-400 transition-all ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Body */}
        <div className="flex-1 min-h-0 relative flex flex-col md:flex-row items-center justify-center p-4 overflow-auto bg-gradient-to-b from-[#030712] via-[#080d1a] to-[#030712]">
          
          {/* Real Phone Connection Guide Side Panel (when opened) */}
          {showQrGuide && (
            <div className="w-full md:w-80 bg-slate-900/90 border border-purple-500/30 rounded-2xl p-4 m-2 text-xs font-mono space-y-3 shrink-0 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-purple-300 flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-purple-400" />
                  Kendi Telefonunuzda Test Edin
                </span>
                <button onClick={() => setShowQrGuide(false)} className="text-slate-500 hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-slate-300 text-[11px] leading-relaxed">
                Aynı Wi-Fi ağına bağlıyken akıllı telefonunuzun tarayıcısından bilgisayarınızın yerel IP adresini açın:
              </p>

              <div className="p-2.5 rounded-xl bg-black/60 border border-slate-800 flex items-center justify-between gap-2">
                <span className="text-cyan-300 font-bold truncate text-[11px]">
                  {currentUrl}
                </span>
                <button
                  onClick={copyUrl}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-bold flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Share2 className="w-3 h-3" />}
                  <span>{copied ? 'KOPYALANDI' : 'KOPYALA'}</span>
                </button>
              </div>

              <div className="space-y-2 pt-1 border-t border-slate-800 text-[11px]">
                <div className="font-bold text-white">📱 Mobil Uygulama Olarak Yükleme:</div>
                <div className="text-slate-400 space-y-1">
                  <div>
                    <strong className="text-emerald-400">Android Chrome:</strong> Menü (üç nokta) ➔ <span className="text-white font-semibold">"Uygulamayı Yükle"</span> veya <span className="text-white font-semibold">"Ana Ekrana Ekle"</span>
                  </div>
                  <div>
                    <strong className="text-cyan-400">iOS Safari:</strong> Paylaş butonu ➔ <span className="text-white font-semibold">"Ana Ekrana Ekle"</span>
                  </div>
                </div>
              </div>

              <div className="p-2 rounded-xl bg-purple-950/40 border border-purple-800/40 text-[10px] text-purple-200">
                ✨ Tam ekran native mobil uygulama olarak çalışır, internet kesintisinde dahi PWA önbelleği devrededir.
              </div>
            </div>
          )}

          {/* Simulated Mobile Device Frame */}
          <div 
            className="relative transition-all duration-300 ease-out flex items-center justify-center shrink-0 my-auto"
            style={{
              transform: `scale(${scale / 100})`,
              transformOrigin: 'center center'
            }}
          >
            {/* Outer Hardware Phone Body */}
            <div 
              className={`relative bg-[#0d131f] border-[10px] border-[#1e293b] shadow-[0_0_60px_rgba(0,0,0,0.9),0_0_20px_rgba(6,182,212,0.15)] ${selectedDevice.radius} overflow-hidden`}
              style={{
                width: `${frameWidth}px`,
                height: `${frameHeight}px`
              }}
            >
              {/* Dynamic Island / Camera Notch */}
              {selectedDevice.island && !isLandscape && (
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 z-50 w-28 h-6 bg-black rounded-full flex items-center justify-between px-2.5 shadow-md">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#051124] ring-1 ring-white/10" />
                  <div className="w-2 h-2 rounded-full bg-emerald-500/80 animate-pulse" />
                </div>
              )}

              {/* Status Bar */}
              <div className="absolute top-0 inset-x-0 h-9 z-40 px-6 flex items-center justify-between text-[11px] font-mono text-slate-300 select-none bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
                <span className="font-bold">22:45</span>
                <div className="flex items-center gap-2">
                  <Wifi className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="font-bold text-[10px] text-emerald-400">5G</span>
                  <div className="w-5 h-2.5 border border-slate-400 rounded-sm p-0.5 flex items-center">
                    <div className="w-full h-full bg-emerald-400 rounded-2xs" />
                  </div>
                </div>
              </div>

              {/* Real Running Web App inside iframe (isolated responsive viewport) */}
              <iframe
                key={simMode}
                src={`${currentUrl}?mode=${simMode}`}
                title="EVHAM Mobile Live App"
                className="w-full h-full border-0 bg-[#060a12] pt-6 pb-2 select-text"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
              />

              {/* Bottom iOS / Android Home Indicator Bar */}
              <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-400/50 rounded-full z-50 pointer-events-none" />
            </div>
          </div>

        </div>

        {/* Footer Info */}
        <div className="px-5 py-2.5 border-t border-slate-800/80 bg-slate-950/60 flex items-center justify-between text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Cihaz: <strong className="text-white">{selectedDevice.name}</strong> ({frameWidth} x {frameHeight} px)</span>
          </div>
          <span className="text-cyan-400 hidden sm:inline">
            EVHAM CTI Standalone Mobile Web Application
          </span>
        </div>

      </div>
    </div>
  );
}
