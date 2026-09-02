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

// Timing-named aliases remain while existing store and layer-randomizer
// callers transition to the distribution terminology.
export type GradientTimingPresetId = GradientDistributionPresetId;
export type GradientTimingPresetOption = GradientDistributionPresetOption;

export type AgeGradientPreset = {
  id: string;
  name: string;
  backgroundColor: string;
  ageLength: number;
  ageLoop: boolean;
  stops: AgeGradientStop[];
};

export type TrailGradientPreset = {
  id: string;
  name: string;
  backgroundColor: string;
  monoColor: string;
  trailLength: number;
  trailLoop: boolean;
  stops: AgeGradientStop[];
};

export type RefractoryGradientPreset = {
  aliveColor: string;
  backgroundColor: string;
  id: string;
  name: string;
  stops: AgeGradientStop[];
};

export type AgeGradientStyleId = 'pulse' | 'flow' | 'rise' | 'flare';

export type AgeGradientStyleOption = {
  id: AgeGradientStyleId;
  label: string;
};

export type TrailGradientStyleId = 'echo' | 'fade' | 'stain';

export type TrailGradientStyleOption = {
  id: TrailGradientStyleId;
  label: string;
};

export type VisualFamilyStrategyId =
  | 'cycle'
  | 'rise-fall'
  | 'flare-echo'
  | 'loop-fade'
  | 'burn-in'
  | 'divergence'
  | 'plasma'
  | 'polarity'
  | 'heatmap';

export type VisualFamilyStrategyOption = {
  id: VisualFamilyStrategyId;
  label: string;
};

// Volume retains its existing lifecycle-facing contract until its visual
// randomizer is revisited, but it consumes the same strategy values.
export type LifecycleGradientStyleId = VisualFamilyStrategyId;
export type LifecycleGradientStyleOption = VisualFamilyStrategyOption;

export type RefractoryGradientStyleId =
  | 'flow'
  | 'echo'
  | 'stain';

export type RefractoryGradientStyleOption = {
  id: RefractoryGradientStyleId;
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
export const DEFAULT_REFRACTORY_GRADIENT_STOPS: AgeGradientStop[] = [
  { color: '#ff9a00', position: 0 },
  { color: '#a80000', position: 100 },
];
export const STRUCTURED_VISUAL_AGE_LENGTH_RANGE = [6, 28] as const;
export const DEFAULT_EXPERIMENTAL_GLOW_RADIUS = 16;
export const MAX_EXPERIMENTAL_GLOW_RADIUS = 32;
export const AGE_GRADIENT_STYLES: AgeGradientStyleOption[] = [
  { id: 'pulse', label: 'Pulse' },
  { id: 'flow', label: 'Flow' },
  { id: 'rise', label: 'Rise' },
  { id: 'flare', label: 'Flare' },
];

export const TRAIL_GRADIENT_STYLES: TrailGradientStyleOption[] = [
  { id: 'echo', label: 'Echo' },
  { id: 'fade', label: 'Fade' },
  { id: 'stain', label: 'Stain' },
];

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
];

export const LIFECYCLE_GRADIENT_STYLES: LifecycleGradientStyleOption[] =
  VISUAL_FAMILY_STRATEGIES;

