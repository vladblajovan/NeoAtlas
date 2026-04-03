import { useRef, useCallback } from 'react';
import { useFlightStore } from '../../store/useFlightStore';
import { useRouteStore } from '../../store/useRouteStore';

export default function ProgressBar() {
  const progress = useFlightStore((s) => s.progress);
  const setProgress = useFlightStore((s) => s.setProgress);
  const activeRoute = useRouteStore((s) => s.activeRoute);
  const barRef = useRef<HTMLDivElement>(null);

  const seek = useCallback(
    (clientX: number) => {
      if (!barRef.current) return;
      const rect = barRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      setProgress(ratio);
    },
    [setProgress]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      seek(e.clientX);

      const onMove = (ev: MouseEvent) => seek(ev.clientX);
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    },
    [seek]
  );

  if (!activeRoute) return null;

  const waypoints = activeRoute.waypoints;
  const startLabel = waypoints[0]?.label ?? 'Start';
  const endLabel = waypoints[waypoints.length - 1]?.label ?? 'End';
  const pct = Math.round(progress * 100);

  return (
    <div className="mb-2.5">
      <div className="flex justify-between text-[10px] text-slate-500 mb-1">
        <span>From: {startLabel}</span>
        <span>{pct}%</span>
        <span>To: {endLabel}</span>
      </div>
      <div
        ref={barRef}
        onMouseDown={handleMouseDown}
        className="bg-white/10 rounded h-2 relative cursor-pointer group"
      >
        <div
          className="bg-gradient-to-r from-blue-600 to-blue-400 rounded h-full transition-[width] duration-75"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 w-3 h-3 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.5)] transition-[left] duration-75 group-hover:scale-125"
          style={{ left: `${pct}%`, transform: 'translateX(-50%) translateY(-50%)' }}
        />
      </div>
    </div>
  );
}
