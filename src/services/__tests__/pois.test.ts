import { describe, it, expect, vi, beforeEach } from 'vitest';
import { discoverPOIs } from '../pois';

const mockOverpassResponse = {
  elements: [
    {
      type: 'node',
      id: 123,
      lat: 37.7459,
      lon: -119.5332,
      tags: {
        name: 'Yosemite National Park',
        tourism: 'attraction',
        wikidata: 'Q180402',
      },
    },
    {
      type: 'node',
      id: 456,
      lat: 37.7275,
      lon: -119.6381,
      tags: {
        name: 'El Capitan',
        natural: 'peak',
      },
    },
  ],
};

describe('discoverPOIs', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed POIs from Overpass response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockOverpassResponse,
    } as Response);

    const pois = await discoverPOIs([
      { lat: 37.7749, lng: -122.4194 },
      { lat: 37.7, lng: -119.5 },
    ]);

    expect(pois).toHaveLength(2);
    expect(pois[0].name).toBe('Yosemite National Park');
    expect(pois[0].category).toBe('tourism');
    expect(pois[0].wikidataId).toBe('Q180402');
    expect(pois[1].name).toBe('El Capitan');
    expect(pois[1].category).toBe('natural');
  });

  it('returns empty array on network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('fail'));
    const pois = await discoverPOIs([{ lat: 37, lng: -122 }]);
    expect(pois).toEqual([]);
  });

  it('filters out unnamed POIs', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        elements: [
          { type: 'node', id: 1, lat: 37, lon: -122, tags: { tourism: 'yes' } },
          { type: 'node', id: 2, lat: 37, lon: -122, tags: { name: 'Named', tourism: 'attraction' } },
        ],
      }),
    } as Response);

    const pois = await discoverPOIs([{ lat: 37, lng: -122 }]);
    expect(pois).toHaveLength(1);
    expect(pois[0].name).toBe('Named');
  });
});
