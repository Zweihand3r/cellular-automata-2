import type {
  SeedParameter,
  SeedParameterValues,
} from '../../seeding/seedTypes';
import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';

export type VolumeSeedPatternId =
  | 'noise'
  | 'sphere'
  | 'plane-bands'
  | 'lattice'
  | 'box-shell';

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
};

export type VolumeSeedPatternModule = {
  definition: VolumeSeedPatternDefinition;
  evaluateCell: (context: VolumeSeedCellContext) => boolean;
  evaluateLineageSlot: (
    context: VolumeSeedCellContext,
    lineageCount: number,
  ) => number;
};
