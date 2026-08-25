import React, { useRef, useEffect } from 'react';

// Country Coordinates on a normalized 1000x500 map canvas
const COUNTRY_COORDS = {
  TR: { x: 580, y: 195, name: 'Türkiye', flag: '🇹🇷' },
  US: { x: 230, y: 190, name: 'United States', flag: '🇺🇸' },
  DE: { x: 520, y: 160, name: 'Germany', flag: '🇩🇪' },
  NL: { x: 505, y: 155, name: 'Netherlands', flag: '🇳🇱' },
  UA: { x: 600, y: 160, name: 'Ukraine', flag: '🇺🇦' },
  JP: { x: 860, y: 200, name: 'Japan', flag: '🇯🇵' },
  GB: { x: 485, y: 150, name: 'United Kingdom', flag: '🇬🇧' },
  SG: { x: 775, y: 290, name: 'Singapore', flag: '🇸🇬' },
  BR: { x: 350, y: 340, name: 'Brazil', flag: '🇧🇷' },
  FR: { x: 500, y: 175, name: 'France', flag: '🇫🇷' },
  CN: { x: 770, y: 210, name: 'China', flag: '🇨🇳' },
  RU: { x: 680, y: 130, name: 'Russia', flag: '🇷🇺' },
  XX: { x: 120, y: 110, name: 'Anonymous Botnet', flag: '🏴‍☠️' }
};

