import type {
  SeedAgeStampMode,
} from '../../../constants/seedOptions';
import type {
  SeedParameter,
  SeedParameterValues,
} from '../../seeding/seedTypes';
import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';

export type VolumeSeedPatternId =
  | 'noise'
  | 'plane-bands'
  | 'lattice'
  | 'shape';

export type VolumeSeedCellContext = {
  centeredX: number;
  centeredY: number;
  centeredZ: number;
  depth: number;
  height: number;
  normalizedX: number;
  normalizedY: number;
  normalizedZ: number;
  parameters: SeedParameterValues;
  seedValue: string;
  width: number;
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
  inverted: boolean;
  parameters: SeedParameterValues;
  patternId: VolumeSeedPatternId;
  seedValue: string;
};
