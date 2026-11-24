import { BLACK_RGB, parseHexColor } from '../utilities/colorUtils';
import { clamp } from '../utilities/numberUtils';

export type ColorStop = {
  position: number;
  color: [number, number, number];
};

export type AgeGradientStop = {
  color: string;
  position: number;
};

export type GradientDistributionPresetId =
  | 'even'
  | 'bloom'
  | 'flash'
  | 'pulse'
  | 'comet'
  | 'hold-start'
  | 'hold-end'
  | 'snap';

export type GradientDistributionPresetOption = {
  id: GradientDistributionPresetId;
  label: string;
};

// Age and Trails share these styles: what a cell's color does as its phase
// advances (its age for Age, the time since death for Trails). Each style
// rolls one of two variants and a soft or crisp edge.
export type LayerGradientStyleId =
  | 'rise'
  | 'fade'
  | 'ring'
  | 'shift'
  | 'pulse'
  | 'streak'
  | 'flow';

export type LayerGradientStyleOption = {
  id: LayerGradientStyleId;
  label: string;
};

export type LayerGradientVariantOption = {
  readonly id: string;
  readonly label: string;
};

export type LayerGradientVariantId<
  Style extends LayerGradientStyleId = LayerGradientStyleId,
> = (typeof LAYER_GRADIENT_VARIANTS)[Style][number]['id'];

// Crisp edges switch colors at once instead of blending.
export type GradientEdge = 'soft' | 'crisp';

export type VisualFamilyStrategyId =
  | 'cycle'
  | 'rise-fall'
  | 'flare-echo'
  | 'loop-fade'
  | 'burn-in'
  | 'divergence'
  | 'plasma'
  | 'polarity'
  | 'heatmap'
  | 'scan'
  | 'contour'
  | 'wake'
  | 'afterimage'
  | 'terrace'
  | 'tide'
  | 'ember';

export type VisualFamilyStrategyOption = {
  id: VisualFamilyStrategyId;
  label: string;
};

export type CompiledGradient = {
  colors: [number, number, number][];
  positions: number[];
};

export type CompiledAgeGradient = CompiledGradient & {
  ageStep: number;
};

export const MAX_AGE_GRADIENT_STOPS = 12;
export const MAX_PHASE_LENGTH_STEPS = 4096;
export const DEFAULT_BACKGROUND_COLOR = '#000000';
export const DEFAULT_MONO_COLOR = '#ffffff';
export const STRUCTURED_VISUAL_AGE_LENGTH_RANGE = [6, 28] as const;
// Volume Fractals: trails of the last few steps steady a strobing fractal;
// longer ones fill the volume.
export const FRACTALS_VISUAL_TRAIL_LENGTH_RANGE = [2, 6] as const;
export const LAYER_GRADIENT_STYLES: LayerGradientStyleOption[] = [
  { id: 'rise', label: 'Rise' },
  { id: 'fade', label: 'Fade' },
  { id: 'ring', label: 'Ring' },
  { id: 'shift', label: 'Shift' },
  { id: 'pulse', label: 'Pulse' },
  { id: 'streak', label: 'Streak' },
  { id: 'flow', label: 'Flow' },
];

export const LAYER_GRADIENT_VARIANTS = {
  rise: [{ id: 'early', label: 'Early' }, { id: 'late', label: 'Late' }],
  fade: [{ id: 'flash', label: 'Flash' }, { id: 'linger', label: 'Linger' }],
  ring: [{ id: 'near', label: 'Near' }, { id: 'far', label: 'Far' }],
  shift: [{ id: 'two-tone', label: 'Two-tone' }, { id: 'path', label: 'Path' }],
  pulse: [{ id: 'sweep', label: 'Sweep' }, { id: 'bands', label: 'Bands' }],
  streak: [{ id: 'single', label: 'Single' }, { id: 'train', label: 'Train' }],
  flow: [{ id: 'close', label: 'Close' }, { id: 'wide', label: 'Wide' }],
} as const satisfies Record<
  LayerGradientStyleId,
  readonly LayerGradientVariantOption[]
>;

