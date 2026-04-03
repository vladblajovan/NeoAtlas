import { useState, useCallback } from 'react';
import { MapPin, Plus, Trash2, Play, Eye, Loader2 } from 'lucide-react';
import { Cartesian3 } from 'cesium';
import Panel from '../ui/Panel';
import { useUIStore } from '../../store/useUIStore';
import { useRouteStore } from '../../store/useRouteStore';
import { useFlightStore } from '../../store/useFlightStore';
import { searchPlaces } from '../../services/geocoding';
import { calculateRoute } from '../../services/routing';
import { sampleRouteElevations } from '../../services/terrain';
import { buildCameraPath } from '../../flight/CameraPath';
import { setCameraPath, switchMode } from '../../flight/FlightController';
import { discoverPOIs } from '../../services/pois';
import type { GeocodingResult, Waypoint, Coordinates } from '../../types';

export default function RouteBuilder() {
  const setActivePanel = useUIStore((s) => s.setActivePanel);
  const { waypoints, activeRoute, addWaypoint, removeWaypoint, setActiveRoute, clearRoute, setPois } =
    useRouteStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [addingFor, setAddingFor] = useState<'waypoint' | null>(null);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    const results = await searchPlaces(searchQuery.trim());
    setSearchResults(results);
    setSearching(false);
  }, [searchQuery]);

  const handleSelectPlace = (result: GeocodingResult) => {
    const wp: Waypoint = {
      id: `wp-${Date.now()}`,
      label: result.displayName.split(',')[0],
      coordinates: { lat: result.lat, lng: result.lng },
    };
    addWaypoint(wp);
    setSearchResults([]);
    setSearchQuery('');
    setAddingFor(null);
  };

  const handleCalculateRoute = useCallback(async () => {
    if (waypoints.length < 2) return;
    setCalculating(true);
    const coords: Coordinates[] = waypoints.map((w) => w.coordinates);
    const result = await calculateRoute(coords);
    if (result) {
      setActiveRoute({
        id: `route-${Date.now()}`,
        name: `${waypoints[0].label} \u2192 ${waypoints[waypoints.length - 1].label}`,
        waypoints,
        geometry: result.geometry,
        distance: result.distance,
        duration: result.duration,
      });
      // Discover POIs along route
      discoverPOIs(result.geometry).then((pois) => {
        setPois(pois);
      });
    }
    setCalculating(false);
  }, [waypoints, setActiveRoute, setPois]);

  const handlePreview = () => {
    const viewer = (window as any).__cesiumViewer;
    if (!viewer || !activeRoute?.geometry.length) return;
    const geo = activeRoute.geometry;
    const mid = geo[Math.floor(geo.length / 2)];
    viewer.camera.flyTo({
      destination: Cartesian3.fromDegrees(mid.lng, mid.lat, 200000),
      duration: 2,
    });
  };

  const handleFly = useCallback(async () => {
    if (!activeRoute) return;
    const viewer = (window as any).__cesiumViewer;
    if (!viewer) return;

    setCalculating(true);
    const routePoints = await sampleRouteElevations(activeRoute.geometry, 200);
    const cameraPath = buildCameraPath(routePoints, 50);
    setCameraPath(cameraPath);
    setActiveRoute({ ...activeRoute, routePoints });

    useFlightStore.getState().setProgress(0);
    switchMode(viewer, 'autopilot');
    useFlightStore.getState().setPlay(true);

    setCalculating(false);
    setActivePanel(null);
  }, [activeRoute, setActiveRoute, setActivePanel]);

  const formatDistance = (meters: number) => {
    const mi = meters / 1609.34;
    return mi > 100 ? `${Math.round(mi)} mi` : `${mi.toFixed(1)} mi`;
  };

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <Panel title="Route Builder" onClose={() => setActivePanel(null)}>
      <div className="flex flex-col gap-2 mb-4">
        {waypoints.map((wp, i) => (
          <div key={wp.id} className="flex items-center gap-2">
            <div className="text-[10px] text-slate-500 uppercase w-16 shrink-0">
              {i === 0 ? 'Start' : i === waypoints.length - 1 && waypoints.length > 1 ? 'End' : `Stop ${i}`}
            </div>
            <div className="flex-1 bg-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 border border-slate-700 truncate">
              {wp.label}
            </div>
            <button
              onClick={() => removeWaypoint(wp.id)}
              className="text-slate-500 hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {addingFor ? (
        <div className="mb-4">
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search place..."
              autoFocus
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
            />
            <button
              onClick={handleSearch}
              disabled={searching}
              className="bg-blue-600 text-white rounded-lg px-2 disabled:opacity-50"
            >
              {searching ? <Loader2 size={14} className="animate-spin" /> : 'Go'}
            </button>
          </div>
          {searchResults.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelectPlace(r)}
              className="flex items-start gap-2 p-2 w-full rounded-lg text-left hover:bg-slate-800/80 transition-colors"
            >
              <MapPin size={12} className="text-blue-400 mt-0.5 shrink-0" />
              <span className="text-xs text-slate-300 leading-snug">{r.displayName}</span>
            </button>
          ))}
        </div>
      ) : (
        <button
          onClick={() => setAddingFor('waypoint')}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-sm text-slate-400 border border-dashed border-slate-700 rounded-lg hover:border-slate-500 hover:text-slate-300 transition-colors mb-4"
        >
          <Plus size={14} /> Add {waypoints.length === 0 ? 'Start Point' : 'Waypoint'}
        </button>
      )}

      {waypoints.length >= 2 && !activeRoute && (
        <button
          onClick={handleCalculateRoute}
          disabled={calculating}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 mb-4 flex items-center justify-center gap-2"
        >
          {calculating ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Calculating...
            </>
          ) : (
            'Calculate Route'
          )}
        </button>
      )}

      {activeRoute && (
        <>
          <div className="flex gap-2 mb-3">
            <div className="flex-1 bg-slate-800 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-500">Distance</div>
              <div className="text-sm text-white font-bold">{formatDistance(activeRoute.distance)}</div>
            </div>
            <div className="flex-1 bg-slate-800 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-500">Est. Drive</div>
              <div className="text-sm text-white font-bold">{formatDuration(activeRoute.duration)}</div>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            <button
              onClick={handleFly}
              disabled={calculating}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {calculating ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />} Fly Route
            </button>
            <button
              onClick={handlePreview}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg py-2.5 text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <Eye size={14} /> Preview
            </button>
          </div>
          <button
            onClick={clearRoute}
            className="w-full text-sm text-slate-500 hover:text-slate-300 transition-colors py-1"
          >
            Clear Route
          </button>
        </>
      )}
    </Panel>
  );
}
