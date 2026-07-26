import type {
  VolumeColorMode,
  VolumeGridDimensions,
  VolumeNeighborhoodId,
} from '../../../state/volume/volumeTypes';
import type { LineageMutation } from '../../lineageEncoding';
import type { SeedParameterValues } from '../../seeding/seedTypes';
import type { VolumeSeedPatternId } from '../seeding/volumeSeedTypes';

export type VolumeEngineSettings = {
  autoRotate: boolean;
  backgroundColor: string;
  birth: number[];
  colorMode: VolumeColorMode;
  gridDimensions: VolumeGridDimensions;
  indexedLineageCount: number;
  lineageColorEnabled: boolean;
  lineageColors: string[];
  lineageMixAmount: number;
  liveColor: string;
  neighborhoodId: VolumeNeighborhoodId;
  seedLineageIds: number[];
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
  seedValue: string;
  selectedLineageId: number;
  survival: number[];
  wrapVolume: boolean;
};

export type VolumePlaybackSettings = {
  isPlaying: boolean;
  speed: number;
};

export type VolumeEngineCommandTokens = {
  cameraReset: number;
  clear: number;
  lineageMutation: LineageMutation | null;
  lineageMutationToken: number;
  seedApply: number;
  step: number;
};

export type VolumeAutomataEngineOptions = VolumeEngineSettings & {
  canvas: HTMLCanvasElement;
};
