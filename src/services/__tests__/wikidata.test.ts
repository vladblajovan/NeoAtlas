import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchWikidataDetails } from '../wikidata';

describe('fetchWikidataDetails', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns enriched POI data from Wikidata', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        entities: {
          Q180402: {
            labels: { en: { value: 'Yosemite National Park' } },
            descriptions: { en: { value: 'National park in California' } },
            claims: {
              P18: [{ mainsnak: { datavalue: { value: 'Yosemite_Valley.jpg' } } }],
            },
            sitelinks: {
              enwiki: { title: 'Yosemite_National_Park' },
            },
          },
        },
      }),
    } as Response);

    const details = await fetchWikidataDetails('Q180402');

    expect(details).not.toBeNull();
    expect(details!.description).toBe('National park in California');
    expect(details!.thumbnail).toContain('Yosemite_Valley.jpg');
    expect(details!.wikipediaUrl).toContain('Yosemite_National_Park');
  });

  it('returns null on error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('fail'));
    const details = await fetchWikidataDetails('Q999999');
    expect(details).toBeNull();
  });

  it('returns null for unknown entity', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ entities: {} }),
    } as Response);
    const details = await fetchWikidataDetails('Q999999');
    expect(details).toBeNull();
  });
});
