import { useRef, useEffect } from 'react';
import {
  Viewer as CesiumViewer,
  Terrain,
  SceneMode,
  defined,
  Math as CesiumMath,
  createGooglePhotorealistic3DTileset,
} from 'cesium';
import { useFlightStore } from '../../store/useFlightStore';
import { initFlightController } from '../../flight/FlightController';

export default function GlobeViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<CesiumViewer | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (viewerRef.current) {
      if (!viewerRef.current.isDestroyed()) {
        return;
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

    // Globe settings for when 3D tiles don't cover an area (fallback)
    viewer.scene.globe.maximumScreenSpaceError = 1.0;
    viewer.scene.globe.preloadSiblings = true;
    viewer.scene.globe.preloadAncestors = true;
    viewer.scene.globe.tileCacheSize = 1000;
    viewer.scene.globe.enableLighting = true;

    // Add Google Photorealistic 3D Tiles — same data as Google Earth
    // Provides accurate roads, buildings, and terrain without distortion
    createGooglePhotorealistic3DTileset().then((tileset) => {
      viewer.scene.primitives.add(tileset);
      // Hide the base globe imagery where 3D tiles are available
      viewer.scene.globe.show = true; // keep globe for areas without 3D tile coverage
    }).catch((err) => {
      console.warn('NeoAtlas: Google 3D Tiles not available, using default terrain:', err);
    });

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
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
