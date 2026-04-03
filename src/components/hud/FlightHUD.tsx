import { Pause, Play, Minus, Plus } from 'lucide-react';
import { useFlightStore } from '../../store/useFlightStore';
import { formatCoords, cardinalDirection } from '../../utils/geo';
import ProgressBar from './ProgressBar';
import type { SpeedMultiplier } from '../../types';

export default function FlightHUD() {
  const mode = useFlightStore((s) => s.mode);
  const isPlaying = useFlightStore((s) => s.isPlaying);
  const speed = useFlightStore((s) => s.speed);
  const camera = useFlightStore((s) => s.camera);
  const togglePlay = useFlightStore((s) => s.togglePlay);
  const setSpeed = useFlightStore((s) => s.setSpeed);

  if (mode === 'free-explore') return null;

  const speeds: SpeedMultiplier[] = [0.5, 1, 2, 4, 6, 8, 10, 25, 50, 100];
  const nextSpeed = () => {
    const idx = speeds.indexOf(speed);
    if (idx < speeds.length - 1) setSpeed(speeds[idx + 1]);
  };
  const prevSpeed = () => {
    const idx = speeds.indexOf(speed);
    if (idx > 0) setSpeed(speeds[idx - 1]);
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 px-5 pb-3 pt-8 bg-gradient-to-t from-black/70 to-transparent pointer-events-none">
      <div className="pointer-events-auto">
        <ProgressBar />

        <div className="flex justify-between items-center">
          <div className="flex gap-5">
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Speed</div>
              <div className="text-lg text-white font-bold">
                {Math.round(60 * speed)}{' '}
                <span className="text-[11px] text-slate-500">km/h</span>
              </div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Altitude</div>
              <div className="text-lg text-white font-bold">
                {Math.round(camera.altitude).toLocaleString()}{' '}
                <span className="text-[11px] text-slate-500">m</span>
              </div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Heading</div>
              <div className="text-lg text-white font-bold">
                {Math.round(((camera.heading % 360) + 360) % 360)}&deg;{' '}
                <span className="text-[11px] text-slate-500">
                  {cardinalDirection(camera.heading)}
                </span>
              </div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Coordinates</div>
              <div className="text-sm text-white font-medium font-mono">
                {formatCoords(camera.lat, camera.lng)}
              </div>
            </div>
          </div>

          {mode === 'autopilot' && (
            <div className="flex items-center gap-3">
              {/* Play/Pause */}
              <button
                onClick={togglePlay}
                className="bg-blue-600 rounded-full w-9 h-9 flex items-center justify-center hover:bg-blue-700 transition-colors"
              >
                {isPlaying ? <Pause size={14} className="text-white" /> : <Play size={14} className="text-white ml-0.5" />}
              </button>

              {/* Speed controls */}
              <div className="flex items-center gap-1">
                <button
                  onClick={prevSpeed}
                  disabled={speed <= 0.5}
                  className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:hover:text-slate-400 disabled:hover:bg-transparent"
                >
                  <Minus size={14} />
                </button>
                <span className="text-slate-300 text-xs font-medium w-8 text-center">{speed}x</span>
                <button
                  onClick={nextSpeed}
                  disabled={speed >= 100}
                  className="w-6 h-6 rounded flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:hover:text-slate-400 disabled:hover:bg-transparent"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
