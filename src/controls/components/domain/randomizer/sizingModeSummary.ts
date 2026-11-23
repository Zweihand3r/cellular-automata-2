import {
  CELL_SIZING_MODE_OPTIONS,
  type CellSizingLayerId,
  type CellSizingMode,
} from '../../../../constants/cellSizing';

type SizingModeProfiles = Record<CellSizingLayerId, { mode: CellSizingMode }>;

// Living, Refractory, and Trails modes for the Sizing and Heights lock rows,
// e.g. "Grow / Shrink / Shrink".
export function formatSizingModes(profiles: SizingModeProfiles) {
  return [profiles.living, profiles.refractory, profiles.trails]
    .map(({ mode }) => (
      CELL_SIZING_MODE_OPTIONS.find((option) => option.value === mode)?.label
        ?? mode
    ))
    .join(' / ');
}
