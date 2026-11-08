import type { Lineage } from '../../constants/lineages';
import type { CameraNavigationMode } from '../../constants/camera';
import type { SceneShadowQuality } from '../../constants/scene';
import type {
  SeedAgeStampMode,
  SeedLineageStampMode,
} from '../../constants/seedOptions';
import type { VolumeRulePreset } from '../../constants/volumeRulePresets';
import type {
  AgeGradientStop,
  GradientDistributionPresetId,
} from '../../constants/visualPresets';
import type {
  TrailOnset,
  VisualLayerId,
  VisualLayers,
} from '../../constants/visualLayers';
import type { VisualCompositionId } from '../../constants/visualCompositions';
import type {
  CellSizingLayerId,
  CellSizingMode,
  CellSizingProfile,
  CellSizingSettings,
} from '../../constants/cellSizing';
import type { GradientStopsUpdater } from '../../utilities/gradientUtils';
import type { LineageMutation } from '../../simulation/lineageEncoding';
import type {
  SeedParameterValue,
  SeedParameterValues,
  VolumeSeedRegion,
} from '../../simulation/seeding/seedTypes';
import type {
  VolumeSeedPatternId,
  VolumeSeedPreset,
} from '../../simulation/volume/seeding/volumeSeedTypes';

export type VolumeGridDimensions = {
  width: number;
  height: number;
  depth: number;
};

export type VolumeNeighborhoodId = 'von-neumann-6' | 'moore-26';
export type VolumeCameraMode = CameraNavigationMode;
export type VolumeWorldShape = 'cube' | 'sphere';
export type VolumeSeedInspectionMode =
  | 'whole'
  | 'cutaway'
  | 'slice';
export type VolumeSeedInspectionAxis = 'x' | 'y' | 'z';

export type VolumeInstrumentState = {
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  autoRotate: boolean;
  backgroundColor: string;
  boundsVisible: boolean;
  shadowQuality: SceneShadowQuality;
  groundEnabled: boolean;
  groundLift: number;
  clayEnabled: boolean;
  birth: number[];
  burstSteps: number;
  burstToken: number;
  cameraResetToken: number;
  cameraMode: VolumeCameraMode;
  cellSizing: CellSizingSettings;
  cellSizingEnabled: boolean;
  clearToken: number;
  gridDimensions: VolumeGridDimensions;
  flyCameraAcceleration: number;
  flyCameraBraking: number;
  flyCameraSpeed: number;
  isPlaying: boolean;
  lineageColorEnabled: boolean;
  lineageMixAmount: number;
  lineageMutation: LineageMutation | null;
  lineageMutationToken: number;
  lineages: Lineage[];
  monoColor: string;
  monoColorEnabled: boolean;
  neighborhoodId: VolumeNeighborhoodId;
  refractoryGradientStops: AgeGradientStop[];
  selectedLineageId: number;
  seedApplyToken: number;
  seedAgeStampMode: SeedAgeStampMode;
  seedDesignerPreviewActive: boolean;
  seedDesignerPreviewWasPlaying: boolean | null;
  seedInverted: boolean;
  seedInspectionAxis: VolumeSeedInspectionAxis;
  seedInspectionMode: VolumeSeedInspectionMode;
  seedInspectionPosition: number;
  seedLineageStampMode: SeedLineageStampMode;
  seedParameters: SeedParameterValues;
  seedPatternId: VolumeSeedPatternId;
  seedRegion: VolumeSeedRegion;
  seedPreviewWasPlaying: boolean | null;
  seedValue: string;
  speed: number;
  stateCount: number;
  stepToken: number;
  survival: number[];
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  trailOnset: TrailOnset;
  visualLayers: VisualLayers;
  worldShape: VolumeWorldShape;
  wrapVolume: boolean;
};

