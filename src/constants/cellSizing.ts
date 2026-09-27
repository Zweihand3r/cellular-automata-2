import { clamp } from '../utilities/numberUtils';

export type CellSizingMode = 'fixed' | 'grow' | 'shrink' | 'pulse';

export type RefractoryCellSizingMode = Exclude<CellSizingMode, 'pulse'>;

export type CellSizingLayerId = 'living' | 'refractory' | 'trails';

export type CellSizingProfile<
  TMode extends CellSizingMode = CellSizingMode,
> = {
  mode: TMode;
  minFill: number;
  maxFill: number;
};

export type CellSizingSettings = {
  living: CellSizingProfile;
  refractory: CellSizingProfile<RefractoryCellSizingMode>;
  trails: CellSizingProfile;
};

export const MIN_CELL_FILL = 0.1;
export const MAX_CELL_FILL = 1;

export const DEFAULT_CELL_SIZING_ENABLED = false;

export const DEFAULT_CELL_SIZING: CellSizingSettings = {
  living: {
    mode: 'grow',
    minFill: 0.3,
    maxFill: 1,
  },
  refractory: {
    mode: 'shrink',
    minFill: 0.5,
    maxFill: 1,
  },
  trails: {
    mode: 'shrink',
    minFill: 0.1,
    maxFill: 0.5,
  },
};

export const CELL_SIZING_MODE_OPTIONS: readonly {
  label: string;
  value: CellSizingMode;
}[] = [
  { label: 'Fixed', value: 'fixed' },
  { label: 'Grow', value: 'grow' },
  { label: 'Shrink', value: 'shrink' },
  { label: 'Pulse', value: 'pulse' },
];

export const REFRACTORY_CELL_SIZING_MODE_OPTIONS =
  CELL_SIZING_MODE_OPTIONS.filter(
    (option): option is { label: string; value: RefractoryCellSizingMode } => (
      option.value !== 'pulse'
    ),
  );

export function cloneCellSizingSettings(
  settings: CellSizingSettings,
): CellSizingSettings {
  return {
    living: { ...settings.living },
    refractory: { ...settings.refractory },
    trails: { ...settings.trails },
  };
}

export function setCellSizingProfileMode(
  settings: CellSizingSettings,
  layer: CellSizingLayerId,
  mode: CellSizingMode,
): CellSizingSettings {
  if (layer === 'living') {
    return {
      ...settings,
      living: { ...settings.living, mode },
    };
  }

  if (layer === 'trails') {
    return {
      ...settings,
      trails: { ...settings.trails, mode },
    };
  }

  return mode === 'pulse'
    ? settings
    : {
        ...settings,
        refractory: { ...settings.refractory, mode },
      };
}

export function setCellSizingProfileMinFill(
  settings: CellSizingSettings,
  layer: CellSizingLayerId,
  minFill: number,
): CellSizingSettings {
  return {
    ...settings,
    [layer]: {
      ...settings[layer],
      minFill: clamp(
        minFill,
        MIN_CELL_FILL,
        settings[layer].maxFill,
      ),
    },
  };
}

export function setCellSizingProfileMaxFill(
  settings: CellSizingSettings,
  layer: CellSizingLayerId,
  maxFill: number,
): CellSizingSettings {
  const nextMaxFill = clamp(maxFill, MIN_CELL_FILL, MAX_CELL_FILL);

  return {
    ...settings,
    [layer]: {
      ...settings[layer],
      minFill: Math.min(settings[layer].minFill, nextMaxFill),
      maxFill: nextMaxFill,
    },
  };
}
