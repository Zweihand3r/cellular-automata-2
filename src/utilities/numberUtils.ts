export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function clampInteger(value: number, min: number, max: number) {
  return clamp(Math.floor(value), min, max);
}

export function roundToStep(value: number, step: number) {
  return Number((Math.round(value / step) * step).toFixed(4));
}

export function lerp(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}
