export const MIN_CELL_SIZE = 1;
export const MAX_CELL_SIZE = 32;
export const CELL_SIZE_OPTIONS = Array.from(
  { length: MAX_CELL_SIZE - MIN_CELL_SIZE + 1 },
  (_, index) => MIN_CELL_SIZE + index,
);
export const PLANET_DETAIL_OPTIONS = [128, 192, 256, 384, 512, 768, 1024, 1536, 2048, 3072, 4096];
export const PLANET_ATMOSPHERE_OPTIONS = ['none', 'rim', 'haze', 'bulb'] as const;
