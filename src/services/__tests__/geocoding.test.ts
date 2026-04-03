import { describe, it, expect, vi, beforeEach } from 'vitest';
import { searchPlaces } from '../geocoding';

describe('searchPlaces', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed geocoding results', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          display_name: 'San Francisco, California, USA',
          lat: '37.7749295',
          lon: '-122.4194155',
        },
        {
          display_name: 'San Francisco del Rincón, Mexico',
          lat: '21.0154',
          lon: '-101.8569',
        },
      ],
    } as Response);

    const results = await searchPlaces('San Francisco');

    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({
      displayName: 'San Francisco, California, USA',
      lat: 37.7749295,
      lng: -122.4194155,
    });
  });

  it('returns empty array on network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'));
    const results = await searchPlaces('nowhere');
    expect(results).toEqual([]);
  });

  it('returns empty array on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 429,
    } as Response);
    const results = await searchPlaces('test');
    expect(results).toEqual([]);
  });
});
