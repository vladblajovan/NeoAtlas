import type { Coordinates, POI } from '../types';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

export async function discoverPOIs(routeGeometry: Coordinates[], radiusMeters: number = 5000): Promise<POI[]> {
  try {
    const samplePoints = sampleEvery(routeGeometry, 50);

    const aroundClauses = samplePoints
      .map((p) => `(around:${radiusMeters},${p.lat},${p.lng})`)
      .join('');

    const query = `[out:json][timeout:30];(
      node["tourism"~"attraction|viewpoint|museum|artwork"]${aroundClauses};
      node["natural"~"peak|waterfall|volcano|glacier|cave_entrance"]${aroundClauses};
      node["historic"~"monument|castle|memorial|archaeological_site"]${aroundClauses};
      node["leisure"="nature_reserve"]${aroundClauses};
      node["boundary"="national_park"]${aroundClauses};
    );out body 50;`;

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

function sampleEvery(points: Coordinates[], everyN: number): Coordinates[] {
  if (points.length <= everyN) return [points[0], points[points.length - 1]];
  const result: Coordinates[] = [];
  for (let i = 0; i < points.length; i += everyN) {
    result.push(points[i]);
  }
  if (result[result.length - 1] !== points[points.length - 1]) {
    result.push(points[points.length - 1]);
  }
  return result;
}
