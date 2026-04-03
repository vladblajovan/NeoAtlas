import { describe, it, expect, beforeEach } from 'vitest';
import { useFlightStore } from '../useFlightStore';

describe('useFlightStore', () => {
  beforeEach(() => {
    useFlightStore.setState(useFlightStore.getInitialState());
  });

  it('starts in free-explore mode', () => {
    expect(useFlightStore.getState().mode).toBe('free-explore');
  });

  it('starts not playing', () => {
    expect(useFlightStore.getState().isPlaying).toBe(false);
  });

  it('sets flight mode', () => {
    useFlightStore.getState().setMode('autopilot');
    expect(useFlightStore.getState().mode).toBe('autopilot');
  });

  it('toggles play/pause', () => {
    useFlightStore.getState().togglePlay();
    expect(useFlightStore.getState().isPlaying).toBe(true);
    useFlightStore.getState().togglePlay();
    expect(useFlightStore.getState().isPlaying).toBe(false);
  });

  it('sets speed multiplier', () => {
    useFlightStore.getState().setSpeed(2);
    expect(useFlightStore.getState().speed).toBe(2);
  });

  it('updates camera state', () => {
    useFlightStore.getState().updateCamera({
      lat: 37.7749,
      lng: -122.4194,
      altitude: 500,
      heading: 90,
      pitch: -15,
    });
    const cam = useFlightStore.getState().camera;
    expect(cam.lat).toBeCloseTo(37.7749);
    expect(cam.altitude).toBe(500);
  });

  it('updates progress', () => {
    useFlightStore.getState().setProgress(0.47);
    expect(useFlightStore.getState().progress).toBeCloseTo(0.47);
  });

  it('resets to default state', () => {
    useFlightStore.getState().setMode('autopilot');
    useFlightStore.getState().setProgress(0.5);
    useFlightStore.getState().reset();
    expect(useFlightStore.getState().mode).toBe('free-explore');
    expect(useFlightStore.getState().progress).toBe(0);
  });
});
