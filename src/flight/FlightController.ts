import type { Viewer } from 'cesium';
import type { FlightMode } from '../types';
import type { CameraPathData } from './CameraPath';
import { enableFreeExplore } from './FreeExploreMode';
import { startAutopilot, stopAutopilot } from './AutopilotMode';
import { startFreeFly, stopFreeFly } from './FreeFlyMode';
import { useFlightStore } from '../store/useFlightStore';

let currentMode: FlightMode = 'free-explore';
let currentCameraPath: CameraPathData | null = null;
let keyHandler: ((e: KeyboardEvent) => void) | null = null;

export function initFlightController(viewer: Viewer) {
  keyHandler = (e: KeyboardEvent) => {
    const state = useFlightStore.getState();

    if (e.key === 'Escape') {
      switchMode(viewer, 'free-explore');
      return;
    }

    if (state.mode === 'autopilot') {
      if (e.key === ' ') {
        e.preventDefault();
        state.togglePlay();
        return;
      }
      if (e.key === 'ArrowRight') {
        const speeds: (0.5 | 1 | 2 | 4 | 6 | 8 | 10 | 25 | 50 | 100)[] = [0.5, 1, 2, 4, 6, 8, 10, 25, 50, 100];
        const idx = speeds.indexOf(state.speed);
        if (idx < speeds.length - 1) state.setSpeed(speeds[idx + 1]);
        return;
      }
      if (e.key === 'ArrowLeft') {
        const speeds: (0.5 | 1 | 2 | 4 | 6 | 8 | 10 | 25 | 50 | 100)[] = [0.5, 1, 2, 4, 6, 8, 10, 25, 50, 100];
        const idx = speeds.indexOf(state.speed);
        if (idx > 0) state.setSpeed(speeds[idx - 1]);
        return;
      }
      if (['w', 'a', 's', 'd', 'f'].includes(e.key.toLowerCase())) {
        switchMode(viewer, 'free-flight');
        return;
      }
    }

    if (state.mode === 'free-flight' && e.key.toLowerCase() === 'r') {
      if (currentCameraPath) {
        switchMode(viewer, 'autopilot');
      }
    }
  };

  document.addEventListener('keydown', keyHandler);
}

export function destroyFlightController() {
  if (keyHandler) {
    document.removeEventListener('keydown', keyHandler);
    keyHandler = null;
  }
  stopAutopilot();
  stopFreeFly();
}

export function switchMode(viewer: Viewer, mode: FlightMode) {
  if (currentMode === 'autopilot') stopAutopilot();
  if (currentMode === 'free-flight') stopFreeFly();

  currentMode = mode;
  useFlightStore.getState().setMode(mode);

  switch (mode) {
    case 'free-explore':
      enableFreeExplore(viewer);
      useFlightStore.getState().setPlay(false);
      break;
    case 'autopilot':
      if (currentCameraPath) {
        startAutopilot(viewer, currentCameraPath);
      }
      break;
    case 'free-flight':
      startFreeFly(viewer);
      break;
  }
}

export function setCameraPath(path: CameraPathData | null) {
  currentCameraPath = path;
}

export function getCameraPath(): CameraPathData | null {
  return currentCameraPath;
}
