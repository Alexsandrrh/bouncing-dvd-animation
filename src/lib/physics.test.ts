import { describe, expect, it } from 'vitest';
import {
  clampPosition,
  createInitialVelocity,
  getEscapeDirection,
  getNextFrame,
  getNextHoverBoost,
  getSmoothedVelocity,
  getTargetSpeed,
  normalizeHoverSpeedMultiplier,
  normalizeSpeed,
} from '@lib/physics';
import type { Bounds, Point } from '@lib/types';

const bounds: Bounds = {
  containerWidth: 300,
  containerHeight: 180,
  logoWidth: 60,
  logoHeight: 40,
};

describe('physics', () => {
  it('normalizes speed inputs for public props', () => {
    expect(normalizeSpeed(250)).toBe(250);
    expect(normalizeSpeed(-20)).toBe(0);
    expect(normalizeSpeed(Number.NaN)).toBe(220);

    expect(normalizeHoverSpeedMultiplier(2.4)).toBe(2.4);
    expect(normalizeHoverSpeedMultiplier(0.5)).toBe(1);
    expect(normalizeHoverSpeedMultiplier(Number.POSITIVE_INFINITY)).toBe(1.8);
  });

  it('creates the initial velocity from the requested speed', () => {
    const velocity = createInitialVelocity(200);

    expect(Math.hypot(velocity.x, velocity.y)).toBeCloseTo(200);
    expect(velocity.x).toBeCloseTo(velocity.y);
  });

  it('advances a frame without collision inside the bounds', () => {
    const frame = getNextFrame(
      { x: 20, y: 30 },
      { x: 40, y: 20 },
      bounds,
      0.5,
    );

    expect(frame.didCollide).toBe(false);
    expect(frame.nextPosition).toEqual({ x: 40, y: 40 });
    expect(frame.nextVelocity).toEqual({ x: 40, y: 20 });
  });

  it('bounces on the right and bottom edges', () => {
    const frame = getNextFrame(
      { x: 235, y: 136 },
      { x: 80, y: 60 },
      bounds,
      0.2,
    );

    expect(frame.didCollide).toBe(true);
    expect(frame.nextPosition).toEqual({ x: 240, y: 140 });
    expect(frame.nextVelocity).toEqual({ x: -80, y: -60 });
  });

  it('keeps the logo at zero when it is larger than the container', () => {
    const frame = getNextFrame(
      { x: 10, y: 10 },
      { x: 80, y: 60 },
      {
        containerWidth: 50,
        containerHeight: 30,
        logoWidth: 100,
        logoHeight: 60,
      },
      0.2,
    );

    expect(frame.didCollide).toBe(false);
    expect(frame.nextPosition).toEqual({ x: 0, y: 0 });
    expect(frame.nextVelocity).toEqual({ x: 80, y: 60 });
  });

  it('clamps a measured position to the current bounds', () => {
    expect(clampPosition({ x: -10, y: 999 }, bounds)).toEqual({ x: 0, y: 140 });
  });

  it('builds and decays hover boost smoothly', () => {
    const accelerated = getNextHoverBoost(0, true, 1 / 60);
    const decayed = getNextHoverBoost(1, false, 1 / 60);

    expect(accelerated).toBeGreaterThan(0);
    expect(accelerated).toBeLessThan(1);
    expect(decayed).toBeGreaterThan(0);
    expect(decayed).toBeLessThan(1);
  });

  it('calculates target hover speed from the boost amount', () => {
    expect(getTargetSpeed(200, 3, 0)).toBe(200);
    expect(getTargetSpeed(200, 3, 0.5)).toBe(400);
    expect(getTargetSpeed(200, 3, 1)).toBe(600);
  });

  it('steers away from the pointer while preserving speed magnitude', () => {
    const position: Point = { x: 20, y: 20 };
    const velocity: Point = { x: 100, y: 0 };
    const escapeDirection = getEscapeDirection(
      position,
      velocity,
      bounds,
      { x: 0, y: 40 },
    );
    const smoothedVelocity = getSmoothedVelocity(
      velocity,
      240,
      1,
      escapeDirection,
      1 / 30,
    );

    expect(escapeDirection.x).toBeGreaterThan(0);
    expect(Math.hypot(smoothedVelocity.x, smoothedVelocity.y)).toBeGreaterThan(100);
    expect(Math.hypot(smoothedVelocity.x, smoothedVelocity.y)).toBeLessThanOrEqual(240);
  });
});
