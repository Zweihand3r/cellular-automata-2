import type {
  AgeGradientStop,
  NeighborCountTarget,
  ShadingMode,
} from '../../constants/visualPresets';
import type { DisplayMode } from '../../constants/displayModes';
import type { Lineage } from '../../constants/lineages';
import type {
  GridResolutionMode,
  PlanetAtmosphereMode,
  PlanetProjectionMode,
} from '../../simulation/engine/engineTypes';
import type { BrushShape } from '../../simulation/brush/brushTypes';
import type { SeedParameterValues, SeedPatternId } from '../../simulation/seeding/seedTypes';
import type { LifeLikeRule } from '../../simulation/rules/lifeLikeRule';
import type { BrushApplicationMode, RandomizerLocks } from '../useInstrumentStore';

export const INSTRUMENT_SNAPSHOT_VERSION = 1;

export type InstrumentSnapshotSource =
  | 'manual'
  | 'instrument-randomizer'
  | 'seed-randomizer'
  | 'seed-reroll'
  | 'visual-randomizer'
  | 'rule-randomizer';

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
  cellSize: number;
  gridResolutionMode: GridResolutionMode;
  manualGridColumns: number;
  manualGridRows: number;
  displayMode: DisplayMode;
  wrapGrid: boolean;
  viewportZoom: number;
  planetAtmosphereMode: PlanetAtmosphereMode;
  planetMapWidth: number;
  planetProjection: PlanetProjectionMode;
  planetSpinRpm: number;
  rule: LifeLikeRule;
  seedPatternId: SeedPatternId;
  seedParameters: SeedParameterValues;
  seedValue: string;
  backgroundColor: string;
  monoColor: string;
  decayAliveColor: string;
  neighborAliveColor: string;
  neighborCountTarget: NeighborCountTarget;
  lineageColorEnabled: boolean;
  lineageMixAmount: number;
  shadingMode: ShadingMode;
  eventGradientStops: AgeGradientStop[];
  ageGradientStops: AgeGradientStop[];
  ageLength: number;
  ageLoop: boolean;
  neighborGradientStops: AgeGradientStop[];
  decayGradientStops: AgeGradientStop[];
  decayLength: number;
  decayLoop: boolean;
  experimentalGlowEnabled: boolean;
  experimentalGlowRadius: number;
  trailAmount: number;
  randomizerLocks: RandomizerLocks;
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

export type InstrumentSnapshotItem = {
  id: string;
  createdAt: number;
  source: InstrumentSnapshotSource;
  snapshot: InstrumentSnapshot;
};
