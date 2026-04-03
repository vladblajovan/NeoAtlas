import type { Viewer } from 'cesium';

export function enableFreeExplore(viewer: Viewer) {
  const controller = viewer.scene.screenSpaceCameraController;
  controller.enableRotate = true;
  controller.enableTranslate = true;
  controller.enableZoom = true;
  controller.enableTilt = true;
  controller.enableLook = true;
}
