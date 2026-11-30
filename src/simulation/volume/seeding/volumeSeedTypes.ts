import type {
  SeedAgeStampMode,
  SeedAgeStampRamp,
} from '../../../constants/seedOptions';
import type {
  SeedParameter,
  SeedParameterValues,
  VolumeSeedRegion,
} from '../../seeding/seedTypes';
import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';

export type VolumeSeedPatternId =
  | 'noise'
  | 'plane-bands'
  | 'lattice'
  | 'shape';

export type VolumeSeedCellContext = {
  boundsDepth: number;
  boundsHeight: number;
  boundsWidth: number;
  centeredX: number;
  centeredY: number;
  centeredZ: number;
  gridDepth: number;
  gridHeight: number;
  gridWidth: number;
  localX: number;
  localY: number;
  localZ: number;
  normalizedX: number;
  normalizedY: number;
  normalizedZ: number;
  parameters: SeedParameterValues;
  seedValue: string;
  x: number;
  y: number;
  z: number;
};

export type VolumeSeedPatternDefinition = {
  description: string;
  getParameters: (
    dimensions: VolumeGridDimensions,
  ) => SeedParameter[];
  id: VolumeSeedPatternId;
  name: string;
  stochastic: boolean;
  variantParameterId?: string;
};

export type VolumeSeedPatternModule = {
  definition: VolumeSeedPatternDefinition;
  evaluateCell: (context: VolumeSeedCellContext) => boolean;
  evaluateLineageSlot: (
    context: VolumeSeedCellContext,
    lineageCount: number,
  ) => number;
  getVisibleParameters?: (
    parameters: SeedParameterValues,
    controls: SeedParameter[],
  ) => SeedParameter[];
};

export type VolumeSeedPreset = {
  id: string;
  name: string;
  parameters: (
    dimensions: VolumeGridDimensions,
  ) => SeedParameterValues;
  patternId: VolumeSeedPatternId;
  seedValue?: string;
};

export type VolumeSeedSettings = {
  ageStampMode: SeedAgeStampMode;
  ageStampRamp: SeedAgeStampRamp;
  inverted: boolean;
  parameters: SeedParameterValues;
  patternId: VolumeSeedPatternId;
  region: VolumeSeedRegion;
  seedValue: string;
};
