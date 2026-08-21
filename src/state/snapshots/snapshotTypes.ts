import type { ShadingMode } from '../../constants/visualPresets';
import type { DisplayMode } from '../../constants/displayModes';
import type { Lineage } from '../../constants/lineages';
import type {
  PlanetAtmosphereMode,
  PlanetProjectionMode,
} from '../../simulation/engine/engineTypes';
import type {
  BrushShape,
  BrushStampMode,
} from '../../simulation/brush/brushTypes';
import type {
  FixedPatternSelection,
  PatternTransform,
} from '../../simulation/patterns/fixedPattern';
import type {
  SeedAgeStampMode,
  SeedLineageStampMode,
} from '../../constants/seedOptions';
import type {
  SeedParameterValues,
  SeedPatternId,
  SeedRegion,
  VolumeSeedRegion,
} from '../../simulation/seeding/seedTypes';
import type { Moore8Rule } from '../../simulation/rules/moore8Rule';
import type { RulePresetSource } from '../../simulation/rules/ruleCatalog';
import type {
  RuleNeighborhoodId,
  RuleNeighborhoodMask,
  StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import type { BrushApplicationMode } from '../useInstrumentStore';
import type {
  VolumeCameraMode,
  VolumeColorMode,
  VolumeGridDimensions,
  VolumeNeighborhoodId,
  VolumeVoxelAgeSizingMode,
  VolumeWorldShape,
} from '../volume/volumeTypes';
import type { VolumeRule } from '../../simulation/volume/rules/volumeRule';
import type { VolumeSeedPatternId } from '../../simulation/volume/seeding/volumeSeedTypes';

export const INSTRUMENT_SNAPSHOT_VERSION = 2;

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
  brushDecayStep: number;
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
  wrapGrid: boolean;
  viewportZoom: number;
  planetAtmosphereMode: PlanetAtmosphereMode;
  planetMapWidth: number;
  planetProjection: PlanetProjectionMode;
  planetSpinRpm: number;
  rule: Moore8Rule;
  ruleNeighborhood: RuleNeighborhoodId;
  ruleNeighborhoodMask: RuleNeighborhoodMask;
  rulePresetSource: RulePresetSource<StandardRuleNeighborhoodId> | null;
  seedPatternId: SeedPatternId;
  seedParameters: SeedParameterValues;
  seedRegion: SeedRegion;
  seedValue: string;
  seedAgeStampMode: SeedAgeStampMode;
  seedLineageStampMode: SeedLineageStampMode;
  seedInverted: boolean;
  backgroundColor: string;
  monoColor: string;
  decayAliveColor: string;
  lineageColorEnabled: boolean;
  deathLineagesEnabled: boolean;
  lineageMixAmount: number;
  shadingMode: ShadingMode;
  ageGradientStops: InstrumentSnapshotGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  decayGradientStops: InstrumentSnapshotGradientStop[];
  decayLength: number;
  decayLoop: boolean;
  refractoryAliveColor: string;
  refractoryGradientStops: InstrumentSnapshotGradientStop[];
  experimentalGlowEnabled: boolean;
  experimentalGlowRadius: number;
  trailAmount: number;
};

export type FlatInstrumentSnapshot = {
  version: typeof INSTRUMENT_SNAPSHOT_VERSION;
  type: '2d';
  grid?: FlatInstrumentSnapshotGrid;
  state: FlatInstrumentSnapshotState;
};

export type FlatInstrumentSnapshotGrid = {
  cellSize: number;
  columns: number;
  rows: number;
};

export type PartialFlatInstrumentSnapshot = {
  type: '2d';
  version?: typeof INSTRUMENT_SNAPSHOT_VERSION;
  grid?: FlatInstrumentSnapshotGrid;
  state?: PartialFlatInstrumentSnapshotState;
};

export type PartialFlatInstrumentSnapshotState = Partial<
  Omit<
    FlatInstrumentSnapshotState,
    | 'customBrushParameters'
    | 'fixedBrushPattern'
    | 'rule'
    | 'seedParameters'
    | 'seedRegion'
  >
> & {
  /** Compatibility with snapshots saved during the initial custom-mask pass. */
  customRuleNeighborhood?: RuleNeighborhoodMask | null;
  customBrushParameters?: Partial<SeedParameterValues>;
  fixedBrushPattern?: {
    patternId?: FixedPatternSelection['patternId'];
    transform?: Partial<PatternTransform>;
  };
  rule?: Partial<Moore8Rule>;
  seedParameters?: Partial<SeedParameterValues>;
  seedRegion?: Partial<SeedRegion>;
};

export type VolumeInstrumentSnapshotState = {
  speed: number;
  burstSteps: number;
  autoRotate: boolean;
  cameraMode: VolumeCameraMode;
  flyCameraAcceleration: number;
  flyCameraBraking: number;
  flyCameraSpeed: number;
  boundsVisible: boolean;
  worldShape: VolumeWorldShape;
  wrapVolume: boolean;
  rule: VolumeRule;
  ruleNeighborhood: VolumeNeighborhoodId;
  seedPatternId: VolumeSeedPatternId;
  seedParameters: SeedParameterValues;
  seedRegion: VolumeSeedRegion;
  seedValue: string;
  seedAgeStampMode: SeedAgeStampMode;
  seedLineageStampMode: SeedLineageStampMode;
  seedInverted: boolean;
  lineages: Lineage[];
  selectedLineageId: number;
  backgroundColor: string;
  liveColor: string;
  refractoryAliveColor: string;
  lineageColorEnabled: boolean;
  lineageMixAmount: number;
  colorMode: VolumeColorMode;
  ageGradientStops: InstrumentSnapshotGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  refractoryGradientStops: InstrumentSnapshotGradientStop[];
  voxelAgeSizingMode: VolumeVoxelAgeSizingMode;
  voxelFill: number;
  voxelMinFill: number;
};

export type VolumeInstrumentSnapshot = {
  version: typeof INSTRUMENT_SNAPSHOT_VERSION;
  type: '3d';
  grid?: VolumeGridDimensions;
  state: VolumeInstrumentSnapshotState;
};

export type PartialVolumeInstrumentSnapshotState = Partial<
  Omit<
    VolumeInstrumentSnapshotState,
    | 'rule'
    | 'seedParameters'
    | 'seedRegion'
  >
> & {
  rule?: Partial<VolumeRule>;
  seedParameters?: Partial<SeedParameterValues>;
  seedRegion?: Partial<VolumeSeedRegion>;
};

export type PartialVolumeInstrumentSnapshot = {
  type: '3d';
  version?: typeof INSTRUMENT_SNAPSHOT_VERSION;
  grid?: VolumeGridDimensions;
  state?: PartialVolumeInstrumentSnapshotState;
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
