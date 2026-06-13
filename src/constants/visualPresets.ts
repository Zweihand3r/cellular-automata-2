export type ColorStop = {
  position: number;
  color: [number, number, number];
};

export type ShadingMode = 'mono' | 'age';

export type AgeGradientStop = {
  color: string;
  position: number;
};

export type CompiledAgeGradient = {
  colors: [number, number, number][];
  positions: number[];
  ageStep: number;
};

export const MAX_AGE_GRADIENT_STOPS = 8;
export const DEFAULT_BACKGROUND_COLOR = '#000000';
export const DEFAULT_MONO_COLOR = '#ffffff';
export const DEFAULT_SHADING_MODE: ShadingMode = 'mono';
export const DEFAULT_AGE_LOOP = false;
export const DEFAULT_AGE_LENGTH = 255;

export const DEFAULT_AGE_GRADIENT_STOPS: AgeGradientStop[] = [
  { color: '#78f2e0', position: 0 },
  { color: '#d1f57a', position: 28 },
  { color: '#ff8a47', position: 62 },
  { color: '#eb42b8', position: 100 },
];

export function compileAgeGradient(
  stops: AgeGradientStop[],
  ageLength: number,
): CompiledAgeGradient {
  const safeStops = stops
    .slice(0, MAX_AGE_GRADIENT_STOPS)
    .map((stop) => ({
      ...stop,
      position: clampPosition(stop.position),
    }))
    .sort((left, right) => left.position - right.position);

  return {
    colors: safeStops.map((stop) => hexToRgb(stop.color)),
    positions: safeStops.map((stop) => stop.position / 100),
    ageStep: 1 / Math.max(1, Math.floor(ageLength)),
  };
}

export function clampPosition(position: number) {
  return Math.min(100, Math.max(0, Math.round(position)));
}

export function hexToRgb(hexColor: string): [number, number, number] {
  const normalized = hexColor.replace('#', '');
  const value = Number.parseInt(normalized, 16);

  return [
    ((value >> 16) & 255) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255,
  ];
}
