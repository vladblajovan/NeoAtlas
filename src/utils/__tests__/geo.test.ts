import { describe, it, expect } from 'vitest';
import { bearing, distanceKm, formatCoords, cardinalDirection } from '../geo';

describe('bearing', () => {
  it('returns ~0 for due north', () => {
    const b = bearing(0, 0, 1, 0);
    expect(b).toBeCloseTo(0, 0);
  });

  it('returns ~90 for due east', () => {
    const b = bearing(0, 0, 0, 1);
    expect(b).toBeCloseTo(90, 0);
  });

  it('returns ~180 for due south', () => {
    const b = bearing(1, 0, 0, 0);
    expect(b).toBeCloseTo(180, 0);
  });
});

describe('distanceKm', () => {
  it('returns 0 for same point', () => {
    expect(distanceKm(37, -122, 37, -122)).toBeCloseTo(0);
  });

  it('returns roughly correct distance SF to LA', () => {
    const d = distanceKm(37.7749, -122.4194, 34.0522, -118.2437);
    expect(d).toBeGreaterThan(500);
    expect(d).toBeLessThan(600);
  });
});

describe('formatCoords', () => {
  it('formats positive lat/lng', () => {
    expect(formatCoords(37.7749, 122.4194)).toBe('37.7749\u00B0 N, 122.4194\u00B0 E');
  });

  it('formats negative lat/lng', () => {
    expect(formatCoords(-33.8688, -151.2093)).toBe('33.8688\u00B0 S, 151.2093\u00B0 W');
  });
});

describe('cardinalDirection', () => {
  it('returns N for 0', () => {
    expect(cardinalDirection(0)).toBe('N');
  });
  it('returns E for 90', () => {
    expect(cardinalDirection(90)).toBe('E');
  });
  it('returns SW for 225', () => {
    expect(cardinalDirection(225)).toBe('SW');
  });
});
