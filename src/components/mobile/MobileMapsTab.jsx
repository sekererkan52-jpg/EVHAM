import React, { useState } from 'react';
import { Globe, MapPin, Activity, Zap, ShieldAlert, Radio } from 'lucide-react';
import TurkeyThreatMap from '../TurkeyThreatMap';
import GlobalThreatMapBox from '../GlobalThreatMapBox';
import { playKeyClick } from '../../utils/audio';

export default function MobileMapsTab({
  data,
  onSelectAttack,
  onSelectNode
}) {
  const [mapMode, setMapMode] = useState('TURKEY'); // 'TURKEY' or 'GLOBAL'
  const [selectedCity, setSelectedCity] = useState('IST');

  const cities = [
    { id: 'IST', name: 'İstanbul', latency: '2.1 ms', throughput: '4.8 Tbps', status: 'OPERATIONAL' },
    { id: 'ANK', name: 'Ankara', latency: '4.5 ms', throughput: '2.4 Tbps', status: 'OPERATIONAL' },
    { id: 'IZM', name: 'İzmir', latency: '6.8 ms', throughput: '1.9 Tbps', status: 'OPERATIONAL' },
    { id: 'BUR', name: 'Bursa', latency: '5.2 ms', throughput: '850 Gbps', status: 'OPERATIONAL' },
    { id: 'ANT', name: 'Antalya', latency: '9.4 ms', throughput: '620 Gbps', status: 'OPERATIONAL' },
    { id: 'DIY', name: 'Diyarbakır', latency: '14.2 ms', throughput: '410 Gbps', status: 'OPERATIONAL' }
  ];

  const currentCity = cities.find(c => c.id === selectedCity) || cities[0];

  return (
    <div className="space-y-4 pb-20 font-sans">
      
      {/* 1. Map Mode Segmented Controller */}
      <div className="flex items-center p-1 rounded-2xl bg-slate-900 border border-slate-800 text-xs font-mono">
        <button
          onClick={() => {
            playKeyClick();
            setMapMode('TURKEY');
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 ${
            mapMode === 'TURKEY'
              ? 'bg-gradient-to-r from-red-600 to-rose-700 text-white shadow-md shadow-red-600/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <span>🇹🇷 Türkiye Omurgası</span>
        </button>
        <button
          onClick={() => {
            playKeyClick();
            setMapMode('GLOBAL');
          }}
          className={`flex-1 py-2.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1.5 ${
            mapMode === 'GLOBAL'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Küresel Taarruz</span>
        </button>
      </div>

      {/* 2. Map Render View */}
      {mapMode === 'TURKEY' ? (
        <div className="space-y-3">
          {/* Turkey Map Container */}
          <div className="rounded-3xl overflow-hidden border border-slate-800 bg-slate-950/80 shadow-2xl">
            <TurkeyThreatMap
              data={data}
              heightClass="min-h-[460px] h-[480px]"
            />
          </div>

          {/* Touch-Friendly City Quick Selector */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider px-1">
              Düğüm Seç ve Telemetriyi İncele:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {cities.map((city) => (
                <button
                  key={city.id}
                  onClick={() => {
                    playKeyClick();
                    setSelectedCity(city.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap transition-all border ${
                    selectedCity === city.id
                      ? 'bg-red-950 border-red-500 text-red-300 font-bold shadow-sm'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>

          {/* Selected City Telemetry Card */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5 font-mono">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-400" />
                <span className="text-sm font-bold text-white">{currentCity.name} Omurga Düğümü</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                {currentCity.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <span className="text-[9px] text-slate-500 block">FİBER GEÇİŞ HACMİ</span>
                <span className="text-sm font-bold text-cyan-400">{currentCity.throughput}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                <span className="text-[9px] text-slate-500 block">ANKARA GECİKMESİ</span>
                <span className="text-sm font-bold text-emerald-400">{currentCity.latency}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Global Threat Map */}
          <div className="rounded-3xl overflow-hidden border border-slate-800 bg-slate-950/80 shadow-2xl">
            <GlobalThreatMapBox
              attacks={data?.cyberThreats?.ddosAttacks || []}
              onSelectAttack={onSelectAttack}
              heightClass="min-h-[460px] h-[500px]"
            />
          </div>

          {/* Top Vectors Callout */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between text-slate-300 font-bold">
              <span>Balistik Saldırı Vektörleri</span>
              <span className="text-rose-400">Canlı Yayılım</span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Dünya haritasındaki yaylar kaynak ülkelerden Türkiye ve küresel finans/bulut hedeflerine doğru fırlatılan anlık paket taarruzlarını simgeler.
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
