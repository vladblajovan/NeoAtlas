import type { Coordinates, POI } from '../types';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';
const MAX_QUERY_POINTS = 8; // max sample points per Overpass query to avoid timeouts

export async function discoverPOIs(routeGeometry: Coordinates[], radiusMeters: number = 5000): Promise<POI[]> {
  try {
    // Sample evenly along route, capped to avoid giant queries
    const samplePoints = sampleAlong(routeGeometry, MAX_QUERY_POINTS);

    // Split into batches of 4 points to keep queries small
    const batchSize = 4;
    const batches: Coordinates[][] = [];
    for (let i = 0; i < samplePoints.length; i += batchSize) {
      batches.push(samplePoints.slice(i, i + batchSize));
    }

    // Run batches in parallel
    const results = await Promise.all(
      batches.map((batch) => queryOverpass(batch, radiusMeters))
    );

    // Merge and deduplicate by ID
    const seen = new Set<string>();
    const allPois: POI[] = [];
    for (const pois of results) {
      for (const poi of pois) {
        if (!seen.has(poi.id)) {
          seen.add(poi.id);
          allPois.push(poi);
        }
      }
    }

    return allPois;
  } catch {
    return [];
  }
}

async function queryOverpass(points: Coordinates[], radiusMeters: number): Promise<POI[]> {
  try {
    const aroundClauses = points
      .map((p) => `(around:${radiusMeters},${p.lat},${p.lng})`)
      .join('');

    const query = `[out:json][timeout:15];(
      node["tourism"~"attraction|viewpoint|museum|artwork"]${aroundClauses};
      node["natural"~"peak|waterfall|volcano|glacier|cave_entrance"]${aroundClauses};
      node["historic"~"monument|castle|memorial|archaeological_site"]${aroundClauses};
      node["leisure"="nature_reserve"]${aroundClauses};
      node["boundary"="national_park"]${aroundClauses};
    );out body 30;`;

    const response = await fetch(OVERPASS_URL, {
      method: 'POST',
      body: `data=${encodeURIComponent(query)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    if (!response.ok) return [];

    const data = await response.json();

    return data.elements
      .filter((el: any) => el.tags?.name)
      .map((el: any) => {
        const category = el.tags.tourism ? 'tourism'
          : el.tags.natural ? 'natural'
          : el.tags.historic ? 'historic'
          : 'other';

        return {
          id: `osm-${el.id}`,
          name: el.tags.name,
          lat: el.lat,
          lng: el.lon,
          category,
          tags: Object.entries(el.tags)
            .filter(([k]) => ['tourism', 'natural', 'historic', 'leisure', 'boundary'].includes(k))
            .map(([, v]) => v as string),
          wikidataId: el.tags.wikidata || undefined,
        };
      });
  } catch {
    return [];
  }
}

function sampleAlong(points: Coordinates[], maxSamples: number): Coordinates[] {
  if (points.length <= maxSamples) return points;
  const step = (points.length - 1) / (maxSamples - 1);
  const result: Coordinates[] = [];
  for (let i = 0; i < maxSamples; i++) {
    result.push(points[Math.round(i * step)]);
  }
  return result;
}
