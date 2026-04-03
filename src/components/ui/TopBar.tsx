import { useFlightStore } from '../../store/useFlightStore';

const modeBadges: Record<string, { label: string; color: string }> = {
  'free-explore': { label: 'EXPLORE', color: 'bg-slate-600/50 text-slate-300 border-slate-500/30' },
  autopilot: { label: 'AUTOPILOT', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  'free-flight': { label: 'FREE FLIGHT', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
};

export default function TopBar() {
  const mode = useFlightStore((s) => s.mode);
  const badge = modeBadges[mode];

  return (
    <div className="absolute top-0 left-0 right-0 z-20 px-5 py-3 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
      <div className="flex items-center gap-3 pointer-events-auto">
        <span className="text-white font-bold text-base tracking-widest">NEOATLAS</span>
        <span className={`text-[11px] px-2.5 py-0.5 rounded border ${badge.color}`}>
          {badge.label}
        </span>
      </div>
    </div>
  );
}
