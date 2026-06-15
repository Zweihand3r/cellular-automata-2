export type ColorStop = {
  position: number;
  color: [number, number, number];
};

export type ShadingMode = 'mono' | 'age' | 'decay';

export type AgeGradientStop = {
  color: string;
  position: number;
};

export type AgeGradientPreset = {
  id: string;
  name: string;
  backgroundColor: string;
  ageLength: number;
  ageLoop: boolean;
  stops: AgeGradientStop[];
};

export type DecayGradientPreset = {
  id: string;
  name: string;
  backgroundColor: string;
  aliveColor: string;
  decayLength: number;
  decayLoop: boolean;
  stops: AgeGradientStop[];
};

export type AgeGradientArchetypeId = 'pulse' | 'flow' | 'rise' | 'fade';

export type AgeGradientArchetypeOption = {
  id: AgeGradientArchetypeId;
  label: string;
};

export type DecayGradientArchetypeId = 'ember' | 'ash' | 'ghost' | 'stain';

export type DecayGradientArchetypeOption = {
  id: DecayGradientArchetypeId;
  label: string;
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

export const AGE_GRADIENT_ARCHETYPES: AgeGradientArchetypeOption[] = [
  { id: 'pulse', label: 'Pulse' },
  { id: 'flow', label: 'Flow' },
  { id: 'rise', label: 'Rise' },
  { id: 'fade', label: 'Fade' },
];

export const DECAY_GRADIENT_ARCHETYPES: DecayGradientArchetypeOption[] = [
  { id: 'ember', label: 'Ember' },
  { id: 'ash', label: 'Ash' },
  { id: 'ghost', label: 'Ghost' },
  { id: 'stain', label: 'Stain' },
];

export const AGE_GRADIENT_PRESETS: AgeGradientPreset[] = [
  {
    id: 'rgb-pulse',
    name: 'RGB Pulse',
    backgroundColor: '#000000',
    ageLength: 64,
    ageLoop: true,
    stops: [
      { color: '#000000', position: 0 },
      { color: '#ff1e3c', position: 16 },
      { color: '#235bff', position: 40 },
      { color: '#22f05a', position: 70 },
      { color: '#000000', position: 100 },
    ],
  },
  {
    id: 'neon-pulse-bands',
    name: 'Neon Pulse Bands',
    backgroundColor: '#030408',
    ageLength: 96,
    ageLoop: true,
    stops: [
      { color: '#030408', position: 0 },
      { color: '#00f5ff', position: 12 },
      { color: '#030408', position: 25 },
      { color: '#ff2bd6', position: 40 },
      { color: '#030408', position: 55 },
      { color: '#b6ff2e', position: 72 },
      { color: '#030408', position: 100 },
    ],
  },
  {
    id: 'ember-pulse',
    name: 'Ember Pulse',
    backgroundColor: '#090201',
    ageLength: 128,
    ageLoop: true,
    stops: [
      { color: '#090201', position: 0 },
      { color: '#5f1308', position: 20 },
      { color: '#ff6a00', position: 45 },
      { color: '#ff2a2a', position: 66 },
      { color: '#6d1b7b', position: 84 },
      { color: '#090201', position: 100 },
    ],
  },
  {
    id: 'ghost-pulse',
    name: 'Ghost Pulse',
    backgroundColor: '#000000',
    ageLength: 72,
    ageLoop: true,
    stops: [
      { color: '#000000', position: 0 },
      { color: '#6f7f8f', position: 24 },
      { color: '#f4fbff', position: 48 },
      { color: '#6be7ff', position: 72 },
      { color: '#000000', position: 100 },
    ],
  },
  {
    id: 'aurora-loop',
    name: 'Aurora Loop',
    backgroundColor: '#06120f',
    ageLength: 180,
    ageLoop: true,
    stops: [
      { color: '#06120f', position: 0 },
      { color: '#16f2a5', position: 25 },
      { color: '#18a0fb', position: 55 },
      { color: '#b673ff', position: 82 },
      { color: '#06120f', position: 100 },
    ],
  },
  {
    id: 'thermal-rise',
    name: 'Thermal Rise',
    backgroundColor: '#160000',
    ageLength: 255,
    ageLoop: false,
    stops: [
      { color: '#160000', position: 0 },
      { color: '#7a1300', position: 24 },
      { color: '#ff6a00', position: 52 },
      { color: '#ffd166', position: 78 },
      { color: '#ffffff', position: 100 },
    ],
  },
  {
    id: 'ocean-current',
    name: 'Ocean Current',
    backgroundColor: '#010922',
    ageLength: 144,
    ageLoop: true,
    stops: [
      { color: '#010922', position: 0 },
      { color: '#064a7a', position: 24 },
      { color: '#08d5c7', position: 52 },
      { color: '#d9fff6', position: 78 },
      { color: '#010922', position: 100 },
    ],
  },
  {
    id: 'monochrome-fade',
    name: 'Monochrome Fade',
    backgroundColor: '#050607',
    ageLength: 255,
    ageLoop: false,
    stops: [
      { color: '#ffffff', position: 0 },
      { color: '#aeb7bd', position: 35 },
      { color: '#4c5358', position: 70 },
      { color: '#050607', position: 100 },
    ],
  },
  {
    id: 'candy-flare',
    name: 'Candy Flare',
    backgroundColor: '#fff2f7',
    ageLength: 112,
    ageLoop: true,
    stops: [
      { color: '#fff2f7', position: 0 },
      { color: '#f51b72', position: 18 },
      { color: '#ff8a00', position: 38 },
      { color: '#7a3cff', position: 64 },
      { color: '#fff2f7', position: 100 },
    ],
  },
  {
    id: 'solar-bloom',
    name: 'Solar Bloom',
    backgroundColor: '#120500',
    ageLength: 156,
    ageLoop: true,
    stops: [
      { color: '#120500', position: 0 },
      { color: '#c31a00', position: 20 },
      { color: '#ff7a00', position: 42 },
      { color: '#ffe66d', position: 64 },
      { color: '#ff2a6d', position: 84 },
      { color: '#120500', position: 100 },
    ],
  },
  {
    id: 'violet-static',
    name: 'Violet Static',
    backgroundColor: '#18002b',
    ageLength: 88,
    ageLoop: true,
    stops: [
      { color: '#18002b', position: 0 },
      { color: '#ff2bd6', position: 14 },
      { color: '#18002b', position: 28 },
      { color: '#00e5ff', position: 48 },
      { color: '#ffd166', position: 68 },
      { color: '#18002b', position: 100 },
    ],
  },
  {
    id: 'paper-ink-fade',
    name: 'Paper Ink Fade',
    backgroundColor: '#f4efe3',
    ageLength: 220,
    ageLoop: false,
    stops: [
      { color: '#171512', position: 0 },
      { color: '#7b2d26', position: 34 },
      { color: '#c67c3b', position: 66 },
      { color: '#f4efe3', position: 100 },
    ],
  },
  {
    id: 'blueprint-rise',
    name: 'Blueprint Rise',
    backgroundColor: '#071a33',
    ageLength: 210,
    ageLoop: false,
    stops: [
      { color: '#071a33', position: 0 },
      { color: '#0f5c8c', position: 26 },
      { color: '#2ee6ff', position: 58 },
      { color: '#f8fbff', position: 100 },
    ],
  },
];

export const DECAY_GRADIENT_PRESETS: DecayGradientPreset[] = [
  {
    id: 'ember-afterglow',
    name: 'Ember Afterglow',
    backgroundColor: '#080201',
    aliveColor: '#fff6d8',
    decayLength: 180,
    decayLoop: false,
    stops: [
      { color: '#fff0b8', position: 0 },
      { color: '#ff7a00', position: 18 },
      { color: '#9d1300', position: 46 },
      { color: '#2b0803', position: 76 },
      { color: '#080201', position: 100 },
    ],
  },
  {
    id: 'cold-ash',
    name: 'Cold Ash',
    backgroundColor: '#050607',
    aliveColor: '#f8fbff',
    decayLength: 220,
    decayLoop: false,
    stops: [
      { color: '#f8fbff', position: 0 },
      { color: '#9aa7ad', position: 28 },
      { color: '#4d565c', position: 62 },
      { color: '#050607', position: 100 },
    ],
  },
  {
    id: 'ghost-residue',
    name: 'Ghost Residue',
    backgroundColor: '#00050a',
    aliveColor: '#eaffff',
    decayLength: 150,
    decayLoop: false,
    stops: [
      { color: '#eaffff', position: 0 },
      { color: '#69f0ff', position: 24 },
      { color: '#335d90', position: 56 },
      { color: '#00050a', position: 100 },
    ],
  },
  {
    id: 'violet-stain',
    name: 'Violet Stain',
    backgroundColor: '#110018',
    aliveColor: '#ffd6ff',
    decayLength: 255,
    decayLoop: false,
    stops: [
      { color: '#ffd6ff', position: 0 },
      { color: '#ff2bd6', position: 22 },
      { color: '#6f2dff', position: 52 },
      { color: '#2c0642', position: 78 },
      { color: '#110018', position: 100 },
    ],
  },
  {
    id: 'rust-wash',
    name: 'Rust Wash',
    backgroundColor: '#f3eadb',
    aliveColor: '#2b1408',
    decayLength: 210,
    decayLoop: false,
    stops: [
      { color: '#2b1408', position: 0 },
      { color: '#9e3f12', position: 30 },
      { color: '#ca7a3c', position: 62 },
      { color: '#f3eadb', position: 100 },
    ],
  },
  {
    id: 'acid-trace',
    name: 'Acid Trace',
    backgroundColor: '#020700',
    aliveColor: '#eaff6b',
    decayLength: 96,
    decayLoop: true,
    stops: [
      { color: '#020700', position: 0 },
      { color: '#c6ff2e', position: 18 },
      { color: '#00f5a0', position: 42 },
      { color: '#301157', position: 70 },
      { color: '#020700', position: 100 },
    ],
  },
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

export function matchesAgeGradientPreset(
  stops: AgeGradientStop[],
  ageLength: number,
  ageLoop: boolean,
  backgroundColor: string,
  preset: AgeGradientPreset,
) {
  return (
    ageLength === preset.ageLength &&
    ageLoop === preset.ageLoop &&
    backgroundColor.toLowerCase() === preset.backgroundColor.toLowerCase() &&
    stops.length === preset.stops.length &&
    stops.every((stop, index) => {
      const presetStop = preset.stops[index];

      return (
        presetStop !== undefined &&
        stop.position === presetStop.position &&
        stop.color.toLowerCase() === presetStop.color.toLowerCase()
      );
    })
  );
}

export function matchesDecayGradientPreset(
  stops: AgeGradientStop[],
  decayLength: number,
  decayLoop: boolean,
  backgroundColor: string,
  aliveColor: string,
  preset: DecayGradientPreset,
) {
  return (
    decayLength === preset.decayLength &&
    decayLoop === preset.decayLoop &&
    backgroundColor.toLowerCase() === preset.backgroundColor.toLowerCase() &&
    aliveColor.toLowerCase() === preset.aliveColor.toLowerCase() &&
    stops.length === preset.stops.length &&
    stops.every((stop, index) => {
      const presetStop = preset.stops[index];

      return (
        presetStop !== undefined &&
        stop.position === presetStop.position &&
        stop.color.toLowerCase() === presetStop.color.toLowerCase()
      );
    })
  );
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
