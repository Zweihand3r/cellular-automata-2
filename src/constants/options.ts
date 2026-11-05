export const MIN_CELL_SIZE = 1;
export const MAX_CELL_SIZE = 32;
export const PLANET_ATMOSPHERE_OPTIONS = ['none', 'rim', 'haze', 'bulb'] as const;
export const PLANET_ATMOSPHERE_LABELED_OPTIONS = PLANET_ATMOSPHERE_OPTIONS.map((value) => ({
  value,
  label: { none: 'None', rim: 'Rim', haze: 'Haze', bulb: 'Bulb' }[value],
}));
