import type {
  VolumeColorMode,
  VolumeGridDimensions,
  VolumeNeighborhoodId,
  VolumeSeedMode,
} from '../../../state/volume/volumeTypes';
import type { LineageMutation } from '../../lineageEncoding';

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
  seedDensity: number;
  seedMode: VolumeSeedMode;
  seedRadius: number;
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
