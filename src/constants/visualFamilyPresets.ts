import {
  INITIAL_VISUAL_PROFILES,
  type VisualProfileId,
} from './initialVisualProfiles';
import { LEGACY_ADAPTED_VISUAL_PRESETS } from './legacyVisualFamilyPresets';
import type { VisualPreset } from './visualFamilyPresetTypes';

export type { VisualPreset } from './visualFamilyPresetTypes';

type VisualPresetMetadata = Pick<
  VisualPreset,
  'name' | 'compositionId' | 'trailOnset'
>;

const VISUAL_PRESET_METADATA = {
  'thermal-release': {
    name: 'Thermal Release',
    compositionId: 'all-layers',
    trailOnset: 'after-refractory',
  },
  'aurora-current': {
    name: 'Aurora Current',
    compositionId: 'age',
    trailOnset: 'at-death',
  },
  'solar-current': {
    name: 'Solar Current',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
  },
  'spectrum-plasma': {
    name: 'Spectrum Plasma',
    compositionId: 'age',
    trailOnset: 'at-death',
  },
  'ultraviolet-plasma': {
    name: 'Ultraviolet Wake',
    compositionId: 'trails',
    trailOnset: 'at-death',
  },
  'ember-polarity': {
    name: 'Ember Polarity',
    compositionId: 'all-layers',
    trailOnset: 'after-refractory',
  },
  'orchid-polarity': {
    name: 'Orchid Polarity',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
  },
  'prism-divergence': {
    name: 'Prism Divergence',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
  },
} as const satisfies Record<VisualProfileId, VisualPresetMetadata>;

const INITIAL_VISUAL_PRESETS: readonly VisualPreset[] =
  INITIAL_VISUAL_PROFILES.map((profile) => ({
    ...profile,
    ...VISUAL_PRESET_METADATA[profile.id],
  }));

