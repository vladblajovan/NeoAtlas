import { describe, it, expect, vi, beforeEach } from 'vitest';
import { calculateRoute } from '../routing';

const mockOSRMResponse = {
  code: 'Ok',
  routes: [
    {
      geometry: 'mfp_I~s|pO??',
      distance: 123456.7,
      duration: 4567.8,
      legs: [],
    },
  ],
};

describe('calculateRoute', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns route with decoded geometry', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockOSRMResponse,
    } as Response);

    const route = await calculateRoute([
      { lat: 37.7749, lng: -122.4194 },
      { lat: 34.0522, lng: -118.2437 },
    ]);

    expect(route).not.toBeNull();
    expect(route!.distance).toBeCloseTo(123456.7);
    expect(route!.duration).toBeCloseTo(4567.8);
    expect(route!.geometry.length).toBeGreaterThan(0);
  });

  it('builds correct OSRM URL with waypoints', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockOSRMResponse,
    } as Response);

    await calculateRoute([
      { lat: 37.77, lng: -122.41 },
      { lat: 36.0, lng: -120.0 },
      { lat: 34.05, lng: -118.24 },
    ]);

    const url = fetchSpy.mock.calls[0][0] as string;
    expect(url).toContain('-122.41,37.77;-120,36;-118.24,34.05');
    expect(url).toContain('overview=full');
    expect(url).toContain('geometries=polyline');
  });

  it('returns null on API error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);

    const route = await calculateRoute([
      { lat: 37.77, lng: -122.41 },
      { lat: 34.05, lng: -118.24 },
    ]);

    expect(route).toBeNull();
  });

  it('returns null for fewer than 2 waypoints', async () => {
    const route = await calculateRoute([{ lat: 37.77, lng: -122.41 }]);
    expect(route).toBeNull();
  });
});
