import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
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

  const speeds: SpeedMultiplier[] = [0.5, 1, 2, 4];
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
            <div className="flex items-center gap-2">
              <button onClick={prevSpeed} className="text-slate-500 hover:text-white transition-colors">
                <SkipBack size={16} />
              </button>
              <button
                onClick={togglePlay}
                className="bg-blue-600 rounded-full w-9 h-9 flex items-center justify-center hover:bg-blue-700 transition-colors"
              >
                {isPlaying ? <Pause size={14} className="text-white" /> : <Play size={14} className="text-white ml-0.5" />}
              </button>
              <button onClick={nextSpeed} className="text-slate-500 hover:text-white transition-colors">
                <SkipForward size={16} />
              </button>
              <span className="text-slate-400 text-xs ml-1">{speed}x</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
