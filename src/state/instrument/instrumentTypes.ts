import type { StateCreator } from 'zustand';
import type { CanvasTool } from '../../constants/canvasTools';
import type { DisplayMode } from '../../constants/displayModes';
import type {
  CameraNavigationSettings,
  CameraProjection,
  SceneCameraCommand,
  SceneCameraView,
} from '../../constants/camera';
import type {
  CellHeightProfile,
  SurfaceHeightSettings,
  SurfaceType,
  SurfaceColorMode,
} from '../../constants/surface';
import type {
  SceneForm,
  SceneGroundMode,
  SceneShadowQuality,
} from '../../constants/scene';
import type { CellShape } from '../../constants/cellShapes';
import type {
  CellSizingLayerId,
  CellSizingMode,
  CellSizingProfile,
  CellSizingSettings,
} from '../../constants/cellSizing';
import type { Lineage } from '../../constants/lineages';
import type { PatternId } from '../../constants/patterns/patternDefinitions';
import type {
  SeedAgeStampMode,
  SeedAgeStampRamp,
  SeedLineageStampMode,
} from '../../constants/seedOptions';
import type {
  AgeGradientStop,
  GradientDistributionPresetId,
} from '../../constants/visualPresets';
import type { GradientStopsUpdater } from '../../utilities/gradientUtils';
import type {
  RegionBComposition,
  TrailOnset,
  VisualLayerId,
  VisualLayers,
} from '../../constants/visualLayers';
import type { VisualCompositionId } from '../../constants/visualCompositions';
import type { VisualOutputMode } from '../../constants/visualOutputModes';
import type {
  BrushShape,
  BrushStampMode,
} from '../../simulation/brush/brushTypes';
import type {
  FixedPatternSelection,
  FixedPatternSettings,
} from '../../simulation/patterns/fixedPattern';
import type { CanvasTransformType } from '../../simulation/canvasTransforms';
import type {
  LineageEncoding,
  LineageMutation,
} from '../../simulation/lineageEncoding';
import type {
  GridMetrics,
  GridResolutionMode,
  PlanetAtmosphereMode,
} from '../../simulation/engine/engineTypes';
import type {
  Moore8Rule,
} from '../../simulation/rules/moore8Rule';
import type {
  RuleSplitSelector,
  RuleSplitSettings,
  RuleSplitTransition,
} from '../../simulation/rules/ruleSplit';
import type { RulePresetSource } from '../../simulation/rules/ruleCatalog';
import type {
  RuleNeighborCount,
  RuleNeighborhoodMask,
  RuleNeighborhoodOffset,
  StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import type {
  ImageSeedAsset,
  ImageSeedFit,
  ImageSeedInterpretation,
  ImageSeedMaskSource,
  SeedPreviewInspectionMode,
  SeedParameterValue,
  SeedParameterValues,
  SeedRegion,
  SeedModeId,
  SeedPatternId,
  SeedPreset,
} from '../../simulation/seeding/seedTypes';

export type BrushApplicationMode = 'stroke' | 'continuous';

export type TransportState = {
  isPlaying: boolean;
  speed: number;
  stepToken: number;
  burstToken: number;
  burstSteps: number;
};

export type TransportActions = {
  togglePlaying: () => void;
  stepOnce: () => void;
  burst: () => void;
  setBurstSteps: (burstSteps: number) => void;
  setSpeed: (speed: number) => void;
};

export type CanvasState = {
  activeCanvasTool: CanvasTool;
  clearToken: number;
  canvasTransformToken: number;
  canvasTransformType: CanvasTransformType;
};

export type CanvasActions = {
  setActiveCanvasTool: (tool: CanvasTool) => void;
  toggleCanvasTool: (tool: Exclude<CanvasTool, 'none'>) => void;
  clearCanvas: () => void;
  invertCanvas: () => void;
  transformCanvas: (transformType: CanvasTransformType) => void;
};

export type GridState = {
  cellSize: number;
  gridResolutionMode: GridResolutionMode;
  manualGridColumns: number;
  manualGridRows: number;
  wrapGrid: boolean;
  viewportZoom: number;
  gridMetrics: GridMetrics;
};

export type GridActions = {
  setCellSize: (cellSize: number) => void;
  setGridResolutionMode: (gridResolutionMode: GridResolutionMode) => void;
  setGridDimensions: (columns: number, rows: number) => void;
  setManualGridColumns: (manualGridColumns: number) => void;
  setManualGridRows: (manualGridRows: number) => void;
  setWrapGrid: (wrapGrid: boolean) => void;
  setViewportZoom: (viewportZoom: number) => void;
  setGridMetrics: (gridMetrics: GridMetrics) => void;
};

export type DisplayState = {
  cameraNavigation: CameraNavigationSettings;
  displayMode: DisplayMode;
  sceneForm: SceneForm;
  surfaceHeights: SurfaceHeightSettings;
  surfaceType: SurfaceType;
  planetPlain: boolean;
  surfaceSmoothness: number;
  surfaceColorMode: SurfaceColorMode;
  surfaceColorSmoothness: number;
  sceneGroundMode: SceneGroundMode;
  scenePlatformThickness: number;
  scenePlatformPadding: number;
  sceneShadowQuality: SceneShadowQuality;
  sceneNightAmount: number;
  sceneClayEnabled: boolean;
  sceneBlackBackground: boolean;
  sceneCameraProjection: CameraProjection;
  sceneCameraCommand: SceneCameraCommand;
  planetAtmosphereMode: PlanetAtmosphereMode;
  planetSpinRpm: number;
};

export type DisplayActions = {
  setFlyCameraSpeed: (speed: number) => void;
  setFlyCameraAcceleration: (acceleration: number) => void;
  setFlyCameraBraking: (braking: number) => void;
  setDisplayMode: (displayMode: DisplayMode) => void;
  setSceneForm: (form: SceneForm) => void;
  setSceneCameraProjection: (projection: CameraProjection) => void;
  setSceneGroundMode: (mode: SceneGroundMode) => void;
  setSurfaceType: (surface: SurfaceType) => void;
  setPlanetPlain: (plain: boolean) => void;
  setSceneClayEnabled: (enabled: boolean) => void;
  setSceneBlackBackground: (enabled: boolean) => void;
  /** Uses palette colors (turning Clay off) with this Landscape blend mode. */
  setSceneColorMode: (mode: SurfaceColorMode) => void;
  setSurfaceSmoothness: (smoothness: number) => void;
  setSurfaceColorSmoothness: (smoothness: number) => void;
  setScenePlatformThickness: (thickness: number) => void;
  setScenePlatformPadding: (padding: number) => void;
  setSceneShadowQuality: (quality: SceneShadowQuality) => void;
  setSceneNightAmount: (amount: number) => void;
  setSurfaceHeightProfile: (layer: CellSizingLayerId, profile: CellHeightProfile) => void;
  resetSceneCamera: () => void;
  applySceneCameraView: (view: SceneCameraView) => void;
  setPlanetAtmosphereMode: (planetAtmosphereMode: PlanetAtmosphereMode) => void;
  setPlanetSpinRpm: (planetSpinRpm: number) => void;
};

export type RuleState = {
  previousCustomRuleNeighborhoodMask: RuleNeighborhoodMask | null;
  rule: Moore8Rule;
  ruleNeighborhoodMask: RuleNeighborhoodMask;
  rulePresetSource: RulePresetSource<StandardRuleNeighborhoodId> | null;
  ruleSplit: RuleSplitSettings;
  // True while regions run only for a Regions randomizer roll:
  // `ruleSplit.enabled` is then on but the Enable regions switch shows off.
  // Turning the switch on keeps them; the next full roll by another focus
  // turns them off. Never true while `ruleSplit.enabled` is false.
  ruleSplitTemporarilyEnabled: boolean;
};

export type RestorableRuleConfiguration = RuleState;

export type CustomRuleConfiguration = {
  birth: readonly RuleNeighborCount[];
  neighborhoodOffsets: readonly RuleNeighborhoodOffset[];
  stateCount: number;
  survival: readonly RuleNeighborCount[];
};

export type RuleActions = {
  applyPatternDocumentedRule: (
    patternId: PatternId,
  ) => RestorableRuleConfiguration | null;
  applyCustomRuleConfiguration: (
    configuration: CustomRuleConfiguration,
  ) => void;
  restoreRuleConfiguration: (
    configuration: RestorableRuleConfiguration,
  ) => void;
  setBirthCounts: (counts: RuleNeighborCount[]) => void;
  setRuleStateCount: (stateCount: number) => void;
  setSurvivalCounts: (counts: RuleNeighborCount[]) => void;
  selectRulePreset: (
    rule: Moore8Rule,
    source: RulePresetSource<StandardRuleNeighborhoodId>,
  ) => void;
  applyRuleNeighborhoodPreset: (
    ruleNeighborhood: StandardRuleNeighborhoodId,
  ) => void;
  restorePreviousCustomRuleNeighborhoodMask: () => void;
  setRuleNeighborhoodMaskOffsets: (
    offsets: readonly RuleNeighborhoodOffset[],
  ) => void;
  setRuleSplitEnabled: (enabled: boolean) => void;
  setRuleSplitSelector: (selector: RuleSplitSelector) => void;
  setRuleSplitBirthCounts: (counts: RuleNeighborCount[]) => void;
  setRuleSplitStateCount: (stateCount: number) => void;
  setRuleSplitSurvivalCounts: (counts: RuleNeighborCount[]) => void;
  selectRuleSplitPreset: (
    rule: RuleSplitTransition,
    source: RulePresetSource<StandardRuleNeighborhoodId>,
  ) => void;
};

export type SeedState = {
  fixedSeedPattern: FixedPatternSettings;
  seedApplyToken: number;
  seedModeId: SeedModeId;
  seedPatternId: SeedPatternId;
  seedParameters: SeedParameterValues;
  seedRegion: SeedRegion;
  seedValue: string;
  seedAgeStampMode: SeedAgeStampMode;
  seedAgeStampRamp: SeedAgeStampRamp;
  seedLineageStampMode: SeedLineageStampMode;
  seedInverted: boolean;
  imageSeedAsset: ImageSeedAsset | null;
  imageSeedFit: ImageSeedFit;
  imageSeedInterpretation: ImageSeedInterpretation;
  imageSeedMaskSource: ImageSeedMaskSource;
  imageSeedThreshold: number;
  seedPreviewWasPlaying: boolean | null;
  seedPreviewInspectionMode: SeedPreviewInspectionMode;
  seedDesignerPreviewActive: boolean;
  seedDesignerPreviewWasPlaying: boolean | null;
};

export type SeedActions = {
  applyFixedSeedPattern: (
    selection: PatternId | FixedPatternSelection,
  ) => Promise<void>;
  applyCurrentSeed: () => Promise<void>;
  rerollSeed: () => void;
  reseedCanvas: () => void;
  selectSeedMode: (modeId: SeedModeId) => Promise<void>;
  selectSeedPattern: (patternId: SeedPatternId) => void;
  selectSeedPreset: (preset: SeedPreset) => void;
  selectSeedPresetPreview: (preset: SeedPreset) => void;
  selectFixedSeedPatternPreview: (
    selection: PatternId | FixedPatternSelection,
  ) => Promise<void>;
  setSeedParameter: (id: string, value: SeedParameterValue) => void;
  setSeedParameterPreview: (id: string, value: SeedParameterValue) => void;
  setSeedRegion: (region: SeedRegion) => void;
  setSeedRegionPreview: (region: SeedRegion) => void;
  setFixedSeedPattern: (settings: FixedPatternSettings) => Promise<void>;
  setFixedSeedPatternPreview: (settings: FixedPatternSettings) => Promise<void>;
  setSeedPreviewInspectionMode: (
    mode: SeedPreviewInspectionMode,
  ) => void;
  setSeedAgeStampMode: (seedAgeStampMode: SeedAgeStampMode) => void;
  setSeedAgeStampRamp: (seedAgeStampRamp: SeedAgeStampRamp) => void;
  setSeedLineageStampMode: (seedLineageStampMode: SeedLineageStampMode) => void;
  setSeedInverted: (seedInverted: boolean) => void;
  setSeedValue: (seedValue: string) => void;
  randomizeSeedValue: () => void;
  setImageSeedAsset: (imageSeedAsset: ImageSeedAsset) => void;
  setImageSeedAssetPreview: (imageSeedAsset: ImageSeedAsset) => void;
  setImageSeedFit: (imageSeedFit: ImageSeedFit) => void;
  setImageSeedFitPreview: (imageSeedFit: ImageSeedFit) => void;
  setImageSeedInterpretation: (
    imageSeedInterpretation: ImageSeedInterpretation,
  ) => void;
  setImageSeedInterpretationPreview: (
    imageSeedInterpretation: ImageSeedInterpretation,
  ) => void;
  setImageSeedMaskSource: (imageSeedMaskSource: ImageSeedMaskSource) => void;
  setImageSeedMaskSourcePreview: (
    imageSeedMaskSource: ImageSeedMaskSource,
  ) => void;
  setImageSeedInverted: (seedInverted: boolean) => void;
  setImageSeedInvertedPreview: (seedInverted: boolean) => void;
  setImageSeedThreshold: (imageSeedThreshold: number) => void;
  setImageSeedThresholdPreview: (imageSeedThreshold: number) => void;
  beginSeedParameterPreview: () => void;
  endSeedParameterPreview: () => void;
  beginSeedDesignerPreview: () => void;
  endSeedDesignerPreview: () => void;
};

export type BrushState = {
  previewVisible: boolean;
  brushApplicationMode: BrushApplicationMode;
  brushStampMode: BrushStampMode;
  brushAgeStep: number;
  brushTrailStep: number;
  brushRefractoryState: number;
  brushShape: BrushShape;
  brushSize: number;
  brushSizeOverride: number | null;
  customBrushAvailable: boolean;
  customBrushPatternId: SeedPatternId;
  customBrushParameters: SeedParameterValues;
  customBrushSeedValue: string;
  fixedBrushPattern: FixedPatternSelection;
};

export type BrushActions = {
  setBrushApplicationMode: (brushApplicationMode: BrushApplicationMode) => void;
  setBrushStampMode: (brushStampMode: BrushStampMode) => void;
  setBrushAgeStep: (brushAgeStep: number) => void;
  setBrushTrailStep: (brushTrailStep: number) => void;
  setBrushRefractoryState: (brushRefractoryState: number) => void;
  setBrushShape: (brushShape: BrushShape) => Promise<void>;
  setPreviewVisible: (previewVisible: boolean) => void;
  setBrushSize: (brushSize: number) => void;
  setBrushSizeOverride: (brushSizeOverride: number | null) => void;
  selectCustomBrushPattern: (patternId: SeedPatternId) => void;
  setCustomBrushParameter: (id: string, value: SeedParameterValue) => void;
  setCustomBrushSeedValue: (seedValue: string) => void;
  rerollCustomBrush: () => void;
  selectFixedBrushPattern: (patternId: PatternId) => Promise<void>;
  setFixedBrushPattern: (selection: FixedPatternSelection) => Promise<void>;
  useCustomBrush: () => void;
  useFixedPatternBrush: () => Promise<void>;
};

export type LineageState = {
  lineageEncoding: LineageEncoding;
  lineageMutation: LineageMutation | null;
  lineageMutationToken: number;
  lineages: Lineage[];
  selectedLineageId: number;
  lineageColorEnabled: boolean;
  deathLineagesEnabled: boolean;
  lineageMixAmount: number;
};

export type LineageActions = {
  createLineage: () => void;
  deleteLineage: (lineageId: number) => void;
  useEditableLineages: () => void;
  selectLineage: (lineageId: number) => void;
  setLineageIdentityColor: (lineageId: number, color: string) => void;
  setLineageColors: (colorsByLineageId: readonly (string | undefined)[]) => void;
  setLineageColorEnabled: (lineageColorEnabled: boolean) => void;
  setDeathLineagesEnabled: (deathLineagesEnabled: boolean) => void;
  setLineageMixAmount: (lineageMixAmount: number) => void;
  toggleLineageColor: () => void;
  toggleDeathLineages: () => void;
};

export type VisualState = {
  backgroundColor: string;
  cellShape: CellShape;
  cellSizing: CellSizingSettings;
  cellSizingEnabled: boolean;
  monoColor: string;
  monoColorEnabled: boolean;
  visualLayers: VisualLayers;
  regionBComposition: RegionBComposition;
  trailOnset: TrailOnset;
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  trailGradientStops: AgeGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  refractoryGradientStops: AgeGradientStop[];
  glowEnabled: boolean;
  glowRadius: number;
  persistenceAmount: number;
  visualOutputMode: VisualOutputMode;
};

export type VisualActions = {
  setBackgroundColor: (backgroundColor: string) => void;
  setCellShape: (cellShape: CellShape) => void;
  setCellSizingEnabled: (cellSizingEnabled: boolean) => void;
  setCellSizingMode: (
    layer: CellSizingLayerId,
    mode: CellSizingMode,
  ) => void;
  setCellSizingProfile: (
    layer: CellSizingLayerId,
    profile: CellSizingProfile,
  ) => void;
  setMonoColor: (monoColor: string) => void;
  setMonoColorEnabled: (monoColorEnabled: boolean) => void;
  applyVisualComposition: (compositionId: VisualCompositionId) => void;
  setVisualLayers: (visualLayers: VisualLayers) => void;
  setVisualLayerEnabled: (layer: VisualLayerId, enabled: boolean) => void;
  toggleVisualLayer: (layer: VisualLayerId) => void;
  setRegionBComposition: (regionBComposition: RegionBComposition) => void;
  setTrailOnset: (trailOnset: TrailOnset) => void;
  setAgeLoop: (ageLoop: boolean) => void;
  setAgeLength: (ageLength: number) => void;
  setTrailLoop: (trailLoop: boolean) => void;
  setTrailLength: (trailLength: number) => void;
  setGlowEnabled: (glowEnabled: boolean) => void;
  setGlowRadius: (glowRadius: number) => void;
  setPersistenceAmount: (persistenceAmount: number) => void;
  setVisualOutputMode: (visualOutputMode: VisualOutputMode) => void;
  updateAgeGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  updateAgeGradientStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
  addAgeGradientStop: () => void;
  removeAgeGradientStop: (index: number) => void;
  applyAgeGradientDistributionPreset: (
    distributionPresetId: GradientDistributionPresetId,
  ) => void;
  updateTrailGradientStop: (index: number, stop: Partial<AgeGradientStop>) => void;
  updateTrailGradientStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
  addTrailGradientStop: () => void;
  removeTrailGradientStop: (index: number) => void;
  applyTrailGradientDistributionPreset: (
    distributionPresetId: GradientDistributionPresetId,
  ) => void;
  updateRefractoryGradientStop: (
    index: number,
    stop: Partial<AgeGradientStop>,
  ) => void;
  updateRefractoryGradientStops: (
    updater: GradientStopsUpdater<AgeGradientStop>,
  ) => void;
  addRefractoryGradientStop: () => void;
  removeRefractoryGradientStop: (index: number) => void;
  applyRefractoryGradientDistributionPreset: (
    distributionPresetId: GradientDistributionPresetId,
  ) => void;
};

export type TransportSlice = TransportState & TransportActions;
export type CanvasSlice = CanvasState & CanvasActions;
export type GridSlice = GridState & GridActions;
export type DisplaySlice = DisplayState & DisplayActions;
export type RuleSlice = RuleState & RuleActions;
export type SeedSlice = SeedState & SeedActions;
export type BrushSlice = BrushState & BrushActions;
export type LineageSlice = LineageState & LineageActions;
export type VisualSlice = VisualState & VisualActions;

export type InstrumentState =
  & TransportState
  & CanvasState
  & GridState
  & DisplayState
  & RuleState
  & SeedState
  & BrushState
  & LineageState
  & VisualState;

export type InstrumentActions =
  & TransportActions
  & CanvasActions
  & GridActions
  & DisplayActions
  & RuleActions
  & SeedActions
  & BrushActions
  & LineageActions
  & VisualActions;

export type InstrumentStore = InstrumentState & InstrumentActions;

export type InstrumentSliceCreator<TSlice> = StateCreator<
  InstrumentStore,
  [],
  [],
  TSlice
>;
