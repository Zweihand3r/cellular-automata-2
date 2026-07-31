import type { ShadingMode } from '../../constants/visualPresets';
import type { DisplayMode } from '../../constants/displayModes';
import type { Lineage } from '../../constants/lineages';
import type {
  PlanetAtmosphereMode,
  PlanetProjectionMode,
} from '../../simulation/engine/engineTypes';
import type { BrushShape } from '../../simulation/brush/brushTypes';
import type {
  SeedAgeStampMode,
  SeedLineageStampMode,
} from '../../constants/seedOptions';
import type {
  SeedParameterValues,
  SeedPatternId,
  SeedRegion,
} from '../../simulation/seeding/seedTypes';
import type { Moore8Rule } from '../../simulation/rules/moore8Rule';
import type { RuleNeighborhoodId } from '../../simulation/rules/ruleNeighborhood';
import type { BrushApplicationMode } from '../useInstrumentStore';

export const INSTRUMENT_SNAPSHOT_VERSION = 1;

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

export type InstrumentSnapshotState = {
  speed: number;
  burstSteps: number;
  brushEnabled: boolean;
  previewVisible: boolean;
  brushApplicationMode: BrushApplicationMode;
  brushShape: BrushShape;
  brushSize: number;
  customBrushAvailable: boolean;
  customBrushPatternId: SeedPatternId;
  customBrushParameters: SeedParameterValues;
  customBrushSeedValue: string;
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
  experimentalGlowEnabled: boolean;
  experimentalGlowRadius: number;
  trailAmount: number;
};

export type InstrumentSnapshot = {
  version: typeof INSTRUMENT_SNAPSHOT_VERSION;
  grid?: InstrumentSnapshotGrid;
  state: InstrumentSnapshotState;
};

export type InstrumentSnapshotGrid = {
  cellSize: number;
  columns: number;
  rows: number;
};

export type PartialInstrumentSnapshot = {
  version?: typeof INSTRUMENT_SNAPSHOT_VERSION;
  grid?: Partial<InstrumentSnapshotGrid>;
  state?: PartialInstrumentSnapshotState;
};

export type PartialInstrumentSnapshotState = Partial<
  Omit<
    InstrumentSnapshotState,
    | 'customBrushParameters'
    | 'rule'
    | 'seedParameters'
    | 'seedRegion'
  >
> & {
  customBrushParameters?: Partial<SeedParameterValues>;
  rule?: Partial<Moore8Rule>;
  seedParameters?: Partial<SeedParameterValues>;
  seedRegion?: Partial<SeedRegion>;
};

export type InstrumentSnapshotItem = {
  id: string;
  createdAt: number;
  name?: string;
  source: InstrumentSnapshotSource;
  snapshot: InstrumentSnapshot;
};
