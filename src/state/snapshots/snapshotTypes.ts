import type { DisplayMode } from '../../constants/displayModes';
import type { CameraNavigationSettings, CameraProjection } from '../../constants/camera';
import type {
  SurfaceHeightSettings,
  SurfaceType,
  SurfaceColorMode,
} from '../../constants/surface';
import type {
  SceneForm,
  SceneGroundMode,
  SceneShadowQuality,
} from '../../constants/scene';
import type { Lineage } from '../../constants/lineages';
import type {
  RegionBComposition,
  TrailOnset,
  VisualLayers,
} from '../../constants/visualLayers';
import type {
  PlanetAtmosphereMode,
} from '../../simulation/engine/engineTypes';
import type {
  BrushShape,
  BrushStampMode,
} from '../../simulation/brush/brushTypes';
import type {
  FixedPatternSelection,
} from '../../simulation/patterns/fixedPattern';
import type {
  SeedAgeStampMode,
  SeedAgeStampRamp,
  SeedLineageStampMode,
} from '../../constants/seedOptions';
import type {
  SeedParameterValues,
  SeedPatternId,
  SeedRegion,
  VolumeSeedRegion,
} from '../../simulation/seeding/seedTypes';
import type { Moore8Rule } from '../../simulation/rules/moore8Rule';
import type { RuleSplitSettings } from '../../simulation/rules/ruleSplit';
import type { RulePresetSource } from '../../simulation/rules/ruleCatalog';
import type {
  RuleNeighborhoodId,
  RuleNeighborhoodMask,
  StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import type { BrushApplicationMode } from '../useInstrumentStore';
import type {
  VolumeGridDimensions,
  VolumeNeighborhoodId,
  VolumeWorldShape,
} from '../volume/volumeTypes';
import type { VolumeRule } from '../../simulation/volume/rules/volumeRule';
import type { VolumeSeedPatternId } from '../../simulation/volume/seeding/volumeSeedTypes';
import type { CellShape } from '../../constants/cellShapes';
import type { CellSizingSettings } from '../../constants/cellSizing';
import type { EmbeddedUserPattern } from '../../simulation/patterns/userPattern';

export const INSTRUMENT_SNAPSHOT_VERSION = 21;

export type InstrumentSnapshotGradientStop = [
  color: string,
  position: number,
];

export type InstrumentSnapshotSource =
  | 'quick'
  | 'saved'
  | 'clipboard'
  | 'instrument-randomizer'
  | 'seed-randomizer'
  | 'seed-reroll'
  | 'visual-randomizer'
  | 'rule-randomizer';

export type InstrumentSessionSnapshotSource = Exclude<
  InstrumentSnapshotSource,
  'saved' | 'clipboard'
>;

export type FlatInstrumentSnapshotState = {
  speed: number;
  burstSteps: number;
  brushEnabled: boolean;
  previewVisible: boolean;
  brushApplicationMode: BrushApplicationMode;
  brushStampMode: BrushStampMode;
  brushAgeStep: number;
  brushTrailStep: number;
  brushRefractoryState: number;
  brushShape: BrushShape;
  brushSize: number;
  customBrushAvailable: boolean;
  customBrushPatternId: SeedPatternId;
  customBrushParameters: SeedParameterValues;
  customBrushSeedValue: string;
  fixedBrushPattern: FixedPatternSelection;
  lineages: Lineage[];
  selectedLineageId: number;
  displayMode: DisplayMode;
  sceneForm: SceneForm;
  cameraNavigation: CameraNavigationSettings;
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
  wrapGrid: boolean;
  viewportZoom: number;
  planetAtmosphereMode: PlanetAtmosphereMode;
  planetSpinRpm: number;
  rule: Moore8Rule;
  ruleNeighborhood: RuleNeighborhoodId;
  ruleNeighborhoodMask: RuleNeighborhoodMask;
  rulePresetSource: RulePresetSource<StandardRuleNeighborhoodId> | null;
  ruleSplit: RuleSplitSettings;
  // Additive: omitted in older snapshots, which load it as false.
  ruleSplitTemporarilyEnabled: boolean;
  seedPatternId: SeedPatternId;
  seedParameters: SeedParameterValues;
  seedRegion: SeedRegion;
  seedValue: string;
  seedAgeStampMode: SeedAgeStampMode;
  seedAgeStampRamp: SeedAgeStampRamp;
  seedLineageStampMode: SeedLineageStampMode;
  seedInverted: boolean;
  backgroundColor: string;
  cellShape: CellShape;
  cellSizing: CellSizingSettings;
  cellSizingEnabled: boolean;
  monoColor: string;
  monoColorEnabled: boolean;
  lineageColorEnabled: boolean;
  deathLineagesEnabled: boolean;
  lineageMixAmount: number;
  visualLayers: VisualLayers;
  regionBComposition: RegionBComposition;
  trailOnset: TrailOnset;
  ageGradientStops: InstrumentSnapshotGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  trailGradientStops: InstrumentSnapshotGradientStop[];
  trailLength: number;
  trailLoop: boolean;
  refractoryGradientStops: InstrumentSnapshotGradientStop[];
  glowEnabled: boolean;
  glowRadius: number;
  persistenceAmount: number;
};

export type FlatInstrumentSnapshot = {
  version: typeof INSTRUMENT_SNAPSHOT_VERSION;
  type: '2d';
  grid?: FlatInstrumentSnapshotGrid;
  state: FlatInstrumentSnapshotState;
  userPatterns: EmbeddedUserPattern[];
};

export type PartialFlatInstrumentSnapshot = {
  version: typeof INSTRUMENT_SNAPSHOT_VERSION;
  type: '2d';
  grid?: FlatInstrumentSnapshotGrid;
  state?: Partial<FlatInstrumentSnapshotState>;
  userPatterns?: EmbeddedUserPattern[];
};

export type FlatInstrumentSnapshotGrid = {
  cellSize: number;
  columns: number;
  rows: number;
};

export type VolumeInstrumentSnapshotState = {
  speed: number;
  burstSteps: number;
  autoRotate: boolean;
  cellSizing: CellSizingSettings;
  cellSizingEnabled: boolean;
  flyCameraAcceleration: number;
  flyCameraBraking: number;
  flyCameraSpeed: number;
  boundsVisible: boolean;
  shadowQuality: SceneShadowQuality;
  groundEnabled: boolean;
  groundLift: number;
  clayEnabled: boolean;
  worldShape: VolumeWorldShape;
  wrapVolume: boolean;
  rule: VolumeRule;
  ruleNeighborhood: VolumeNeighborhoodId;
  seedPatternId: VolumeSeedPatternId;
  seedParameters: SeedParameterValues;
  seedRegion: VolumeSeedRegion;
  seedValue: string;
  seedAgeStampMode: SeedAgeStampMode;
  seedAgeStampRamp: SeedAgeStampRamp;
  seedLineageStampMode: SeedLineageStampMode;
  seedInverted: boolean;
  lineages: Lineage[];
  selectedLineageId: number;
  backgroundColor: string;
  monoColor: string;
  monoColorEnabled: boolean;
  lineageColorEnabled: boolean;
  lineageMixAmount: number;
  visualLayers: VisualLayers;
  trailOnset: TrailOnset;
  ageGradientStops: InstrumentSnapshotGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  refractoryGradientStops: InstrumentSnapshotGradientStop[];
  trailGradientStops: InstrumentSnapshotGradientStop[];
  trailLength: number;
  trailLoop: boolean;
};

export type VolumeInstrumentSnapshot = {
  version: typeof INSTRUMENT_SNAPSHOT_VERSION;
  type: '3d';
  grid?: VolumeGridDimensions;
  state: VolumeInstrumentSnapshotState;
};

export type PartialVolumeInstrumentSnapshot = {
  version: typeof INSTRUMENT_SNAPSHOT_VERSION;
  type: '3d';
  grid?: VolumeGridDimensions;
  state?: Partial<VolumeInstrumentSnapshotState>;
};

export type InstrumentSnapshot =
  | FlatInstrumentSnapshot
  | VolumeInstrumentSnapshot;

export type PartialInstrumentSnapshot =
  | PartialFlatInstrumentSnapshot
  | PartialVolumeInstrumentSnapshot;

export type InstrumentSnapshotItem = {
  id: string;
  createdAt: number;
  name?: string;
  source: InstrumentSnapshotSource;
  snapshot: InstrumentSnapshot;
};