const ADDITIONAL_VISUAL_PRESETS = [
  {
    id: 'chromatic-orbit',
    name: 'Chromatic Orbit',
    strategy: 'cycle',
    backgroundColor: '#02030a',
    monoColor: '#f7fbff',
    compositionId: 'age',
    trailOnset: 'at-death',
    ageGradientStops: [
      { color: '#02030a', position: 0 },
      { color: '#00e5ff', position: 10 },
      { color: '#02030a', position: 23 },
      { color: '#ff36c8', position: 41 },
      { color: '#7b46ff', position: 56 },
      { color: '#02030a', position: 68 },
      { color: '#ffe24a', position: 84 },
      { color: '#02030a', position: 100 },
    ],
    ageLength: 112,
    ageLoop: true,
    refractoryGradientStops: [
      { color: '#d9fbff', position: 0 },
      { color: '#00d8ff', position: 28 },
      { color: '#a74cff', position: 58 },
      { color: '#ffe24a', position: 100 },
    ],
    trailGradientStops: [
      { color: '#02030a', position: 0 },
      { color: '#3d72ff', position: 16 },
      { color: '#02030a', position: 31 },
      { color: '#ff5b35', position: 54 },
      { color: '#02030a', position: 70 },
      { color: '#28ef9f', position: 87 },
      { color: '#02030a', position: 100 },
    ],
    trailLength: 156,
    trailLoop: true,
  },
  {
    id: 'dawn-rise-fall',
    name: 'Dawn Rise/Fall',
    strategy: 'rise-fall',
    backgroundColor: '#030712',
    monoColor: '#ffffff',
    compositionId: 'all-layers',
    trailOnset: 'after-refractory',
    ageGradientStops: [
      { color: '#071229', position: 0 },
      { color: '#1753a8', position: 36 },
      { color: '#25d6e8', position: 74 },
      { color: '#f5ffff', position: 100 },
    ],
    ageLength: 244,
    ageLoop: false,
    refractoryGradientStops: [
      { color: '#f5ffff', position: 0 },
      { color: '#ffd27d', position: 28 },
      { color: '#ff6d68', position: 58 },
      { color: '#7a55c7', position: 82 },
      { color: '#25346e', position: 100 },
    ],
    trailGradientStops: [
      { color: '#f5ffff', position: 0 },
      { color: '#ffb347', position: 18 },
      { color: '#e04a86', position: 44 },
      { color: '#394996', position: 72 },
      { color: '#101935', position: 88 },
      { color: '#030712', position: 100 },
    ],
    trailLength: 348,
    trailLoop: false,
  },
  {
    id: 'starburst-echo',
    name: 'Starburst Echo',
    strategy: 'flare-echo',
    backgroundColor: '#06010c',
    monoColor: '#fff9e8',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    ageGradientStops: [
      { color: '#ffe56b', position: 0 },
      { color: '#fffdf2', position: 5 },
      { color: '#ff3d9f', position: 18 },
      { color: '#6e35d8', position: 38 },
      { color: '#16072f', position: 64 },
      { color: '#06010c', position: 100 },
    ],
    ageLength: 88,
    ageLoop: false,
    refractoryGradientStops: [
      { color: '#fffdf2', position: 0 },
      { color: '#ffb13b', position: 24 },
      { color: '#ff3d9f', position: 52 },
      { color: '#4fdcff', position: 78 },
      { color: '#d9fbff', position: 100 },
    ],
    trailGradientStops: [
      { color: '#06010c', position: 0 },
      { color: '#39ddff', position: 9 },
      { color: '#06010c', position: 20 },
      { color: '#8a4dff', position: 42 },
      { color: '#06010c', position: 58 },
      { color: '#ffe56b', position: 79 },
      { color: '#06010c', position: 91 },
      { color: '#06010c', position: 100 },
    ],
    trailLength: 184,
    trailLoop: true,
  },
  {
    id: 'amber-burn',
    name: 'Amber Burn',
    strategy: 'burn-in',
    backgroundColor: '#080400',
    monoColor: '#fff1b0',
    compositionId: 'trails',
    trailOnset: 'at-death',
    ageGradientStops: [
      { color: '#080400', position: 0 },
      { color: '#4c2005', position: 42 },
      { color: '#dc7f12', position: 72 },
      { color: '#080400', position: 100 },
    ],
    ageLength: 280,
    ageLoop: false,
    refractoryGradientStops: [
      { color: '#fff1b0', position: 0 },
      { color: '#ffd84a', position: 34 },
      { color: '#e88116', position: 68 },
      { color: '#783108', position: 100 },
    ],
    trailGradientStops: [
      { color: '#080400', position: 0 },
      { color: '#281203', position: 24 },
      { color: '#7f3908', position: 52 },
      { color: '#e98b18', position: 78 },
      { color: '#ffd84a', position: 100 },
    ],
    trailLength: 540,
    trailLoop: false,
  },
  {
    id: 'digital-rain',
    name: 'Digital Rain',
    strategy: 'loop-fade',
    backgroundColor: '#000300',
    monoColor: '#bcefc0',
    compositionId: 'age-trails',
    trailOnset: 'at-death',
    ageGradientStops: [
      { color: '#07521f', position: 0 },
      { color: '#00ff41', position: 18 },
      { color: '#7dea83', position: 40 },
      { color: '#18b947', position: 62 },
      { color: '#008f32', position: 82 },
      { color: '#07521f', position: 100 },
    ],
    ageLength: 168,
    ageLoop: true,
    refractoryGradientStops: [
      { color: '#bcefc0', position: 0 },
      { color: '#5fdc70', position: 24 },
      { color: '#00ff41', position: 50 },
      { color: '#00952f', position: 76 },
      { color: '#7dea83', position: 100 },
    ],
    trailGradientStops: [
      { color: '#7dea83', position: 0 },
      { color: '#00ff41', position: 14 },
      { color: '#00952f', position: 38 },
      { color: '#06491c', position: 64 },
      { color: '#001b08', position: 84 },
      { color: '#000300', position: 100 },
    ],
    trailLength: 520,
    trailLoop: false,
  },
] as const satisfies readonly VisualPreset[];

export const VISUAL_PRESETS: readonly VisualPreset[] = [
  ...INITIAL_VISUAL_PRESETS,
  ...ADDITIONAL_VISUAL_PRESETS,
  ...LEGACY_ADAPTED_VISUAL_PRESETS,
];