export const REFRACTORY_GRADIENT_STYLES:
  RefractoryGradientStyleOption[] = [
    { id: 'flow', label: 'Flow' },
    { id: 'echo', label: 'Echo' },
    { id: 'stain', label: 'Stain' },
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

export const GRADIENT_TIMING_PRESETS = GRADIENT_DISTRIBUTION_PRESETS;

// AGE_GRADIENT_PRESETS, TRAIL_GRADIENT_PRESETS, and
// REFRACTORY_GRADIENT_PRESETS are intentionally retained while their 2D UI is
// deferred. Future visual-family and preset work may reuse them.
export const AGE_GRADIENT_PRESETS: AgeGradientPreset[] = [
  {
    id: 'rgb-pulse',
    name: 'RGB Pulse',
    backgroundColor: '#000000',
    ageLength: 128,
    ageLoop: true,
    stops: [
      { color: '#000000', position: 0 },
      { color: '#ff1e3c', position: 15 },
      { color: '#235bff', position: 50 },
      { color: '#22f05a', position: 85 },
      { color: '#000000', position: 100 },
    ],
  },
  {
    id: 'neon-pulse-bands',
    name: 'Neon Pulse Bands',
    backgroundColor: '#030408',
    ageLength: 144,
    ageLoop: true,
    stops: [
      { color: '#030408', position: 0 },
      { color: '#00f5ff', position: 4 },
      { color: '#030408', position: 7 },
      { color: '#ff2bd6', position: 78 },
      { color: '#030408', position: 85 },
      { color: '#b6ff2e', position: 93 },
      { color: '#030408', position: 100 },
    ],
  },
  {
    id: 'ember-pulse',
    name: 'Ember Pulse',
    backgroundColor: '#090201',
    ageLength: 320,
    ageLoop: true,
    stops: [
      { color: '#090201', position: 0 },
      { color: '#5f1308', position: 34 },
      { color: '#ff6a00', position: 61 },
      { color: '#ff2a2a', position: 81 },
      { color: '#6d1b7b', position: 94 },
      { color: '#090201', position: 100 },
    ],
  },
  {
    id: 'ghost-pulse',
    name: 'Ghost Pulse',
    backgroundColor: '#000000',
    ageLength: 96,
    ageLoop: true,
    stops: [
      { color: '#000000', position: 0 },
      { color: '#6f7f8f', position: 15 },
      { color: '#f4fbff', position: 50 },
      { color: '#6be7ff', position: 85 },
      { color: '#000000', position: 100 },
    ],
  },
  {
    id: 'aurora-loop',
    name: 'Aurora Loop',
    backgroundColor: '#06120f',
    ageLength: 640,
    ageLoop: true,
    stops: [
      { color: '#06120f', position: 0 },
      { color: '#16f2a5', position: 25 },
      { color: '#18a0fb', position: 50 },
      { color: '#b673ff', position: 75 },
      { color: '#06120f', position: 100 },
    ],
  },
  {
    id: 'thermal-rise',
    name: 'Thermal Rise',
    backgroundColor: '#160000',
    ageLength: 840,
    ageLoop: false,
    stops: [
      { color: '#160000', position: 0 },
      { color: '#7a1300', position: 41 },
      { color: '#ff6a00', position: 72 },
      { color: '#ffd166', position: 92 },
      { color: '#ffffff', position: 100 },
    ],
  },
  {
    id: 'ocean-current',
    name: 'Ocean Current',
    backgroundColor: '#010922',
    ageLength: 960,
    ageLoop: true,
    stops: [
      { color: '#010922', position: 0 },
      { color: '#064a7a', position: 13 },
      { color: '#08d5c7', position: 25 },
      { color: '#d9fff6', position: 63 },
      { color: '#010922', position: 100 },
    ],
  },
  {
    id: 'monochrome-fade',
    name: 'Monochrome Fade',
    backgroundColor: '#050607',
    ageLength: 520,
    ageLoop: false,
    stops: [
      { color: '#ffffff', position: 0 },
      { color: '#aeb7bd', position: 13 },
      { color: '#4c5358', position: 47 },
      { color: '#050607', position: 100 },
    ],
  },
  {
    id: 'candy-flare',
    name: 'Candy Flare',
    backgroundColor: '#fff2f7',
    ageLength: 160,
    ageLoop: true,
    stops: [
      { color: '#fff2f7', position: 0 },
      { color: '#f51b72', position: 6 },
      { color: '#ff8a00', position: 78 },
      { color: '#7a3cff', position: 89 },
      { color: '#fff2f7', position: 100 },
    ],
  },
  {
    id: 'solar-bloom',
    name: 'Solar Bloom',
    backgroundColor: '#120500',
    ageLength: 480,
    ageLoop: true,
    stops: [
      { color: '#120500', position: 0 },
      { color: '#c31a00', position: 34 },
      { color: '#ff7a00', position: 61 },
      { color: '#ffe66d', position: 81 },
      { color: '#ff2a6d', position: 94 },
      { color: '#120500', position: 100 },
    ],
  },
  {
    id: 'violet-static',
    name: 'Violet Static',
    backgroundColor: '#18002b',
    ageLength: 112,
    ageLoop: true,
    stops: [
      { color: '#18002b', position: 0 },
      { color: '#ff2bd6', position: 4 },
      { color: '#18002b', position: 9 },
      { color: '#00e5ff', position: 82 },
      { color: '#ffd166', position: 91 },
      { color: '#18002b', position: 100 },
    ],
  },
  {
    id: 'paper-ink-fade',
    name: 'Paper Ink Fade',
    backgroundColor: '#f4efe3',
    ageLength: 900,
    ageLoop: false,
    stops: [
      { color: '#171512', position: 0 },
      { color: '#7b2d26', position: 13 },
      { color: '#c67c3b', position: 47 },
      { color: '#f4efe3', position: 100 },
    ],
  },
  {
    id: 'blueprint-rise',
    name: 'Blueprint Rise',
    backgroundColor: '#071a33',
    ageLength: 1100,
    ageLoop: false,
    stops: [
      { color: '#071a33', position: 0 },
      { color: '#0f5c8c', position: 53 },
      { color: '#2ee6ff', position: 87 },
      { color: '#f8fbff', position: 100 },
    ],
  },
];

export const TRAIL_GRADIENT_PRESETS: TrailGradientPreset[] = [
  {
    id: 'ember-afterglow',
    name: 'Ember Afterglow',
    backgroundColor: '#080201',
    monoColor: '#fff6d8',
    trailLength: 640,
    trailLoop: false,
    stops: [
      { color: '#fff0b8', position: 0 },
      { color: '#ff7a00', position: 8 },
      { color: '#9d1300', position: 28 },
      { color: '#2b0803', position: 59 },
      { color: '#080201', position: 100 },
    ],
  },
  {
    id: 'cold-ash',
    name: 'Cold Ash',
    backgroundColor: '#050607',
    monoColor: '#f8fbff',
    trailLength: 760,
    trailLoop: false,
    stops: [
      { color: '#f8fbff', position: 0 },
      { color: '#9aa7ad', position: 13 },
      { color: '#4d565c', position: 47 },
      { color: '#050607', position: 100 },
    ],
  },
  {
    id: 'paper-ash',
    name: 'Paper Ash',
    backgroundColor: '#f3eadb',
    monoColor: '#211915',
    trailLength: 840,
    trailLoop: false,
    stops: [
      { color: '#211915', position: 0 },
      { color: '#7d6d60', position: 13 },
      { color: '#b8aa9a', position: 47 },
      { color: '#f3eadb', position: 100 },
    ],
  },
  {
    id: 'ghost-residue',
    name: 'Ghost Residue',
    backgroundColor: '#00050a',
    monoColor: '#eaffff',
    trailLength: 520,
    trailLoop: false,
    stops: [
      { color: '#eaffff', position: 0 },
      { color: '#69f0ff', position: 17 },
      { color: '#335d90', position: 50 },
      { color: '#00050a', position: 100 },
    ],
  },
  {
    id: 'electric-fade',
    name: 'Electric Fade',
    backgroundColor: '#010313',
    monoColor: '#f7fbff',
    trailLength: 360,
    trailLoop: false,
    stops: [
      { color: '#f7fbff', position: 0 },
      { color: '#00e5ff', position: 6 },
      { color: '#7a3cff', position: 78 },
      { color: '#060522', position: 89 },
      { color: '#010313', position: 100 },
    ],
  },
  {
    id: 'acid-echo',
    name: 'Acid Echo',
    backgroundColor: '#020700',
    monoColor: '#020700',
    trailLength: 300,
    trailLoop: true,
    stops: [
      { color: '#020700', position: 0 },
      { color: '#c6ff2e', position: 15 },
      { color: '#00f5a0', position: 50 },
      { color: '#301157', position: 85 },
      { color: '#020700', position: 100 },
    ],
  },
  {
    id: 'neon-echo-bands',
    name: 'Neon Echo Bands',
    backgroundColor: '#030408',
    monoColor: '#030408',
    trailLength: 220,
    trailLoop: true,
    stops: [
      { color: '#030408', position: 0 },
      { color: '#00f5ff', position: 4 },
      { color: '#030408', position: 7 },
      { color: '#ff2bd6', position: 78 },
      { color: '#030408', position: 85 },
      { color: '#b6ff2e', position: 93 },
      { color: '#030408', position: 100 },
    ],
  },
  {
    id: 'candy-echo',
    name: 'Candy Echo',
    backgroundColor: '#fff2f7',
    monoColor: '#fff2f7',
    trailLength: 420,
    trailLoop: true,
    stops: [
      { color: '#fff2f7', position: 0 },
      { color: '#f51b72', position: 15 },
      { color: '#ff8a00', position: 50 },
      { color: '#7a3cff', position: 85 },
      { color: '#fff2f7', position: 100 },
    ],
  },
  {
    id: 'blue-signal-echo',
    name: 'Blue Signal Echo',
    backgroundColor: '#021026',
    monoColor: '#021026',
    trailLength: 720,
    trailLoop: true,
    stops: [
      { color: '#021026', position: 0 },
      { color: '#178cff', position: 25 },
      { color: '#8ff6ff', position: 75 },
      { color: '#021026', position: 100 },
    ],
  },
  {
    id: 'violet-bruise',
    name: 'Violet Bruise',
    backgroundColor: '#110018',
    monoColor: '#ffd6ff',
    trailLength: 1200,
    trailLoop: false,
    stops: [
      { color: '#ffd6ff', position: 0 },
      { color: '#ff2bd6', position: 53 },
      { color: '#6f2dff', position: 87 },
      { color: '#2c0642', position: 100 },
    ],
  },
  {
    id: 'ink-stain',
    name: 'Ink Stain',
    backgroundColor: '#f4efe3',
    monoColor: '#f4efe3',
    trailLength: 4096,
    trailLoop: false,
    stops: [
      { color: '#f4efe3', position: 0 },
      { color: '#7d3f2a', position: 79 },
      { color: '#172231', position: 100 },
    ],
  },
  {
    id: 'copper-patina',
    name: 'Copper Patina',
    backgroundColor: '#1a0c06',
    monoColor: '#ffb066',
    trailLength: 1800,
    trailLoop: false,
    stops: [
      { color: '#ffb066', position: 0 },
      { color: '#a94a20', position: 53 },
      { color: '#1cc7a8', position: 87 },
      { color: '#0a5b51', position: 100 },
    ],
  },
  {
    id: 'blueprint-scar',
    name: 'Blueprint Scar',
    backgroundColor: '#071a33',
    monoColor: '#071a33',
    trailLength: 960,
    trailLoop: false,
    stops: [
      { color: '#071a33', position: 0 },
      { color: '#2ee6ff', position: 25 },
      { color: '#d9fff6', position: 75 },
      { color: '#17486b', position: 100 },
    ],
  },
  {
    id: 'rust-wash',
    name: 'Rust Wash',
    backgroundColor: '#f3eadb',
    monoColor: '#2b1408',
    trailLength: 1100,
    trailLoop: false,
    stops: [
      { color: '#2b1408', position: 0 },
      { color: '#9e3f12', position: 13 },
      { color: '#ca7a3c', position: 47 },
      { color: '#f3eadb', position: 100 },
    ],
  },
];

const STATE_HEAT_REFRACTORY_PRESET: RefractoryGradientPreset = {
  aliveColor: '#ffff00',
  backgroundColor: '#000000',
  id: 'state-heat',
  name: 'State Heat',
  stops: [
    { color: '#ff9a00', position: 0 },
    { color: '#ff3d00', position: 50 },
    { color: '#a80000', position: 100 },
  ],
};

export const REFRACTORY_GRADIENT_PRESETS:
  readonly RefractoryGradientPreset[] = [
    STATE_HEAT_REFRACTORY_PRESET,
    ...TRAIL_GRADIENT_PRESETS.map((preset) => ({
      aliveColor: preset.monoColor,
      backgroundColor: preset.backgroundColor,
      id: `refractory-${preset.id}`,
      name: preset.name,
      stops: preset.stops,
    })),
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

export const applyGradientTimingPreset = applyGradientDistributionPreset;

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
