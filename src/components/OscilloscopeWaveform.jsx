import React, { useRef, useEffect } from 'react';

export default function OscilloscopeWaveform({ 
  currentVal = 30, 
  status = 'OPERATIONAL', 
  width = 120, 
  height = 24 
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // 4K HiDPI resolution multiplier
    const dpr = window.devicePixelRatio || 2;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    // Generate waveform points based on status and value
    const points = [];
    const segments = 16;
    const isDegraded = status === 'DEGRADED';
    const isOutage = status === 'MAJOR_OUTAGE' || status === 'UNREACHABLE' || status === 'PARTIAL_OUTAGE';

    const baseColor = isOutage 
      ? '#ff2a55' 
      : isDegraded 
      ? '#ffb000' 
      : '#00ff66';

    const glowColor = isOutage 
      ? 'rgba(255, 42, 85, 0.5)' 
      : isDegraded 
      ? 'rgba(255, 176, 0, 0.5)' 
      : 'rgba(0, 255, 102, 0.4)';

    // Baseline calculation
    for (let i = 0; i <= segments; i++) {
      const x = (i / segments) * width;
      let noise = (Math.sin(i * 1.4) + Math.cos(i * 2.1)) * (isOutage ? 7 : isDegraded ? 4 : 2);
      if (i === segments) {
        noise = isOutage ? 9 : 0;
      }
      const y = Math.max(2, Math.min(height - 2, height / 2 + noise));
      points.push({ x, y });
    }

    // Draw background grid line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Draw glowing wave
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 4;

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();

    // Pulse dot at the end
    const last = points[points.length - 1];
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(last.x - 2, last.y, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
  }, [currentVal, status, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: `${width}px`, height: `${height}px` }}
      className="inline-block rounded bg-black/40 border border-white/5"
    />
  );
}
