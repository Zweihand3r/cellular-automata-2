import type {
  AgeGradientStop,
  VisualFamilyStrategyId,
} from './visualPresets';

export type VisualProfileId =
  | 'thermal-release'
  | 'aurora-current'
  | 'solar-current'
  | 'spectrum-plasma'
  | 'ultraviolet-plasma'
  | 'ember-polarity'
  | 'orchid-polarity'
  | 'prism-divergence';

export type VisualProfile = {
  id: VisualProfileId;
  strategy: VisualFamilyStrategyId;
  backgroundColor: string;
  monoColor: string;
  ageGradientStops: readonly AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  refractoryGradientStops: readonly AgeGradientStop[];
  trailGradientStops: readonly AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

export const CANONICAL_INITIAL_VISUAL_PROFILE: VisualProfile = {
  id: 'thermal-release',
  strategy: 'heatmap',
  backgroundColor: '#000000',
  monoColor: '#ffffff',
  ageGradientStops: [
    { color: '#c72400', position: 0 },
    { color: '#ff3d00', position: 28 },
    { color: '#ff9800', position: 62 },
    { color: '#ffe45c', position: 84 },
    { color: '#ffffff', position: 100 },
  ],
  ageLength: 220,
  ageLoop: false,
  refractoryGradientStops: [
    { color: '#ffffff', position: 0 },
    { color: '#ffd24a', position: 18 },
    { color: '#ff5a00', position: 42 },
    { color: '#e11900', position: 66 },
    { color: '#245bff', position: 86 },
    { color: '#9deeff', position: 100 },
  ],
  trailGradientStops: [
    { color: '#ffffff', position: 0 },
    { color: '#7eeaff', position: 14 },
    { color: '#168bff', position: 36 },
    { color: '#2540a8', position: 64 },
    { color: '#090c2b', position: 84 },
    { color: '#000000', position: 100 },
  ],
  trailLength: 520,
  trailLoop: false,
};

export const INITIAL_VISUAL_PROFILES = [
  CANONICAL_INITIAL_VISUAL_PROFILE,
  {
    id: 'aurora-current',
    strategy: 'loop-fade',
    backgroundColor: '#000000',
    monoColor: '#ffffff',
    ageGradientStops: [
      { color: '#00e5ff', position: 0 },
      { color: '#2f7bff', position: 24 },
      { color: '#8b5cff', position: 52 },
      { color: '#ff3cc7', position: 78 },
      { color: '#00e5ff', position: 100 },
    ],
    ageLength: 180,
    ageLoop: true,
    refractoryGradientStops: [
      { color: '#c9f9ff', position: 0 },
      { color: '#41ffd1', position: 24 },
      { color: '#8b5cff', position: 52 },
      { color: '#ff3cc7', position: 78 },
      { color: '#f2fbff', position: 100 },
    ],
    trailGradientStops: [
      { color: '#ffffff', position: 0 },
      { color: '#58f3ff', position: 14 },
      { color: '#3478ff', position: 38 },
      { color: '#6b35b8', position: 66 },
      { color: '#160f35', position: 86 },
      { color: '#000000', position: 100 },
    ],
    trailLength: 620,
    trailLoop: false,
  },
  {
    id: 'solar-current',
    strategy: 'loop-fade',
    backgroundColor: '#000000',
    monoColor: '#ffffff',
    ageGradientStops: [
      { color: '#ff4d00', position: 0 },
      { color: '#ffd23f', position: 26 },
      { color: '#ff2f6d', position: 54 },
      { color: '#9b4dff', position: 80 },
      { color: '#ff4d00', position: 100 },
    ],
    ageLength: 204,
    ageLoop: true,
    refractoryGradientStops: [
      { color: '#ffd8c8', position: 0 },
      { color: '#ffe66d', position: 22 },
      { color: '#ff3d75', position: 48 },
      { color: '#894dff', position: 74 },
      { color: '#fff4eb', position: 100 },
    ],
    trailGradientStops: [
      { color: '#ffffff', position: 0 },
      { color: '#ffd23f', position: 16 },
      { color: '#ff5b24', position: 40 },
      { color: '#a52365', position: 68 },
      { color: '#2b0b27', position: 86 },
      { color: '#000000', position: 100 },
    ],
    trailLength: 680,
    trailLoop: false,
  },
  {
    id: 'spectrum-plasma',
    strategy: 'plasma',
    backgroundColor: '#000000',
    monoColor: '#ffffff',
    ageGradientStops: [
      { color: '#ff2bd6', position: 0 },
      { color: '#00e5ff', position: 18 },
      { color: '#b6ff2e', position: 40 },
      { color: '#ff8a00', position: 62 },
      { color: '#7a3cff', position: 82 },
      { color: '#ff2bd6', position: 100 },
    ],
    ageLength: 156,
    ageLoop: true,
    refractoryGradientStops: [
      { color: '#ffd8f8', position: 0 },
      { color: '#00f5ff', position: 20 },
      { color: '#ff2bd6', position: 40 },
      { color: '#ffe24a', position: 60 },
      { color: '#59ff5a', position: 80 },
      { color: '#c9fbff', position: 100 },
    ],
    trailGradientStops: [
      { color: '#00f5ff', position: 0 },
      { color: '#ff2bd6', position: 20 },
      { color: '#ffe24a', position: 40 },
      { color: '#59ff5a', position: 60 },
      { color: '#7a3cff', position: 80 },
      { color: '#00f5ff', position: 100 },
    ],
    trailLength: 248,
    trailLoop: true,
  },
  {
    id: 'ultraviolet-plasma',
    strategy: 'plasma',
    backgroundColor: '#000000',
    monoColor: '#ffffff',
    ageGradientStops: [
      { color: '#7b2cff', position: 0 },
      { color: '#ff38b8', position: 17 },
      { color: '#ffea3b', position: 39 },
      { color: '#20f6a5', position: 61 },
      { color: '#18bfff', position: 83 },
      { color: '#7b2cff', position: 100 },
    ],
    ageLength: 192,
    ageLoop: true,
    refractoryGradientStops: [
      { color: '#e6d8ff', position: 0 },
      { color: '#ff38b8', position: 20 },
      { color: '#ffea3b', position: 40 },
      { color: '#20f6a5', position: 60 },
      { color: '#18bfff', position: 80 },
      { color: '#efe8ff', position: 100 },
    ],
    trailGradientStops: [
      { color: '#18bfff', position: 0 },
      { color: '#ff38b8', position: 19 },
      { color: '#ffea3b', position: 41 },
      { color: '#20f6a5', position: 63 },
      { color: '#7b2cff', position: 82 },
      { color: '#18bfff', position: 100 },
    ],
    trailLength: 286,
    trailLoop: true,
  },
  {
    id: 'ember-polarity',
    strategy: 'polarity',
    backgroundColor: '#000000',
    monoColor: '#ffffff',
    ageGradientStops: [
      { color: '#b71236', position: 0 },
      { color: '#f52250', position: 30 },
      { color: '#ff7a66', position: 68 },
      { color: '#ffffff', position: 100 },
    ],
    ageLength: 246,
    ageLoop: false,
    refractoryGradientStops: [
      { color: '#fff2f6', position: 0 },
      { color: '#ff315d', position: 22 },
      { color: '#4a1fff', position: 48 },
      { color: '#ff315d', position: 72 },
      { color: '#8befff', position: 100 },
    ],
    trailGradientStops: [
      { color: '#e8fbff', position: 0 },
      { color: '#55dcff', position: 24 },
      { color: '#2768ff', position: 56 },
      { color: '#111f67', position: 82 },
      { color: '#050817', position: 100 },
    ],
    trailLength: 420,
    trailLoop: false,
  },
  {
    id: 'orchid-polarity',
    strategy: 'polarity',
    backgroundColor: '#000000',
    monoColor: '#ffffff',
    ageGradientStops: [
      { color: '#7c2cff', position: 0 },
      { color: '#c43cff', position: 34 },
      { color: '#ff7add', position: 70 },
      { color: '#ffffff', position: 100 },
    ],
    ageLength: 272,
    ageLoop: false,
    refractoryGradientStops: [
      { color: '#f6eaff', position: 0 },
      { color: '#c43cff', position: 22 },
      { color: '#bfff27', position: 48 },
      { color: '#843cff', position: 74 },
      { color: '#e9ffb5', position: 100 },
    ],
    trailGradientStops: [
      { color: '#f4ffd7', position: 0 },
      { color: '#c8ff38', position: 24 },
      { color: '#54d92b', position: 56 },
      { color: '#17602d', position: 82 },
      { color: '#04140a', position: 100 },
    ],
    trailLength: 460,
    trailLoop: false,
  },
  {
    id: 'prism-divergence',
    strategy: 'divergence',
    backgroundColor: '#000000',
    monoColor: '#ffffff',
    ageGradientStops: [
      { color: '#f5f2ff', position: 0 },
      { color: '#d080ff', position: 30 },
      { color: '#ff4fa0', position: 66 },
      { color: '#ff315d', position: 100 },
    ],
    ageLength: 238,
    ageLoop: false,
    refractoryGradientStops: [
      { color: '#ffb4c8', position: 0 },
      { color: '#ff6f61', position: 22 },
      { color: '#a34dff', position: 48 },
      { color: '#36d9ff', position: 74 },
      { color: '#efffff', position: 100 },
    ],
    trailGradientStops: [
      { color: '#f5f2ff', position: 0 },
      { color: '#72d7ff', position: 30 },
      { color: '#25e0a1', position: 66 },
      { color: '#35ef69', position: 100 },
    ],
    trailLength: 390,
    trailLoop: false,
  },
] as const satisfies readonly VisualProfile[];
