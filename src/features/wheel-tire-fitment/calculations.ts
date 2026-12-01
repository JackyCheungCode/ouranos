export interface TireSizeInput { width: number; aspect: number; rim: number }
export interface TireDimensions extends TireSizeInput { sidewall: number; diameter: number; circumference: number; revolutionsPerKm: number }
export interface TireComparison { diameterDelta: number; diameterDeltaPercent: number; circumferenceDelta: number; sidewallDelta: number; actualSpeed: number; groundClearanceDelta: number }

export function parseTireSize(value: string): TireSizeInput | null {
  const match = String(value || '').trim().toUpperCase().replace(/\s+/g, '').match(/^(\d{3})\/(\d{2,3})(?:ZR|R)(\d{2})(?:[A-Z0-9./-]*)?$/);
  if (!match) return null;
  const result = { width: Number(match[1]), aspect: Number(match[2]), rim: Number(match[3]) };
  return isValidTireSize(result) ? result : null;
}
export function isValidTireSize(value: TireSizeInput): boolean {
  return Number.isFinite(value.width) && value.width >= 100 && value.width <= 450
    && Number.isFinite(value.aspect) && value.aspect >= 20 && value.aspect <= 100
    && Number.isFinite(value.rim) && value.rim >= 10 && value.rim <= 30;
}
export function calculateTireDimensions(input: TireSizeInput): TireDimensions {
  if (!isValidTireSize(input)) throw new RangeError('Enter a valid tyre width, aspect ratio and rim diameter.');
  const sidewall = input.width * input.aspect / 100;
  const diameter = sidewall * 2 + input.rim * 25.4;
  const circumference = Math.PI * diameter;
  return { ...input, sidewall, diameter, circumference, revolutionsPerKm: 1_000_000 / circumference };
}
export function compareTireSizes(oem: TireDimensions, replacement: TireDimensions, indicatedSpeed = 100): TireComparison {
  if (!Number.isFinite(indicatedSpeed) || indicatedSpeed <= 0) throw new RangeError('Reference speed must be greater than zero.');
  const diameterDelta = replacement.diameter - oem.diameter;
  return {
    diameterDelta, diameterDeltaPercent: diameterDelta / oem.diameter * 100,
    circumferenceDelta: replacement.circumference - oem.circumference,
    sidewallDelta: replacement.sidewall - oem.sidewall,
    actualSpeed: indicatedSpeed * replacement.diameter / oem.diameter,
    groundClearanceDelta: diameterDelta / 2,
  };
}
export function calculateWheelPositionChange(oemWidthIn: number, newWidthIn: number, oemEt: number, newEt: number) {
  const widthDelta = (newWidthIn - oemWidthIn) * 25.4;
  const etDelta = newEt - oemEt;
  return { outerChange: widthDelta / 2 - etDelta, innerClearanceChange: -(widthDelta / 2 + etDelta), widthDelta, etDelta };
}
export function calculateTyreSectionPositionChange(oemWidthMm: number, newWidthMm: number, etDelta: number) {
  const widthDelta = newWidthMm - oemWidthMm;
  return { outerChange: widthDelta / 2 - etDelta, innerClearanceChange: -(widthDelta / 2 + etDelta), widthDelta };
}
export function evaluateRimWidth(wheelWidthIn: number, minRimWidthIn?: number | null, maxRimWidthIn?: number | null): 'within-range' | 'outside-range' | 'not-assessed' {
  if (!Number.isFinite(wheelWidthIn) || !Number.isFinite(minRimWidthIn) || !Number.isFinite(maxRimWidthIn)) return 'not-assessed';
  if ((minRimWidthIn as number) > (maxRimWidthIn as number)) return 'not-assessed';
  return wheelWidthIn >= (minRimWidthIn as number) && wheelWidthIn <= (maxRimWidthIn as number) ? 'within-range' : 'outside-range';
}