export default function RetroThreatMap({ attacks = [], onSelectAttack }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let progress = 0;

    // 4K HiDPI scaling
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    const baseWidth = 900;
    const baseHeight = 320;
    canvas.width = baseWidth * dpr;
    canvas.height = baseHeight * dpr;
    ctx.scale(dpr, dpr);

    const render = () => {
      ctx.clearRect(0, 0, baseWidth, baseHeight);

      // 1. Background Grid & Radar Sweep Rings
      ctx.fillStyle = '#050a06';
      ctx.fillRect(0, 0, baseWidth, baseHeight);

      // Grid lines
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < baseWidth; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, baseHeight);
        ctx.stroke();
      }
      for (let y = 0; y < baseHeight; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(baseWidth, y);
        ctx.stroke();
      }

      // Radar Concentric Circles in the background
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.12)';
      const centerX = baseWidth / 2;
      const centerY = baseHeight / 2;
      for (let r = 80; r < 300; r += 70) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. Draw Realistic World Continents (Gerçek Dünya Kıtaları Vektörel Çizimi)
      const scaleX = (val) => (val / 1000) * baseWidth;
      const scaleY = (val) => (val / 500) * baseHeight;

      // Realistic World Continents Vector Polygons
      const continents = [
        // North America (Alaska, Canada, USA, Mexico, Central America)
        [
          [80, 50], [130, 40], [180, 35], [230, 45], [260, 60], [240, 85], [290, 80],
          [280, 110], [295, 140], [270, 150], [250, 190], [210, 210], [170, 210], [160, 180],
          [130, 160], [120, 130], [90, 95], [60, 75]
        ],
        // Greenland
        [
          [310, 30], [350, 25], [370, 45], [340, 70], [310, 55]
        ],
        // South America (Colombia, Brazil, Argentina, Chile, Peru)
        [
          [220, 230], [260, 240], [300, 260], [350, 290], [340, 340], [310, 400],
          [280, 440], [270, 410], [250, 350], [230, 290], [210, 250]
        ],
        // Europe & Scandinavia
        [
          [460, 130], [490, 110], [510, 80], [535, 65], [550, 90], [540, 120], [580, 135],
          [560, 160], [520, 175], [480, 185], [450, 175], [440, 145]
        ],
        // United Kingdom & Ireland
        [
          [450, 115], [470, 105], [475, 125], [455, 135]
        ],
        // Africa (Sahara, Central Africa, South Africa, Horn of Africa)
        [
          [455, 190], [515, 185], [560, 210], [580, 245], [550, 310], [520, 370],
          [480, 385], [450, 330], [430, 270], [420, 220], [440, 195]
        ],
        // Madagascar
        [
          [595, 330], [610, 325], [600, 360], [590, 355]
        ],
        // Eurasia (Russia, Middle East, India, China, SE Asia, Siberia)
        [
          [570, 140], [620, 120], [680, 85], [750, 65], [820, 55], [880, 65], [860, 100],
          [810, 120], [790, 160], [830, 200], [800, 250], [760, 260], [720, 290], [690, 250],
          [670, 210], [620, 230], [580, 220], [570, 170]
        ],
        // Japan
        [
          [865, 160], [885, 180], [875, 210], [855, 190]
        ],
        // Australia & New Zealand
        [
          [780, 330], [830, 320], [880, 345], [875, 395], [830, 420], [775, 390], [760, 355]
        ]
      ];

      // Render Continent Polygons with Tactical Cyber Glow
      continents.forEach(poly => {
        ctx.beginPath();
        poly.forEach(([px, py], i) => {
          const x = scaleX(px);
          const y = scaleY(py);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fillStyle = 'rgba(0, 35, 55, 0.55)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // 3. Highlight Turkey on World Map with Distinct Amber/Red Glow
      const trX = scaleX(565);
      const trY = scaleY(175);
      ctx.beginPath();
      ctx.rect(trX - 12, trY - 6, 24, 12);
      ctx.fillStyle = 'rgba(255, 42, 85, 0.3)';
      ctx.fill();
      ctx.strokeStyle = '#ff2a55';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 4. Draw World Map Tactical POI Nodes (Retro Vector Dots)
      Object.entries(COUNTRY_COORDS).forEach(([code, coord]) => {
        const cx = (coord.x / 1000) * baseWidth;
        const cy = (coord.y / 500) * baseHeight;

        const isTurkey = code === 'TR';

        // Glowing Node Dot
        ctx.beginPath();
        ctx.arc(cx, cy, isTurkey ? 5.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isTurkey ? '#ff2a55' : '#00f0ff';
        ctx.shadowColor = isTurkey ? '#ff2a55' : '#00f0ff';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Pulsing glow ring for Turkey
        if (isTurkey) {
          ctx.beginPath();
          ctx.arc(cx, cy, 9 + Math.sin(progress * 4) * 3.5, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 42, 85, 0.85)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Label
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.fillStyle = isTurkey ? '#ff7799' : 'rgba(200, 230, 255, 0.85)';
        ctx.fillText(`${coord.flag} ${code}`, cx + 7, cy + 3);
      });

      // 3. Dynamic Active Attacks & Continuous Vector Swarm Stream
      const activeThreatList = (attacks && attacks.length >= 3) ? attacks : [
        ...(attacks || []),
        { originCode: 'XX', originCountry: 'Darknet Swarm', targetCode: 'TR', targetCountry: 'Türkiye', peakBandwidth: '1.2 Tbps', severity: 'DEFCON-1', isTurkishTarget: true },
        { originCode: 'NL', originCountry: 'Amsterdam IX', targetCode: 'TR', targetCountry: 'Türkiye', peakBandwidth: '450 Gbps', severity: 'CRITICAL', isTurkishTarget: true },
        { originCode: 'US', originCountry: 'US Anycast', targetCode: 'DE', targetCountry: 'Almanya', peakBandwidth: '320 Gbps', severity: 'HIGH', isTurkishTarget: false },
        { originCode: 'SG', originCountry: 'Singapore Hub', targetCode: 'TR', targetCountry: 'Türkiye', peakBandwidth: '580 Gbps', severity: 'CRITICAL', isTurkishTarget: true },
        { originCode: 'RU', originCountry: 'Russia Edge', targetCode: 'UA', targetCountry: 'Ukrayna', peakBandwidth: '740 Gbps', severity: 'DEFCON-1', isTurkishTarget: false },
        { originCode: 'CN', originCountry: 'China Backbone', targetCode: 'US', targetCountry: 'ABD', peakBandwidth: '890 Gbps', severity: 'CRITICAL', isTurkishTarget: false }
      ];

      activeThreatList.slice(0, 8).forEach((atk, idx) => {
        const originCoord = COUNTRY_COORDS[atk.originCode] || COUNTRY_COORDS.US;
        const targetCoord = COUNTRY_COORDS[atk.targetCode] || COUNTRY_COORDS.TR;

        const x1 = (originCoord.x / 1000) * baseWidth;
        const y1 = (originCoord.y / 500) * baseHeight;
        const x2 = (targetCoord.x / 1000) * baseWidth;
        const y2 = (targetCoord.y / 500) * baseHeight;

        // Quadratic Bézier curve for high-arc ballistic trajectory
        const midX = (x1 + x2) / 2;
        const midY = Math.min(y1, y2) - 40 - (idx % 3) * 15;

        const isCritical = atk.severity === 'DEFCON-1' || atk.isTurkishTarget;

        // Base Arc Line
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(midX, midY, x2, y2);
        ctx.strokeStyle = isCritical ? 'rgba(255, 42, 85, 0.35)' : 'rgba(0, 255, 102, 0.25)';
        ctx.lineWidth = isCritical ? 1.5 : 1;
        ctx.stroke();

        // Animated Travelling Laser Particle along the curve
        const t = ((progress + idx * 0.2) % 1);
        const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
        const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;

        ctx.beginPath();
        ctx.arc(px, py, isCritical ? 4.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isCritical ? '#ff0055' : '#00ff66';
        ctx.shadowColor = isCritical ? '#ff0055' : '#00ff66';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0; // reset

        // Impact Rings at target
        if (t > 0.85) {
          const impactRadius = (t - 0.85) * 100;
          ctx.beginPath();
          ctx.arc(x2, y2, impactRadius, 0, Math.PI * 2);
          ctx.strokeStyle = isCritical ? `rgba(255, 42, 85, ${1 - (t - 0.85) * 6})` : `rgba(0, 255, 102, ${1 - (t - 0.85) * 6})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      // HUD Overlay text inside canvas
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(0, 255, 102, 0.8)';
      ctx.fillText('RADAR SCAN: GLOBAL ANYCAST HONEYPOT MESH [CANLI AKIŞ]', 12, 20);
      ctx.fillStyle = 'rgba(255, 42, 85, 0.9)';
      ctx.fillText('🇹🇷 TR HEDEF ODAKLI SAVUNMA: KESİNTİSİZ', baseWidth - 260, 20);

      progress += 0.008;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [attacks]);

  return (
    <div className="relative w-full h-[220px] bg-black/80 rounded border border-[var(--border-color)] overflow-hidden">
      <canvas
        ref={canvasRef}
        width={900}
        height={320}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
