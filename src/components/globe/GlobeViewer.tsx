import { useRef, useEffect } from 'react';
import {
  Viewer as CesiumViewer,
  Terrain,
  SceneMode,
  defined,
  Math as CesiumMath,
} from 'cesium';
import { useFlightStore } from '../../store/useFlightStore';
import { initFlightController } from '../../flight/FlightController';

export default function GlobeViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<CesiumViewer | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Reuse existing viewer if StrictMode re-mounts
    if (viewerRef.current) {
      if (!viewerRef.current.isDestroyed()) {
        return; // viewer still alive, nothing to do
      }
      viewerRef.current = null;
    }

    const viewer = new CesiumViewer(containerRef.current, {
      terrain: Terrain.fromWorldTerrain(),
      sceneMode: SceneMode.SCENE3D,
      animation: false,
      timeline: false,
      baseLayerPicker: false,
      fullscreenButton: false,
      vrButton: false,
      geocoder: false,
      homeButton: false,
      infoBox: false,
      sceneModePicker: false,
      selectionIndicator: false,
      navigationHelpButton: false,
    });

    viewer.scene.globe.depthTestAgainstTerrain = true;

    // Aggressively load high-res tiles — lower value = more detail (default is 2)
    viewer.scene.globe.maximumScreenSpaceError = 0.8;

    // Preload surrounding and parent tiles for smoother flythrough
    viewer.scene.globe.preloadSiblings = true;
    viewer.scene.globe.preloadAncestors = true;

    // Larger tile cache so tiles stay loaded when revisiting areas
    viewer.scene.globe.tileCacheSize = 1000;

    // Better lighting on terrain slopes
    viewer.scene.globe.enableLighting = true;

    // Load more tiles per frame for faster detail pop-in
    viewer.scene.globe.loadingDescendantLimit = 8;

    viewer.camera.changed.addEventListener(() => {
      const cartographic = viewer.camera.positionCartographic;
      if (defined(cartographic)) {
        useFlightStore.getState().updateCamera({
          lat: CesiumMath.toDegrees(cartographic.latitude),
          lng: CesiumMath.toDegrees(cartographic.longitude),
          altitude: cartographic.height,
          heading: CesiumMath.toDegrees(viewer.camera.heading),
          pitch: CesiumMath.toDegrees(viewer.camera.pitch),
        });
      }
    });

    viewer.camera.percentageChanged = 0.01;

    viewerRef.current = viewer;
    (window as any).__cesiumViewer = viewer;

    initFlightController(viewer);

    // Don't destroy the viewer on StrictMode unmount — it's a heavy resource.
    // It will be cleaned up when the page unloads.
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
