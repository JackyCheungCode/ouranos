import { describe, expect, it } from 'vitest';
import { parseTireSize, calculateTireDimensions, compareTireSizes, calculateWheelPositionChange, calculateTyreSectionPositionChange, evaluateRimWidth } from '../../src/features/wheel-tire-fitment/calculations';

describe('Wheel & Tire Fitment calculations', () => {
  it('parses standard metric tyre sizes', () => {
    expect(parseTireSize('245/40R19')).toEqual({ width: 245, aspect: 40, rim: 19 });
    expect(parseTireSize('305/30 ZR21')).toEqual({ width: 305, aspect: 30, rim: 21 });
    expect(parseTireSize('305/30R21 104Y XL')).toEqual({ width: 305, aspect: 30, rim: 21 });
    expect(parseTireSize('invalid')).toBeNull();
  });
  it('calculates tyre dimensions using millimetres internally', () => {
    const dimensions = calculateTireDimensions({ width: 245, aspect: 40, rim: 19 });
    expect(dimensions.sidewall).toBeCloseTo(98, 5);
    expect(dimensions.diameter).toBeCloseTo(678.6, 5);
    expect(dimensions.circumference).toBeCloseTo(Math.PI * 678.6, 5);
  });
  it('returns zero deltas for identical tyres', () => {
    const tyre = calculateTireDimensions({ width: 245, aspect: 40, rim: 19 });
    const comparison = compareTireSizes(tyre, tyre, 100);
    expect(comparison.diameterDelta).toBe(0);
    expect(comparison.diameterDeltaPercent).toBe(0);
    expect(comparison.actualSpeed).toBeCloseTo(100, 10);
    expect(comparison.groundClearanceDelta).toBe(0);
  });
  it('calculates speedometer ratio and ground clearance change', () => {
    const oem = calculateTireDimensions({ width: 245, aspect: 40, rim: 19 });
    const replacement = calculateTireDimensions({ width: 255, aspect: 40, rim: 19 });
    const comparison = compareTireSizes(oem, replacement, 100);
    expect(comparison.actualSpeed).toBeGreaterThan(100);
    expect(comparison.groundClearanceDelta).toBeCloseTo(comparison.diameterDelta / 2, 8);
  });
  it('calculates wheel edge movement from width and offset changes', () => {
    const result = calculateWheelPositionChange(8, 9, 50, 35);
    expect(result.outerChange).toBeCloseTo(27.7, 5);
    expect(result.innerClearanceChange).toBeCloseTo(2.3, 5);
  });
  it('keeps tyre section estimates separate from wheel geometry', () => {
    const result = calculateTyreSectionPositionChange(245, 275, -15);
    expect(result.outerChange).toBeCloseTo(30, 5);
    expect(result.innerClearanceChange).toBeCloseTo(0, 5);
  });
  it('only assesses rim width when manufacturer limits are supplied', () => {
    expect(evaluateRimWidth(9, 8, 10)).toBe('within-range');
    expect(evaluateRimWidth(11, 8, 10)).toBe('outside-range');
    expect(evaluateRimWidth(9)).toBe('not-assessed');
  });
});
