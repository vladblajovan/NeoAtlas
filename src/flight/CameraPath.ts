import { bearing as geoBearing, distanceKm } from '../utils/geo';
import { lerp, lerpAngle, clamp } from '../utils/interpolation';
import type { Coordinates, CameraState } from '../types';

export interface CameraPathData {
  points: Coordinates[];
  headings: number[];
  cumulativeDistances: number[];
  totalDistance: number;
}

/**
 * Build a camera path directly from the route geometry (all points).
 * No resampling — follows every curve of the original route.
 */
export function buildCameraPath(points: Coordinates[]): CameraPathData {
  const cumulativeDistances: number[] = [0];
  const headings: number[] = [];

  for (let i = 1; i < points.length; i++) {
    const d = distanceKm(points[i - 1].lat, points[i - 1].lng, points[i].lat, points[i].lng);
    cumulativeDistances.push(cumulativeDistances[i - 1] + d);
  }

  // Compute smoothed headings (bearing from prev to next for each point)
  for (let i = 0; i < points.length; i++) {
    const next = Math.min(i + 1, points.length - 1);
    const prev = Math.max(i - 1, 0);
    headings.push(geoBearing(points[prev].lat, points[prev].lng, points[next].lat, points[next].lng));
  }

  return {
    points,
    headings,
    cumulativeDistances,
    totalDistance: cumulativeDistances[cumulativeDistances.length - 1],
  };
}

/**
 * Sample the camera path at progress t (0-1).
 * Returns lat/lng/heading on the route. Altitude is handled by the autopilot
 * using real-time terrain queries.
 */
export function sampleCameraPath(path: CameraPathData, t: number): CameraState {
  const clamped = clamp(t, 0, 1);
  const targetDist = clamped * path.totalDistance;

  // Binary search for the segment
  let lo = 0;
  let hi = path.cumulativeDistances.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (path.cumulativeDistances[mid] <= targetDist) lo = mid;
    else hi = mid;
  }
  const segIndex = lo;

  const segStart = path.cumulativeDistances[segIndex];
  const segEnd = path.cumulativeDistances[Math.min(segIndex + 1, path.points.length - 1)];
  const segLen = segEnd - segStart;
  const segT = segLen > 0 ? (targetDist - segStart) / segLen : 0;

  const p1 = path.points[segIndex];
  const p2 = path.points[Math.min(segIndex + 1, path.points.length - 1)];

  return {
    lat: lerp(p1.lat, p2.lat, segT),
    lng: lerp(p1.lng, p2.lng, segT),
    altitude: 0, // altitude handled by autopilot via globe.getHeight()
    heading: lerpAngle(
      path.headings[segIndex],
      path.headings[Math.min(segIndex + 1, path.headings.length - 1)],
      segT
    ),
    pitch: -35,
  };
}
