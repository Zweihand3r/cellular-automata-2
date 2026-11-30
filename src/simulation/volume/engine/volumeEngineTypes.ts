import type {
  VolumeGridDimensions,
  VolumeNeighborhoodId,
  VolumeSeedInspectionAxis,
  VolumeSeedInspectionMode,
  VolumeWorldShape,
} from '../../../state/volume/volumeTypes';
import type { CellSizingSettings } from '../../../constants/cellSizing';
import type { SceneShadowQuality } from '../../../constants/scene';
import type { TrailOnset, VisualLayers } from '../../../constants/visualLayers';
import type {
  SeedAgeStampMode,
  SeedAgeStampRamp,
} from '../../../constants/seedOptions';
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
  cellSizing: CellSizingSettings;
  cellSizingEnabled: boolean;
  flyCameraAcceleration: number;
  flyCameraBraking: number;
  flyCameraSpeed: number;
  backgroundColor: string;
  boundsVisible: boolean;
  shadowQuality: SceneShadowQuality;
  groundEnabled: boolean;
  groundLift: number;
  clayEnabled: boolean;
  birth: number[];
  gridDimensions: VolumeGridDimensions;
  indexedLineageCount: number;
  lineageColorEnabled: boolean;
  lineageColors: string[];
  lineageMixAmount: number;
  monoColor: string;
  monoColorEnabled: boolean;
  neighborhoodId: VolumeNeighborhoodId;
  refractoryGradient: CompiledGradient;
  seedLineageIds: number[];
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
  seedRegion: VolumeSeedRegion;
  seedValue: string;
  selectedLineageId: number;
  seedAgeStampMode: SeedAgeStampMode;
  seedAgeStampRamp: SeedAgeStampRamp;
  seedDesignerPreviewActive: boolean;
  seedInverted: boolean;
  seedInspectionAxis: VolumeSeedInspectionAxis;
  seedInspectionMode: VolumeSeedInspectionMode;
  seedInspectionPosition: number;
  stateCount: number;
  survival: number[];
  trailGradient: CompiledAgeGradient;
  trailLoop: boolean;
  trailOnset: TrailOnset;
  visualLayers: VisualLayers;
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
