import { useEffect, useRef } from 'react';
import { useFlightStore } from '../../store/useFlightStore';
import { useRouteStore } from '../../store/useRouteStore';

export default function Minimap() {
  const mode = useFlightStore((s) => s.mode);
  const camera = useFlightStore((s) => s.camera);
  const activeRoute = useRouteStore((s) => s.activeRoute);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeRoute?.geometry.length) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const lats = activeRoute.geometry.map((p) => p.lat);
    const lngs = activeRoute.geometry.map((p) => p.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const padding = 0.15;
    const latRange = (maxLat - minLat) * (1 + padding * 2) || 0.01;
    const lngRange = (maxLng - minLng) * (1 + padding * 2) || 0.01;
    const latOff = minLat - (maxLat - minLat) * padding;
    const lngOff = minLng - (maxLng - minLng) * padding;

    const toX = (lng: number) => ((lng - lngOff) / lngRange) * w;
    const toY = (lat: number) => h - ((lat - latOff) / latRange) * h;

    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    const step = Math.max(1, Math.floor(activeRoute.geometry.length / 200));
    for (let i = 0; i < activeRoute.geometry.length; i += step) {
      const p = activeRoute.geometry[i];
      if (i === 0) ctx.moveTo(toX(p.lng), toY(p.lat));
      else ctx.lineTo(toX(p.lng), toY(p.lat));
    }
    ctx.stroke();

    const cx = toX(camera.lng);
    const cy = toY(camera.lat);
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#60a5fa';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [camera.lat, camera.lng, activeRoute]);

  if (mode === 'free-explore' || !activeRoute) return null;

  return (
    <div className="absolute bottom-24 right-4 z-10">
      <div className="w-32 h-24 bg-slate-900/85 backdrop-blur-lg rounded-lg border border-white/10 overflow-hidden">
        <canvas ref={canvasRef} width={128} height={96} />
      </div>
    </div>
  );
}
