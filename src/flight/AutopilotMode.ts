import {
  Cartesian3,
  Math as CesiumMath,
  HeadingPitchRoll,
  Cartographic,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  KeyboardEventModifier,
} from 'cesium';
import type { Viewer } from 'cesium';
import { sampleCameraPath, type CameraPathData } from './CameraPath';
import { useFlightStore } from '../store/useFlightStore';

let animationFrameId: number | null = null;
let lastTimestamp: number | null = null;
let handler: ScreenSpaceEventHandler | null = null;

// User-adjustable offsets during autopilot
let pitchOffset = 0;
let altitudeOffset = 0;
let headingOffset = 0;
let smoothedAltitude = 0; // smoothed to prevent jumps

const BASE_ALTITUDE_ABOVE_GROUND = 100; // meters above terrain
const ALTITUDE_SMOOTHING = 0.1; // lerp factor per frame (0=no change, 1=instant)

export function startAutopilot(viewer: Viewer, cameraPath: CameraPathData) {
  stopAutopilot();

  // Disable Cesium's built-in camera controls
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
  smoothedAltitude = 0;

  // Use Cesium's own ScreenSpaceEventHandler for reliable input on the canvas
  handler = new ScreenSpaceEventHandler(viewer.canvas);

  // Left drag = look around
  let dragStart: { x: number; y: number } | null = null;

  handler.setInputAction((movement: any) => {
    dragStart = { x: movement.position.x, y: movement.position.y };
  }, ScreenSpaceEventType.LEFT_DOWN);

  handler.setInputAction(() => {
    dragStart = null;
  }, ScreenSpaceEventType.LEFT_UP);

  handler.setInputAction((movement: any) => {
    if (!dragStart) return;
    const dx = movement.endPosition.x - movement.startPosition.x;
    const dy = movement.endPosition.y - movement.startPosition.y;
    headingOffset += dx * 0.3;
    pitchOffset = Math.max(-55, Math.min(80, pitchOffset - dy * 0.3));
  }, ScreenSpaceEventType.MOUSE_MOVE);

  // Right drag = also look around
  handler.setInputAction((movement: any) => {
    dragStart = { x: movement.position.x, y: movement.position.y };
  }, ScreenSpaceEventType.RIGHT_DOWN);

  handler.setInputAction(() => {
    dragStart = null;
  }, ScreenSpaceEventType.RIGHT_UP);

  // Ctrl + left drag = also look around (matches Cesium's tilt gesture)
  handler.setInputAction((movement: any) => {
    dragStart = { x: movement.position.x, y: movement.position.y };
  }, ScreenSpaceEventType.LEFT_DOWN, KeyboardEventModifier.CTRL);

  handler.setInputAction(() => {
    dragStart = null;
  }, ScreenSpaceEventType.LEFT_UP, KeyboardEventModifier.CTRL);

  // Register move handlers for all modifier combos so drag works regardless of held key
  const lookAroundMove = (movement: any) => {
    if (!dragStart) return;
    const dx = movement.endPosition.x - movement.startPosition.x;
    const dy = movement.endPosition.y - movement.startPosition.y;
    headingOffset += dx * 0.3;
    pitchOffset = Math.max(-55, Math.min(80, pitchOffset - dy * 0.3));
  };
  const lookAroundDown = (movement: any) => {
    dragStart = { x: movement.position.x, y: movement.position.y };
  };
  const lookAroundUp = () => {
    dragStart = null;
  };

  // Ctrl + click (on Mac this fires as right-click, already handled above)
  handler.setInputAction(lookAroundDown, ScreenSpaceEventType.LEFT_DOWN, KeyboardEventModifier.CTRL);
  handler.setInputAction(lookAroundUp, ScreenSpaceEventType.LEFT_UP, KeyboardEventModifier.CTRL);
  handler.setInputAction(lookAroundMove, ScreenSpaceEventType.MOUSE_MOVE, KeyboardEventModifier.CTRL);

  // Middle mouse button
  handler.setInputAction(lookAroundDown, ScreenSpaceEventType.MIDDLE_DOWN);
  handler.setInputAction(lookAroundUp, ScreenSpaceEventType.MIDDLE_UP);

  // Scroll = altitude
  handler.setInputAction((delta: number) => {
    altitudeOffset = Math.max(-150, altitudeOffset + delta * 0.02);
  }, ScreenSpaceEventType.WHEEL);

  // Pinch zoom for trackpad
  handler.setInputAction((movement: any) => {
    const diff = movement.distance.endPosition.y - movement.distance.startPosition.y;
    altitudeOffset = Math.max(-150, altitudeOffset + diff * 0.5);
  }, ScreenSpaceEventType.PINCH_MOVE);

  const baseSpeedKmPerSec = 0.0167; // ~60 km/h

  function tick(timestamp: number) {
    const state = useFlightStore.getState();

    if (!state.isPlaying) {
      lastTimestamp = null;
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

    // Query terrain height — try globe first, fall back to scene sampling
    let groundLevel = 0;
    if (viewer.scene.globe.show) {
      groundLevel = viewer.scene.globe.getHeight(
        Cartographic.fromDegrees(sample.lng, sample.lat)
      ) ?? 0;
    } else {
      // When using Google 3D Tiles (globe hidden), use scene.sampleHeight
      // which works with 3D tilesets
      try {
        const h = viewer.scene.sampleHeight(
          Cartographic.fromDegrees(sample.lng, sample.lat)
        );
        if (h !== undefined && h > 0) groundLevel = h;
      } catch {
        // sampleHeight can throw if tiles aren't loaded yet
      }
    }

    const targetAltitude = groundLevel + BASE_ALTITUDE_ABOVE_GROUND + altitudeOffset;

    // Smooth altitude transitions to prevent jarring jumps
    if (smoothedAltitude === 0) {
      smoothedAltitude = targetAltitude; // first frame: snap
    } else {
      smoothedAltitude += (targetAltitude - smoothedAltitude) * ALTITUDE_SMOOTHING;
    }

    const finalAltitude = smoothedAltitude;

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
}

export function stopAutopilot() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  lastTimestamp = null;

  if (handler) {
    handler.destroy();
    handler = null;
  }
}
