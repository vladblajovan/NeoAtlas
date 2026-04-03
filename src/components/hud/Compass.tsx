import { useFlightStore } from '../../store/useFlightStore';

export default function Compass() {
  const heading = useFlightStore((s) => s.camera.heading);

  return (
    <div className="absolute top-16 right-4 z-10">
      <div className="bg-slate-900/70 backdrop-blur rounded-full w-11 h-11 flex items-center justify-center border border-white/10">
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ transform: `rotate(${-heading}deg)` }}
        >
          <span className="text-red-500 text-xs font-bold">N</span>
        </div>
      </div>
    </div>
  );
}
