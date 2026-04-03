import { create } from 'zustand';
import type { FlightMode, CameraState, SpeedMultiplier } from '../types';

interface FlightState {
  mode: FlightMode;
  isPlaying: boolean;
  speed: SpeedMultiplier;
  progress: number; // 0-1
  camera: CameraState;
  setMode: (mode: FlightMode) => void;
  togglePlay: () => void;
  setPlay: (playing: boolean) => void;
  setSpeed: (speed: SpeedMultiplier) => void;
  setProgress: (progress: number) => void;
  updateCamera: (camera: CameraState) => void;
  reset: () => void;
}

const initialCamera: CameraState = {
  lat: 0,
  lng: 0,
  altitude: 10000000,
  heading: 0,
  pitch: -90,
};

export const useFlightStore = create<FlightState>()((set) => ({
  mode: 'free-explore',
  isPlaying: false,
  speed: 1,
  progress: 0,
  camera: initialCamera,

  setMode: (mode) => set({ mode }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setPlay: (playing) => set({ isPlaying: playing }),
  setSpeed: (speed) => set({ speed }),
  setProgress: (progress) => set({ progress }),
  updateCamera: (camera) => set({ camera }),
  reset: () =>
    set({
      mode: 'free-explore',
      isPlaying: false,
      speed: 1,
      progress: 0,
      camera: initialCamera,
    }),
}));
