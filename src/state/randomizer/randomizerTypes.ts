import type { TrailGradientStyleId } from '../../constants/visualPresets';
import type { RefractoryLayerStyleSelection } from '../../visual/refractoryLayerRandomizer';
import type { TonalGradientStyleSelection } from '../../visual/tonalGradientGenerator';
import type {
  SharedRandomizerStrategies,
  VisualFamilyArchetypeSelection,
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
  | 'ruleNeighborhood';

export type RandomizerLocks = Record<RandomizerLockSection, boolean>;
export type SeedLockBehavior = 'keep-grid' | 'reapply';

export type TrailGradientStyleSelection = 'any' | TrailGradientStyleId;
export type VisualRandomizerOverride = 'none' | 'lineage-tonal';

export type RandomizerStrategies = SharedRandomizerStrategies & {
  refractoryGradient: RefractoryLayerStyleSelection;
  trailGradient: TrailGradientStyleSelection;
  tonalGradient: TonalGradientStyleSelection;
  visualFamily: VisualFamilyArchetypeSelection;
};

export type RandomizerStrategyTarget = keyof RandomizerStrategies;

export type RandomizerState = {
  locks: RandomizerLocks;
  strategies: RandomizerStrategies;
  seedLockBehavior: SeedLockBehavior;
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
  resetRandomizerStrategies: () => void;
  resetRandomizerLocks: () => void;
  setSeedLockBehavior: (behavior: SeedLockBehavior) => void;
  setVisualRandomizerOverride: (override: VisualRandomizerOverride) => void;
  toggleRandomizerLock: (section: RandomizerLockSection) => void;
};

export type RandomizerStore = RandomizerState & RandomizerActions;

export type {
  AgeGradientStyleSelection,
  InstrumentRandomizerFocus,
  VisualFamilyArchetypeSelection,
} from './randomizerStrategyTypes';
export type { RefractoryLayerStyleSelection } from '../../visual/refractoryLayerRandomizer';
