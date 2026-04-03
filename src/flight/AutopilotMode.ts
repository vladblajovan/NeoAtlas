import { Cartesian3, Math as CesiumMath, HeadingPitchRoll } from 'cesium';
import type { Viewer } from 'cesium';
import { sampleCameraPath, type CameraPathData } from './CameraPath';
import { useFlightStore } from '../store/useFlightStore';

let animationFrameId: number | null = null;
let lastTimestamp: number | null = null;

export function startAutopilot(viewer: Viewer, cameraPath: CameraPathData) {
  stopAutopilot();

  const controller = viewer.scene.screenSpaceCameraController;
  controller.enableRotate = false;
  controller.enableTranslate = false;
  controller.enableZoom = false;
  controller.enableTilt = false;
  controller.enableLook = false;

  lastTimestamp = null;

  const baseSpeedKmPerSec = 0.0167; // ~60 km/h

  function tick(timestamp: number) {
    const state = useFlightStore.getState();

    if (!state.isPlaying) {
      animationFrameId = requestAnimationFrame(tick);
      return;
    }

    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
      animationFrameId = requestAnimationFrame(tick);
      return;
    }

    const deltaSeconds = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    const distanceThisFrame = baseSpeedKmPerSec * state.speed * deltaSeconds;
    const progressDelta = distanceThisFrame / cameraPath.totalDistance;
    const newProgress = Math.min(state.progress + progressDelta, 1);

    useFlightStore.getState().setProgress(newProgress);

    const sample = sampleCameraPath(cameraPath, newProgress);

    viewer.camera.setView({
      destination: Cartesian3.fromDegrees(sample.lng, sample.lat, sample.altitude),
      orientation: new HeadingPitchRoll(
        CesiumMath.toRadians(sample.heading),
        CesiumMath.toRadians(sample.pitch),
        0
      ),
    });

    useFlightStore.getState().updateCamera(sample);

    if (newProgress >= 1) {
      useFlightStore.getState().setPlay(false);
      return;
    }

    animationFrameId = requestAnimationFrame(tick);
  }

  animationFrameId = requestAnimationFrame(tick);
}

export function stopAutopilot() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  lastTimestamp = null;
}
