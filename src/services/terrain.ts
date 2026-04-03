import {
  Cartographic,
  Math as CesiumMath,
  sampleTerrainMostDetailed,
} from 'cesium';
import type { Coordinates, RoutePoint } from '../types';

const MAX_SAMPLES = 500;

/** Wait for the terrain provider to be ready (it loads asynchronously via Cesium Ion). */
async function waitForTerrain(viewer: any, timeoutMs = 10000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    // In Cesium 1.140+, terrain is set via a promise on the viewer
    const tp = viewer.terrainProvider;
    if (tp && tp.ready !== false) return true;
    await new Promise((r) => setTimeout(r, 200));
  }
  return false;
}

export async function sampleRouteElevations(
  geometry: Coordinates[],
  _intervalMeters: number = 200
): Promise<RoutePoint[]> {
  const viewer = (window as any).__cesiumViewer;
  if (!viewer) {
    return geometry.map((p) => ({ lat: p.lat, lng: p.lng, elevation: 0 }));
  }

  // Wait for the terrain provider to finish loading
  const terrainReady = await waitForTerrain(viewer);
  if (!terrainReady || !viewer.terrainProvider) {
    console.warn('NeoAtlas: terrain provider not ready, using flat elevation');
    return geometry.map((p) => ({ lat: p.lat, lng: p.lng, elevation: 0 }));
  }

  const { default: turfAlong } = await import('@turf/along');
  const { default: turfLength } = await import('@turf/length');
  const { lineString } = await import('@turf/helpers');

  const line = lineString(geometry.map((p) => [p.lng, p.lat]));
  const totalLength = turfLength(line, { units: 'meters' });

  // Adaptive: cap at MAX_SAMPLES to keep terrain queries fast
  const numSamples = Math.min(
    Math.max(Math.floor(totalLength / _intervalMeters), 2),
    MAX_SAMPLES
  );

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

  // Query terrain in parallel batches
  const batchSize = 200;
  const batchPromises: Promise<Cartographic[]>[] = [];
  for (let i = 0; i < cartographics.length; i += batchSize) {
    const batch = cartographics.slice(i, i + batchSize);
    batchPromises.push(sampleTerrainMostDetailed(viewer.terrainProvider, batch));
  }

  const batchResults = await Promise.all(batchPromises);
  const results = batchResults.flat();

  return results.map((c) => ({
    lat: CesiumMath.toDegrees(c.latitude),
    lng: CesiumMath.toDegrees(c.longitude),
    elevation: c.height || 0,
  }));
}
