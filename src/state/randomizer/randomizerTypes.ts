import type { VisualLayerId } from '../../constants/visualLayers';
import type { TonalGradientStyleSelection } from '../../visual/tonalGradientGenerator';
import type { VisualGenerationContext } from '../../visual/visualGenerationContext';
import type {
  AgeLayerRandomizerStyleSelection,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
} from '../../visual/visualLayerRandomizerContract';
import type {
  InstrumentRandomizerFocus,
  SharedRandomizerStrategies,
  VisualFamilyStrategySelection,
} from './randomizerStrategyTypes';

export type RandomizerLockSection =
  | 'ageLength'
  | 'ageLoop'
  | 'backgroundColor'
  | 'trailLength'
  | 'trailLoop'
  | 'trailOnset'
  | 'seed'
  | 'seedAgeStamp'
  | 'seedMode'
  | 'seedRegion'
  | 'seedVariant'
  | 'composition'
  | 'visual'
  | 'rule'
  | 'regionLayout'
  | 'regionBRule'
  | 'ruleNeighborhood';

export type RandomizerLocks = Record<RandomizerLockSection, boolean>;
export type SeedLockBehavior = 'keep-grid' | 'reapply';

export type VisualRandomizerOverride = 'none' | 'lineage-tonal';
export type VisualLayerColorLinks = Record<VisualLayerId, boolean>;

export type RandomizerStrategies = Omit<
  SharedRandomizerStrategies,
  'ageGradient'
> & {
  ageGradient: AgeLayerRandomizerStyleSelection;
  instrument: InstrumentRandomizerFocus;
  refractoryGradient: RefractoryLayerRandomizerStyleSelection;
  trailGradient: TrailLayerRandomizerStyleSelection;
  tonalGradient: TonalGradientStyleSelection;
  visualFamily: VisualFamilyStrategySelection;
};

export type RandomizerStrategyTarget = keyof RandomizerStrategies;

export type RandomizerState = {
  visualGenerationContext: VisualGenerationContext;
  locks: RandomizerLocks;
  strategies: RandomizerStrategies;
  preferCuratedRules: boolean;
  seedLockBehavior: SeedLockBehavior;
  visualLayerColorLinks: VisualLayerColorLinks;
  visualRandomizerOverride: VisualRandomizerOverride;
};

export type RandomizerActions = {
  randomizeInstrument: () => void;
  randomizeAllInstrument: () => void;
  randomizeSeedSection: () => void;
  randomizeVisualSection: () => void;
  randomizeRuleSection: () => void;
  randomizeRuleForCurrentNeighborhood: () => void;
  randomizeAgeGradient: () => void;
  randomizeAgeGradientStopColors: () => void;
  randomizeTrailGradient: () => void;
  randomizeTrailGradientStopColors: () => void;
  randomizeVisualFamily: () => void;
  randomizeRefractoryGradient: () => void;
  randomizeRefractoryGradientStopColors: () => void;
  generateLineageTonalGradient: () => void;
  setRandomizerStrategy: <TTarget extends RandomizerStrategyTarget>(
    target: TTarget,
    strategy: RandomizerStrategies[TTarget],
  ) => void;
  resetRandomizerLocks: () => void;
  setPreferCuratedRules: (preferCuratedRules: boolean) => void;
  setSeedLockBehavior: (behavior: SeedLockBehavior) => void;
  setVisualLayerColorLinked: (
    layer: VisualLayerId,
    linked: boolean,
  ) => void;
  setVisualRandomizerOverride: (override: VisualRandomizerOverride) => void;
  toggleRandomizerLock: (section: RandomizerLockSection) => void;
};

export type RandomizerStore = RandomizerState & RandomizerActions;

export type {
  InstrumentRandomizerFocus,
  VisualFamilyStrategySelection,
} from './randomizerStrategyTypes';
export type {
  AgeLayerRandomizerStyleSelection,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
} from '../../visual/visualLayerRandomizerContract';
