import { Math as CesiumMath, HeadingPitchRoll } from 'cesium';
import type { Viewer } from 'cesium';
import { useFlightStore } from '../store/useFlightStore';

const keys = new Set<string>();
let animationFrameId: number | null = null;
let onKeyDown: ((e: KeyboardEvent) => void) | null = null;
let onKeyUp: ((e: KeyboardEvent) => void) | null = null;
let onMouseMove: ((e: MouseEvent) => void) | null = null;
let cleanupClick: (() => void) | null = null;

let yaw = 0;
let pitchDeg = -15;

export function startFreeFly(viewer: Viewer) {
  stopFreeFly();

  const controller = viewer.scene.screenSpaceCameraController;
  controller.enableRotate = false;
  controller.enableTranslate = false;
  controller.enableZoom = false;
  controller.enableTilt = false;
  controller.enableLook = false;

  yaw = CesiumMath.toDegrees(viewer.camera.heading);
  pitchDeg = CesiumMath.toDegrees(viewer.camera.pitch);

  onKeyDown = (e: KeyboardEvent) => keys.add(e.key.toLowerCase());
  onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
  onMouseMove = (e: MouseEvent) => {
    if (document.pointerLockElement === viewer.canvas) {
      yaw = (yaw + e.movementX * 0.15) % 360;
      pitchDeg = Math.max(-89, Math.min(10, pitchDeg + e.movementY * -0.15));
    }
  };

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  document.addEventListener('mousemove', onMouseMove);

  const clickHandler = () => viewer.canvas.requestPointerLock();
  viewer.canvas.addEventListener('click', clickHandler);
  cleanupClick = () => viewer.canvas.removeEventListener('click', clickHandler);

  const moveSpeed = 50;

  function tick() {
    const camera = viewer.camera;
    const heading = CesiumMath.toRadians(yaw);
    const speed = useFlightStore.getState().speed;

    const forward = speed * moveSpeed * ((keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0));
    const strafe = speed * moveSpeed * ((keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0));
    const vertical = speed * moveSpeed * ((keys.has('e') ? 1 : 0) - (keys.has('q') ? 1 : 0));

    if (forward !== 0) camera.moveForward(forward);
    if (strafe !== 0) camera.moveRight(strafe);
    if (vertical !== 0) camera.moveUp(vertical);

    camera.setView({
      orientation: new HeadingPitchRoll(heading, CesiumMath.toRadians(pitchDeg), 0),
    });

    const carto = camera.positionCartographic;
    useFlightStore.getState().updateCamera({
      lat: CesiumMath.toDegrees(carto.latitude),
      lng: CesiumMath.toDegrees(carto.longitude),
      altitude: carto.height,
      heading: yaw,
      pitch: pitchDeg,
    });

    animationFrameId = requestAnimationFrame(tick);
  }

  animationFrameId = requestAnimationFrame(tick);
}

export function stopFreeFly() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (onKeyDown) document.removeEventListener('keydown', onKeyDown);
  if (onKeyUp) document.removeEventListener('keyup', onKeyUp);
  if (onMouseMove) document.removeEventListener('mousemove', onMouseMove);
  if (cleanupClick) cleanupClick();
  onKeyDown = null;
  onKeyUp = null;
  onMouseMove = null;
  cleanupClick = null;
  keys.clear();
  if (document.pointerLockElement) document.exitPointerLock();
}
