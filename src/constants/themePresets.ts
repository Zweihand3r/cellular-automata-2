export const DEFAULT_PRIMARY_COLOR = '#93c5ff';

export const PRIMARY_COLOR_PRESETS = [
  { label: 'Cloud blue', color: DEFAULT_PRIMARY_COLOR },
  { label: 'Soft violet', color: '#c7b7ff' },
  { label: 'Rose pulse', color: '#ff9ed2' },
  { label: 'Warm amber', color: '#ffd166' },
  { label: 'Lime mist', color: '#d6f6ba' },
] as const;

export function normalizePrimaryColor(color: unknown) {
  const normalizedColor = typeof color === 'string'
    ? color.toLowerCase()
    : undefined;

  return PRIMARY_COLOR_PRESETS.find(
    (preset) => preset.color === normalizedColor,
  )?.color ?? DEFAULT_PRIMARY_COLOR;
}