export const VISUAL_FAMILY_STRATEGIES: VisualFamilyStrategyOption[] = [
  { id: 'cycle', label: 'Cycle' },
  { id: 'rise-fall', label: 'Rise/Fall' },
  { id: 'flare-echo', label: 'Flare Echo' },
  { id: 'loop-fade', label: 'Loop/Fade' },
  { id: 'burn-in', label: 'Burn-In' },
  { id: 'divergence', label: 'Divergence' },
  { id: 'polarity', label: 'Polarity' },
  { id: 'heatmap', label: 'Heatmap' },
  { id: 'plasma', label: 'Plasma' },
  { id: 'scan', label: 'Scan' },
  { id: 'contour', label: 'Contour' },
  { id: 'wake', label: 'Wake' },
  { id: 'afterimage', label: 'Afterimage' },
  { id: 'terrace', label: 'Terrace' },
  { id: 'tide', label: 'Tide' },
  { id: 'ember', label: 'Ember' },
];

export const GRADIENT_DISTRIBUTION_PRESETS:
  GradientDistributionPresetOption[] = [
  { id: 'even', label: 'Even' },
  { id: 'bloom', label: 'Bloom' },
  { id: 'flash', label: 'Flash' },
  { id: 'pulse', label: 'Pulse' },
  { id: 'comet', label: 'Comet' },
  { id: 'hold-start', label: 'Hold Start' },
  { id: 'hold-end', label: 'Hold End' },
  { id: 'snap', label: 'Snap' },
];

export function compileAgeGradient(
  stops: AgeGradientStop[],
  ageLength: number,
): CompiledAgeGradient {
  return {
    ...compileGradient(stops),
    ageStep: 1 / Math.max(1, Math.floor(ageLength)),
  };
}

export function compileGradient(
  stops: AgeGradientStop[],
): CompiledGradient {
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
  };
}

export function clampPosition(position: number) {
  return clamp(Math.round(position), 0, 100);
}

export function applyGradientDistributionPreset(
  stops: AgeGradientStop[],
  distributionPresetId: GradientDistributionPresetId,
) {
  const positions = createGradientDistributionPositions(
    stops.length,
    distributionPresetId,
  );

  return stops.map((stop, index) => ({
    ...stop,
    position: positions[index] ?? stop.position,
  }));
}

export function hexToRgb(hexColor: string): [number, number, number] {
  const { red, green, blue } = parseHexColor(hexColor, BLACK_RGB);

  return [
    red / 255,
    green / 255,
    blue / 255,
  ];
}

export function createGradientDistributionPositions(
  count: number,
  distributionPresetId: GradientDistributionPresetId,
) {
  if (count <= 1) {
    return [0];
  }

  return Array.from({ length: count }, (_, index) => {
    if (index === 0) {
      return 0;
    }

    if (index === count - 1) {
      return 100;
    }

    const progress = index / (count - 1);
    const shapedProgress = shapeDistributionProgress(
      progress,
      distributionPresetId,
    );

    return clampDistributionPosition(
      Math.round(shapedProgress * 100),
      index,
      count,
    );
  });
}

function shapeDistributionProgress(
  progress: number,
  distributionPresetId: GradientDistributionPresetId,
) {
  switch (distributionPresetId) {
    case 'bloom':
      return 1 - (1 - progress) ** 1.85;
    case 'flash':
      return progress ** 1.85;
    case 'pulse':
      return 0.5 + Math.sin((progress - 0.5) * Math.PI) * 0.5;
    case 'comet':
      return progress < 0.5 ? progress * 0.5 : 0.25 + (progress - 0.5) * 1.5;
    case 'hold-start':
      return 0.58 + progress * 0.42;
    case 'hold-end':
      return progress * 0.42;
    case 'snap':
      return progress < 0.5 ? progress * 0.22 : 0.78 + (progress - 0.5) * 0.44;
    case 'even':
    default:
      return progress;
  }
}

function clampDistributionPosition(
  position: number,
  index: number,
  count: number,
) {
  return clamp(position, index, 100 - (count - 1 - index));
}
