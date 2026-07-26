import type {
  VolumeColorMode,
  VolumeGridDimensions,
  VolumeNeighborhoodId,
  VolumeSeedMode,
} from '../../../state/volume/volumeTypes';

export type VolumeEngineSettings = {
  autoRotate: boolean;
  backgroundColor: string;
  birth: number[];
  colorMode: VolumeColorMode;
  gridDimensions: VolumeGridDimensions;
  liveColor: string;
  neighborhoodId: VolumeNeighborhoodId;
  seedDensity: number;
  seedMode: VolumeSeedMode;
  seedRadius: number;
  seedValue: string;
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
  seedApply: number;
  step: number;
};

export type VolumeAutomataEngineOptions = VolumeEngineSettings & {
  canvas: HTMLCanvasElement;
};
