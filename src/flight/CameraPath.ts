import { bearing as geoBearing, distanceKm } from '../utils/geo';
import { lerp, lerpAngle, clamp } from '../utils/interpolation';
import type { RoutePoint, CameraState } from '../types';

export interface CameraPathData {
  points: RoutePoint[];
  headings: number[];
  cumulativeDistances: number[];
  totalDistance: number;
  altitudeOffset: number;
  verticalExaggeration: number;
}

export function buildCameraPath(
  points: RoutePoint[],
  altitudeOffset: number,
  verticalExaggeration: number = 1.5
): CameraPathData {
  const cumulativeDistances: number[] = [0];
  const headings: number[] = [];

  for (let i = 1; i < points.length; i++) {
    const d = distanceKm(points[i - 1].lat, points[i - 1].lng, points[i].lat, points[i].lng);
    cumulativeDistances.push(cumulativeDistances[i - 1] + d);
  }

  for (let i = 0; i < points.length; i++) {
    const next = i < points.length - 1 ? i + 1 : i;
    const prev = i > 0 ? i - 1 : i;
    headings.push(geoBearing(points[prev].lat, points[prev].lng, points[next].lat, points[next].lng));
  }

  return {
    points,
    headings,
    cumulativeDistances,
    totalDistance: cumulativeDistances[cumulativeDistances.length - 1],
    altitudeOffset,
    verticalExaggeration,
  };
}

export function sampleCameraPath(path: CameraPathData, t: number): CameraState {
  const clamped = clamp(t, 0, 1);
  const targetDist = clamped * path.totalDistance;

  let segIndex = 0;
  for (let i = 1; i < path.cumulativeDistances.length; i++) {
    if (path.cumulativeDistances[i] >= targetDist) {
      segIndex = i - 1;
      break;
    }
    segIndex = i - 1;
  }

  const segStart = path.cumulativeDistances[segIndex];
  const segEnd = path.cumulativeDistances[Math.min(segIndex + 1, path.points.length - 1)];
  const segLen = segEnd - segStart;
  const segT = segLen > 0 ? (targetDist - segStart) / segLen : 0;

  const p1 = path.points[segIndex];
  const p2 = path.points[Math.min(segIndex + 1, path.points.length - 1)];

  return {
    lat: lerp(p1.lat, p2.lat, segT),
    lng: lerp(p1.lng, p2.lng, segT),
    altitude: lerp(p1.elevation, p2.elevation, segT) + path.altitudeOffset,
    heading: lerpAngle(
      path.headings[segIndex],
      path.headings[Math.min(segIndex + 1, path.headings.length - 1)],
      segT
    ),
    pitch: -35,
  };
}
