import { useFlightStore } from '../../store/useFlightStore';
import { useRouteStore } from '../../store/useRouteStore';

export default function ProgressBar() {
  const progress = useFlightStore((s) => s.progress);
  const activeRoute = useRouteStore((s) => s.activeRoute);

  if (!activeRoute) return null;

  const waypoints = activeRoute.waypoints;
  const startLabel = waypoints[0]?.label ?? 'Start';
  const endLabel = waypoints[waypoints.length - 1]?.label ?? 'End';
  const pct = Math.round(progress * 100);

  return (
    <div className="mb-2.5">
      <div className="flex justify-between text-[10px] text-slate-500 mb-1">
        <span>{startLabel}</span>
        <span>{pct}% complete</span>
        <span>{endLabel}</span>
      </div>
      <div className="bg-white/10 rounded h-1 relative">
        <div
          className="bg-gradient-to-r from-blue-600 to-blue-400 rounded h-full transition-all duration-100"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 w-2.5 h-2.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.5)] transition-all duration-100"
          style={{ left: `${pct}%`, transform: 'translateX(-50%) translateY(-50%)' }}
        />
      </div>
    </div>
  );
}
