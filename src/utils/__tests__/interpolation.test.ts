import { describe, it, expect } from 'vitest';
import { lerp, clamp, smoothstep, lerpAngle } from '../interpolation';

describe('lerp', () => {
  it('returns start at t=0', () => {
    expect(lerp(10, 20, 0)).toBe(10);
  });
  it('returns end at t=1', () => {
    expect(lerp(10, 20, 1)).toBe(20);
  });
  it('returns midpoint at t=0.5', () => {
    expect(lerp(10, 20, 0.5)).toBe(15);
  });
});

describe('clamp', () => {
  it('clamps below min', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });
  it('clamps above max', () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });
  it('passes through in range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
});

describe('smoothstep', () => {
  it('returns 0 at t=0', () => {
    expect(smoothstep(0)).toBe(0);
  });
  it('returns 1 at t=1', () => {
    expect(smoothstep(1)).toBe(1);
  });
  it('returns 0.5 at t=0.5', () => {
    expect(smoothstep(0.5)).toBe(0.5);
  });
});

describe('lerpAngle', () => {
  it('interpolates normally for small angles', () => {
    expect(lerpAngle(10, 20, 0.5)).toBeCloseTo(15);
  });
  it('takes shortest path across 360/0 boundary', () => {
    const result = lerpAngle(350, 10, 0.5);
    expect(result).toBeCloseTo(0);
  });
  it('takes shortest path the other direction', () => {
    const result = lerpAngle(10, 350, 0.5);
    expect(result).toBeCloseTo(0);
  });
});
