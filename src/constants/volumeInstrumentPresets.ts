import {
  createLineageLabel,
  type Lineage,
} from './lineages';
import type { SeedAgeStampMode } from './seedOptions';
import type {
  AgeGradientStop,
} from './visualPresets';
import type {
  SeedParameterValues,
} from '../simulation/seeding/seedTypes';
import type {
  VolumeSeedPatternId,
} from '../simulation/volume/seeding/volumeSeedTypes';
import type {
  VolumeColorMode,
  VolumeNeighborhoodId,
} from '../state/volume/volumeTypes';

export type VolumeInstrumentPreset = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  backgroundColor: string;
  birth: readonly number[];
  colorMode: VolumeColorMode;
  cubicResolution: number;
  description: string;
  id: string;
  lineageColorEnabled: boolean;
  lineageMixAmount: number;
  lineages: Lineage[];
  liveColor: string;
  name: string;
  neighborhoodId: VolumeNeighborhoodId;
  seedAgeStampMode: SeedAgeStampMode;
  seedInverted: boolean;
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
  seedValue: string;
  survival: readonly number[];
  wrapVolume: boolean;
};

export const VOLUME_INSTRUMENT_PRESETS:
readonly VolumeInstrumentPreset[] = [
  {
    ageGradientStops: [
      { color: '#020608', position: 0 },
      { color: '#0d4857', position: 34 },
      { color: '#50d9dc', position: 72 },
      { color: '#f4ffff', position: 100 },
    ],
    ageLength: 168,
    ageLoop: false,
    backgroundColor: '#020608',
    birth: [5],
    colorMode: 'age',
    cubicResolution: 48,
    description: 'A cool branching Moore volume grown from sparse noise.',
    id: 'branching-fog',
    lineageColorEnabled: true,
    lineageMixAmount: 0.72,
    lineages: createPresetLineages([
      '#22c7dc',
      '#4d7cff',
      '#955cf6',
    ]),
    liveColor: '#d9ffff',
    name: 'Branching Fog',
    neighborhoodId: 'moore-26',
    seedAgeStampMode: 'random',
    seedInverted: false,
    seedParameters: { density: 12 },
    seedPatternId: 'noise',
    seedValue: 'branch3d',
    survival: [4, 5, 6],
    wrapVolume: false,
  },
  {
    ageGradientStops: [
      { color: '#07020d', position: 0 },
      { color: '#6f2dff', position: 22 },
      { color: '#ff2bd6', position: 56 },
      { color: '#ffe66d', position: 82 },
      { color: '#07020d', position: 100 },
    ],
    ageLength: 112,
    ageLoop: true,
    backgroundColor: '#07020d',
    birth: [6],
    colorMode: 'age',
    cubicResolution: 64,
    description: 'Diagonal seed planes drive a looping neon Moore pulse.',
    id: 'plane-pulse',
    lineageColorEnabled: true,
    lineageMixAmount: 0.64,
    lineages: createPresetLineages([
      '#ed4fb5',
      '#955cf6',
      '#f6d743',
      '#22c7dc',
    ]),
    liveColor: '#fff2ff',
    name: 'Plane Pulse',
    neighborhoodId: 'moore-26',
    seedAgeStampMode: 'diagonal',
    seedInverted: false,
    seedParameters: {
      spacing: 7,
      thickness: 1,
    },
    seedPatternId: 'plane-bands',
    seedValue: 'planepulse',
    survival: [5, 6, 7],
    wrapVolume: true,
  },
  {
    ageGradientStops: [
      { color: '#06100b', position: 0 },
      { color: '#174f36', position: 28 },
      { color: '#38d27a', position: 68 },
      { color: '#e9fff1', position: 100 },
    ],
    ageLength: 220,
    ageLoop: false,
    backgroundColor: '#06100b',
    birth: [1],
    colorMode: 'age',
    cubicResolution: 48,
    description: 'A face-neighbor crystal front seeded from a hollow shell.',
    id: 'crystal-cage',
    lineageColorEnabled: true,
    lineageMixAmount: 0.8,
    lineages: createPresetLineages([
      '#38d27a',
      '#22c7dc',
      '#f6d743',
    ]),
    liveColor: '#e9fff1',
    name: 'Crystal Cage',
    neighborhoodId: 'von-neumann-6',
    seedAgeStampMode: 'radial',
    seedInverted: false,
    seedParameters: {
      size: 68,
      thickness: 1,
    },
    seedPatternId: 'box-shell',
    seedValue: 'crystal3',
    survival: [1, 2],
    wrapVolume: false,
  },
  {
    ageGradientStops: [
      { color: '#080b12', position: 0 },
      { color: '#294a70', position: 40 },
      { color: '#8fc7ff', position: 78 },
      { color: '#ffffff', position: 100 },
    ],
    ageLength: 144,
    ageLoop: false,
    backgroundColor: '#080b12',
    birth: [2],
    colorMode: 'age',
    cubicResolution: 32,
    description: 'A compact face-neighbor lattice with crisp blue lighting.',
    id: 'signal-lattice',
    lineageColorEnabled: false,
    lineageMixAmount: 0.7,
    lineages: createPresetLineages(['#ffffff']),
    liveColor: '#dcecff',
    name: 'Signal Lattice',
    neighborhoodId: 'von-neumann-6',
    seedAgeStampMode: 'vertical',
    seedInverted: false,
    seedParameters: {
      spacing: 6,
      thickness: 1,
    },
    seedPatternId: 'lattice',
    seedValue: 'signal3d',
    survival: [2, 3],
    wrapVolume: true,
  },
];

function createPresetLineages(colors: readonly string[]) {
  return colors.map((color, id) => ({
    color,
    id,
    label: createLineageLabel(id),
  }));
}
