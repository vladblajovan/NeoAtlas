import { Cartesian3, Math as CesiumMath, HeadingPitchRoll } from 'cesium';
import type { Viewer } from 'cesium';
import { sampleCameraPath, type CameraPathData } from './CameraPath';
import { useFlightStore } from '../store/useFlightStore';

let animationFrameId: number | null = null;
let lastTimestamp: number | null = null;

// User-adjustable offsets during autopilot
let pitchOffset = 0; // degrees added to base pitch (-15°)
let altitudeOffset = 0; // meters added to path altitude
let headingOffset = 0; // degrees added to path heading

let onWheel: ((e: WheelEvent) => void) | null = null;
let onMouseMove: ((e: MouseEvent) => void) | null = null;
let onMouseDown: ((e: MouseEvent) => void) | null = null;
let onMouseUp: ((e: MouseEvent) => void) | null = null;
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;

export function startAutopilot(viewer: Viewer, cameraPath: CameraPathData) {
  stopAutopilot();

  // Disable Cesium's built-in controls — we handle input ourselves
  const controller = viewer.scene.screenSpaceCameraController;
  controller.enableRotate = false;
  controller.enableTranslate = false;
  controller.enableZoom = false;
  controller.enableTilt = false;
  controller.enableLook = false;

  lastTimestamp = null;
  pitchOffset = 0;
  altitudeOffset = 0;
  headingOffset = 0;
  isDragging = false;

  // Scroll wheel = adjust altitude
  onWheel = (e: WheelEvent) => {
    e.preventDefault();
    altitudeOffset = Math.max(-40, altitudeOffset - e.deltaY * 0.5);
  };
  viewer.canvas.addEventListener('wheel', onWheel, { passive: false });

  // Mouse drag = look around (tilt + pan heading)
  onMouseDown = (e: MouseEvent) => {
    if (e.button === 0 || e.button === 2) {
      isDragging = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    }
  };
  onMouseUp = () => {
    isDragging = false;
  };
  onMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    headingOffset = ((headingOffset + dx * 0.3) + 360) % 360;
    pitchOffset = Math.max(-60, Math.min(30, pitchOffset - dy * 0.3));
  };

  viewer.canvas.addEventListener('mousedown', onMouseDown);
  document.addEventListener('mouseup', onMouseUp);
  document.addEventListener('mousemove', onMouseMove);

  // Prevent context menu on right-click drag
  const onContext = (e: Event) => e.preventDefault();
  viewer.canvas.addEventListener('contextmenu', onContext);

  const baseSpeedKmPerSec = 0.0167; // ~60 km/h

  function tick(timestamp: number) {
    const state = useFlightStore.getState();

    if (!state.isPlaying) {
      lastTimestamp = null; // reset so delta doesn't accumulate while paused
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

    // Apply user offsets on top of the autopilot path
    const finalAltitude = sample.altitude + altitudeOffset;
    const finalHeading = sample.heading + headingOffset;
    const finalPitch = sample.pitch + pitchOffset;

    viewer.camera.setView({
      destination: Cartesian3.fromDegrees(sample.lng, sample.lat, finalAltitude),
      orientation: new HeadingPitchRoll(
        CesiumMath.toRadians(finalHeading),
        CesiumMath.toRadians(finalPitch),
        0
      ),
    });

    useFlightStore.getState().updateCamera({
      ...sample,
      altitude: finalAltitude,
      heading: finalHeading,
      pitch: finalPitch,
    });

    if (newProgress >= 1) {
      useFlightStore.getState().setPlay(false);
      return;
    }

    animationFrameId = requestAnimationFrame(tick);
  }

  animationFrameId = requestAnimationFrame(tick);

  // Return cleanup for context menu listener
  (stopAutopilot as any).__contextCleanup = () => {
    viewer.canvas.removeEventListener('contextmenu', onContext);
  };
}

export function stopAutopilot() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  lastTimestamp = null;

  if (onWheel) {
    // Canvas ref may not be available, but we need to try
    document.querySelectorAll('canvas').forEach((c) => c.removeEventListener('wheel', onWheel!));
    onWheel = null;
  }
  if (onMouseDown) {
    document.querySelectorAll('canvas').forEach((c) => c.removeEventListener('mousedown', onMouseDown!));
    onMouseDown = null;
  }
  if (onMouseUp) {
    document.removeEventListener('mouseup', onMouseUp);
    onMouseUp = null;
  }
  if (onMouseMove) {
    document.removeEventListener('mousemove', onMouseMove);
    onMouseMove = null;
  }
  if ((stopAutopilot as any).__contextCleanup) {
    (stopAutopilot as any).__contextCleanup();
    (stopAutopilot as any).__contextCleanup = null;
  }
  isDragging = false;
}
