import { useMemo } from 'react';
import { MapPin } from 'lucide-react';
import { useFlightStore } from '../../store/useFlightStore';
import { useRouteStore } from '../../store/useRouteStore';
import { useUIStore } from '../../store/useUIStore';
import { distanceKm } from '../../utils/geo';
import type { POI } from '../../types';

const CALLOUT_RADIUS_KM = 3.2;

export default function POICallout() {
  const mode = useFlightStore((s) => s.mode);
  const camera = useFlightStore((s) => s.camera);
  const pois = useRouteStore((s) => s.pois);
  const setSelectedPOI = useUIStore((s) => s.setSelectedPOI);

  const nearbyPOI: POI | null = useMemo(() => {
    if (mode === 'free-explore') return null;

    let closest: POI | null = null;
    let closestDist = CALLOUT_RADIUS_KM;

    for (const poi of pois) {
      const d = distanceKm(camera.lat, camera.lng, poi.lat, poi.lng);
      if (d < closestDist) {
        closest = poi;
        closestDist = d;
      }
    }
    return closest;
  }, [mode, camera.lat, camera.lng, pois]);

  if (!nearbyPOI) return null;

  const dist = distanceKm(camera.lat, camera.lng, nearbyPOI.lat, nearbyPOI.lng);
  const distStr = dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} mi`;

  return (
    <div className="absolute top-16 right-4 z-20 w-64">
      <button
        onClick={() => setSelectedPOI(nearbyPOI.id)}
        className="w-full bg-slate-900/85 backdrop-blur-lg rounded-xl p-3.5 border border-blue-500/30 text-left hover:border-blue-500/50 transition-colors"
      >
        <div className="flex items-center gap-2 mb-1.5">
          <div className="bg-blue-600 rounded-full w-7 h-7 flex items-center justify-center shrink-0">
            <MapPin size={14} className="text-white" />
          </div>
          <div>
            <div className="text-white font-semibold text-sm leading-tight">{nearbyPOI.name}</div>
            <div className="text-slate-500 text-[10px]">
              {distStr} ahead &middot; {nearbyPOI.category}
            </div>
          </div>
        </div>
        {nearbyPOI.description && (
          <p className="text-slate-400 text-xs leading-snug line-clamp-2">
            {nearbyPOI.description}
          </p>
        )}
        <div className="mt-1.5 text-[10px] text-slate-600">Click or press E for details</div>
      </button>
    </div>
  );
}