export type VolumeInstrumentActions = {
  addAgeGradientStop: () => void;
  addRefractoryGradientStop: () => void;
  addTrailGradientStop: () => void;
  applyVisualComposition: (compositionId: VisualCompositionId) => void;
  applySeed: () => void;
  applyAgeGradientDistributionPreset: (
    distributionPresetId: GradientDistributionPresetId,
  ) => void;
  applyRefractoryGradientDistributionPreset: (
    distributionPresetId: GradientDistributionPresetId,
  ) => void;
  applyTrailGradientDistributionPreset: (
    distributionPresetId: GradientDistributionPresetId,
  ) => void;
  burst: () => void;
  beginSeedDesignerPreview: () => void;
  beginSeedParameterPreview: () => void;
  clearVolume: () => void;
  createLineage: () => void;
  deleteLineage: (lineageId: number) => void;
  endSeedDesignerPreview: () => void;
  endSeedParameterPreview: () => void;
  reseedVolume: () => void;
  randomizeSeedValue: () => void;
  resetCamera: () => void;
  removeAgeGradientStop: (index: number) => void;
  removeRefractoryGradientStop: (index: number) => void;
  removeTrailGradientStop: (index: number) => void;
  selectRulePreset: (preset: VolumeRulePreset) => void;
  selectSeedPreset: (preset: VolumeSeedPreset) => void;
  selectSeedPresetPreview: (preset: VolumeSeedPreset) => void;
  selectLineage: (lineageId: number) => void;
  setAgeLength: (ageLength: number) => void;
  setAgeLoop: (ageLoop: boolean) => void;
  setAutoRotate: (autoRotate: boolean) => void;
  setBackgroundColor: (backgroundColor: string) => void;
  setBoundsVisible: (boundsVisible: boolean) => void;
  setShadowQuality: (shadowQuality: SceneShadowQuality) => void;
  setGroundEnabled: (groundEnabled: boolean) => void;
  setGroundLift: (groundLift: number) => void;
  setClayEnabled: (clayEnabled: boolean) => void;
  setBurstSteps: (burstSteps: number) => void;
  setCubicResolution: (resolution: number) => void;
  setCameraMode: (cameraMode: VolumeCameraMode) => void;
  setCellSizingEnabled: (cellSizingEnabled: boolean) => void;
  setCellSizingMode: (
    layer: CellSizingLayerId,
    mode: CellSizingMode,
  ) => void;
  setCellSizingProfile: (
    layer: CellSizingLayerId,
    profile: CellSizingProfile,
  ) => void;
  setFlyCameraAcceleration: (flyCameraAcceleration: number) => void;
  setFlyCameraBraking: (flyCameraBraking: number) => void;
  setFlyCameraSpeed: (flyCameraSpeed: number) => void;
  setLineageColorEnabled: (lineageColorEnabled: boolean) => void;
  setLineageIdentityColor: (lineageId: number, color: string) => void;
  setLineageMixAmount: (lineageMixAmount: number) => void;
  setMonoColor: (monoColor: string) => void;
  setMonoColorEnabled: (monoColorEnabled: boolean) => void;
  setNeighborhoodId: (neighborhoodId: VolumeNeighborhoodId) => void;
  setSeedAgeStampMode: (seedAgeStampMode: SeedAgeStampMode) => void;
  setSeedInverted: (seedInverted: boolean) => void;
  setSeedInspectionAxis: (
    seedInspectionAxis: VolumeSeedInspectionAxis,
  ) => void;
  setSeedInspectionMode: (
    seedInspectionMode: VolumeSeedInspectionMode,
  ) => void;
  setSeedInspectionPosition: (
    seedInspectionPosition: number,
  ) => void;
  setSeedLineageStampMode: (
    seedLineageStampMode: SeedLineageStampMode,
  ) => void;
  setSeedParameter: (
    parameterId: string,
    value: SeedParameterValue,
  ) => void;
  setSeedParameterPreview: (
    parameterId: string,
    value: SeedParameterValue,
  ) => void;
  setSeedRegion: (seedRegion: VolumeSeedRegion) => void;
  setSeedRegionPreview: (seedRegion: VolumeSeedRegion) => void;
  selectSeedPattern: (seedPatternId: VolumeSeedPatternId) => void;
  setBirthCounts: (counts: number[]) => void;
  setSeedValue: (seedValue: string) => void;
  setSpeed: (speed: number) => void;
  setStateCount: (stateCount: number) => void;
  setSurvivalCounts: (counts: number[]) => void;
  setTrailLength: (trailLength: number) => void;
  setTrailLoop: (trailLoop: boolean) => void;
  setTrailOnset: (trailOnset: TrailOnset) => void;
  setVisualLayerEnabled: (layer: VisualLayerId, enabled: boolean) => void;
  setVisualLayers: (visualLayers: VisualLayers) => void;
  setWorldShape: (worldShape: VolumeWorldShape) => void;
  setWrapVolume: (wrapVolume: boolean) => void;
  stepOnce: () => void;
  toggleCameraMode: () => void;
  togglePlaying: () => void;
  updateAgeGradientStop: (
    index: number,
    stop: Partial<AgeGradientStop>,
  ) => void;
  updateAgeGradientStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
  updateRefractoryGradientStop: (
    index: number,
    stop: Partial<AgeGradientStop>,
  ) => void;
  updateRefractoryGradientStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
  updateTrailGradientStop: (
    index: number,
    stop: Partial<AgeGradientStop>,
  ) => void;
  updateTrailGradientStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
  toggleVisualLayer: (layer: VisualLayerId) => void;
};

export type VolumeInstrumentStore =
  & VolumeInstrumentState
  & VolumeInstrumentActions;
