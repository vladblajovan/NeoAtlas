import { useRef, useEffect } from 'react';
import {
  Viewer as CesiumViewer,
  Terrain,
  SceneMode,
  defined,
  Math as CesiumMath,
} from 'cesium';
import { useFlightStore } from '../../store/useFlightStore';
import { initFlightController, destroyFlightController } from '../../flight/FlightController';

export default function GlobeViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<CesiumViewer | null>(null);

  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;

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

    // Enable terrain depth testing so objects behind terrain are occluded
    viewer.scene.globe.depthTestAgainstTerrain = true;

    // Track camera position in flight store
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

    return () => {
      destroyFlightController();
      viewer.destroy();
      viewerRef.current = null;
      (window as any).__cesiumViewer = undefined;
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
