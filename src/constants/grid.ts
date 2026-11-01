export const MAX_GRID_DIMENSION = 4096;
export const VIEWPORT_GRID_CELL_SIZES = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24];
export const RECOMMENDED_SIZING_CELL_PIXELS = 16;

const GRID_PRESET_WIDTHS = [128, 192, 256, 384, 512, 768, 1024, 1536, 2048, 3072, 4096];

export const SQUARE_GRID_PRESETS = GRID_PRESET_WIDTHS.map((width) => ({
  value: width,
  label: `${width} × ${width}`,
  columns: width,
  rows: width,
}));

export const PLANET_GRID_PRESETS = GRID_PRESET_WIDTHS.map((width) => ({
  value: width,
  label: `${width} × ${width / 2}`,
  columns: width,
  rows: width / 2,
}));
