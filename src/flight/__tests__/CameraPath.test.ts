import { describe, it, expect } from 'vitest';
import { buildCameraPath, sampleCameraPath } from '../CameraPath';
import type { Coordinates } from '../../types';

const testPoints: Coordinates[] = [
  { lat: 37.7749, lng: -122.4194 },
  { lat: 37.0, lng: -122.0 },
  { lat: 36.0, lng: -121.0 },
  { lat: 35.0, lng: -120.0 },
  { lat: 34.0522, lng: -118.2437 },
];

describe('buildCameraPath', () => {
  it('creates path with correct number of points', () => {
    const path = buildCameraPath(testPoints);
    expect(path.points).toHaveLength(testPoints.length);
  });

  it('stores total distance', () => {
    const path = buildCameraPath(testPoints);
    expect(path.totalDistance).toBeGreaterThan(0);
  });

  it('stores cumulative distances', () => {
    const path = buildCameraPath(testPoints);
    expect(path.cumulativeDistances[0]).toBe(0);
    expect(path.cumulativeDistances[path.cumulativeDistances.length - 1]).toBeCloseTo(
      path.totalDistance
    );
  });

  it('computes headings between points', () => {
    const path = buildCameraPath(testPoints);
    path.headings.forEach((h) => {
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(360);
    });
  });
});

describe('sampleCameraPath', () => {
  it('returns start point at t=0', () => {
    const path = buildCameraPath(testPoints);
    const sample = sampleCameraPath(path, 0);
    expect(sample.lat).toBeCloseTo(testPoints[0].lat, 1);
    expect(sample.lng).toBeCloseTo(testPoints[0].lng, 1);
  });

  it('returns end point at t=1', () => {
    const path = buildCameraPath(testPoints);
    const sample = sampleCameraPath(path, 1);
    expect(sample.lat).toBeCloseTo(testPoints[testPoints.length - 1].lat, 1);
    expect(sample.lng).toBeCloseTo(testPoints[testPoints.length - 1].lng, 1);
  });

  it('returns midpoint at t=0.5', () => {
    const path = buildCameraPath(testPoints);
    const sample = sampleCameraPath(path, 0.5);
    expect(sample.lat).toBeLessThan(testPoints[0].lat);
    expect(sample.lat).toBeGreaterThan(testPoints[testPoints.length - 1].lat);
  });

  it('has correct pitch', () => {
    const path = buildCameraPath(testPoints);
    const sample = sampleCameraPath(path, 0);
    expect(sample.pitch).toBe(-35);
  });
});
