import { useState, useEffect, useCallback } from 'react';
import { Play, Loader2 } from 'lucide-react';
import Panel from '../ui/Panel';
import { useUIStore } from '../../store/useUIStore';
import { useRouteStore } from '../../store/useRouteStore';
import { useFlightStore } from '../../store/useFlightStore';
import { calculateRoute } from '../../services/routing';
import { sampleRouteElevations } from '../../services/terrain';
import { discoverPOIs } from '../../services/pois';
import { buildCameraPath } from '../../flight/CameraPath';
import { setCameraPath, switchMode } from '../../flight/FlightController';
import type { CuratedRoute } from '../../types';

const routeFiles = [
  'route-66.json',
  'pacific-coast.json',
  'swiss-alpine.json',
  'amalfi-coast.json',
  'great-ocean-road.json',
];

export default function CuratedRoutes() {
  const setActivePanel = useUIStore((s) => s.setActivePanel);
  const { setActiveRoute, setPois, clearRoute } = useRouteStore();
  const [routes, setRoutes] = useState<CuratedRoute[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all(
      routeFiles.map((f) =>
        fetch(`/data/curated-routes/${f}`).then((r) => r.json())
      )
    ).then(setRoutes);
  }, []);

  const handleSelect = useCallback(
    async (curated: CuratedRoute) => {
      const viewer = (window as any).__cesiumViewer;
      if (!viewer) return;

      setLoadingId(curated.id);
      clearRoute();

      const coords = curated.waypoints.map((w) => w.coordinates);
      const result = await calculateRoute(coords);

      if (result) {
        const route = {
          id: curated.id,
          name: curated.name,
          waypoints: curated.waypoints,
          geometry: result.geometry,
          distance: result.distance,
          duration: result.duration,
        };
        setActiveRoute(route);

        const routePoints = await sampleRouteElevations(result.geometry, 200);
        const cameraPath = buildCameraPath(routePoints, 50);
        setCameraPath(cameraPath);
        setActiveRoute({ ...route, routePoints });

        discoverPOIs(result.geometry).then(setPois);

        useFlightStore.getState().setProgress(0);
        switchMode(viewer, 'autopilot');
        useFlightStore.getState().setPlay(true);
        setActivePanel(null);
      }

      setLoadingId(null);
    },
    [setActiveRoute, setPois, clearRoute, setActivePanel]
  );

  return (
    <Panel title="Curated Routes" onClose={() => setActivePanel(null)}>
      <div className="flex flex-col gap-3">
        {routes.map((route) => (
          <div
            key={route.id}
            className="bg-slate-800/50 rounded-xl overflow-hidden border border-slate-700/50 hover:border-slate-600/50 transition-colors"
          >
            <div
              className="h-20 flex items-center justify-center text-3xl"
              style={{ background: route.gradient }}
            >
              {route.emoji}
            </div>
            <div className="p-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-white text-sm font-semibold">{route.name}</h3>
                <span className="text-slate-500 text-[11px]">{route.distance}</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed mb-2.5">
                {route.description}
              </p>
              <button
                onClick={() => handleSelect(route)}
                disabled={loadingId !== null}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 text-xs font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {loadingId === route.id ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Loading...
                  </>
                ) : (
                  <>
                    <Play size={12} /> Fly This Route
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
