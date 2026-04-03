import {
  Cartographic,
  Math as CesiumMath,
  sampleTerrainMostDetailed,
} from 'cesium';
import type { Coordinates, RoutePoint } from '../types';

export async function sampleRouteElevations(
  geometry: Coordinates[],
  intervalMeters: number = 50
): Promise<RoutePoint[]> {
  const viewer = (window as any).__cesiumViewer;
  if (!viewer?.terrainProvider) {
    return geometry.map((p) => ({ lat: p.lat, lng: p.lng, elevation: 0 }));
  }

  const { default: turfAlong } = await import('@turf/along');
  const { default: turfLength } = await import('@turf/length');
  const { lineString } = await import('@turf/helpers');

  const line = lineString(geometry.map((p) => [p.lng, p.lat]));
  const totalLength = turfLength(line, { units: 'meters' });
  const numSamples = Math.max(Math.floor(totalLength / intervalMeters), 2);

  const sampled: Coordinates[] = [];
  for (let i = 0; i <= numSamples; i++) {
    const dist = (i / numSamples) * totalLength;
    const point = turfAlong(line, dist, { units: 'meters' });
    const [lng, lat] = point.geometry.coordinates;
    sampled.push({ lat, lng });
  }

  const cartographics = sampled.map((p) =>
    Cartographic.fromDegrees(p.lng, p.lat)
  );

  const batchSize = 100;
  const results: Cartographic[] = [];
  for (let i = 0; i < cartographics.length; i += batchSize) {
    const batch = cartographics.slice(i, i + batchSize);
    const elevated = await sampleTerrainMostDetailed(viewer.terrainProvider, batch);
    results.push(...elevated);
  }

  return results.map((c) => ({
    lat: CesiumMath.toDegrees(c.latitude),
    lng: CesiumMath.toDegrees(c.longitude),
    elevation: c.height || 0,
  }));
}
