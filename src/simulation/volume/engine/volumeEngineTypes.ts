import type {
  VolumeColorMode,
  VolumeCameraMode,
  VolumeGridDimensions,
  VolumeNeighborhoodId,
  VolumeSeedInspectionAxis,
  VolumeSeedInspectionMode,
  VolumeVoxelAgeSizingMode,
  VolumeWorldShape,
} from '../../../state/volume/volumeTypes';
import type { SeedAgeStampMode } from '../../../constants/seedOptions';
import type {
  CompiledAgeGradient,
  CompiledGradient,
} from '../../../constants/visualPresets';
import type { LineageMutation } from '../../lineageEncoding';
import type {
  SeedParameterValues,
  VolumeSeedRegion,
} from '../../seeding/seedTypes';
import type { VolumeSeedPatternId } from '../seeding/volumeSeedTypes';

export type VolumeEngineSettings = {
  ageGradient: CompiledAgeGradient;
  ageLoop: boolean;
  autoRotate: boolean;
  cameraMode: VolumeCameraMode;
  flyCameraAcceleration: number;
  flyCameraBraking: number;
  flyCameraSpeed: number;
  backgroundColor: string;
  boundsVisible: boolean;
  birth: number[];
  colorMode: VolumeColorMode;
  gridDimensions: VolumeGridDimensions;
  indexedLineageCount: number;
  lineageColorEnabled: boolean;
  lineageColors: string[];
  lineageMixAmount: number;
  liveColor: string;
  neighborhoodId: VolumeNeighborhoodId;
  refractoryAliveColor: string;
  refractoryGradient: CompiledGradient;
  seedLineageIds: number[];
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
  seedRegion: VolumeSeedRegion;
  seedValue: string;
  selectedLineageId: number;
  seedAgeStampMode: SeedAgeStampMode;
  seedDesignerPreviewActive: boolean;
  seedInverted: boolean;
  seedInspectionAxis: VolumeSeedInspectionAxis;
  seedInspectionMode: VolumeSeedInspectionMode;
  seedInspectionPosition: number;
  stateCount: number;
  survival: number[];
  voxelAgeSizingMode: VolumeVoxelAgeSizingMode;
  voxelFill: number;
  voxelMinFill: number;
  worldShape: VolumeWorldShape;
  wrapVolume: boolean;
};

export type VolumePlaybackSettings = {
  isPlaying: boolean;
  speed: number;
};

export type VolumeEngineCommandTokens = {
  burst: number;
  burstSteps: number;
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
