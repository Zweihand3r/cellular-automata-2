import type {
  DecayGradientStyleId,
} from '../../constants/visualPresets';
import type { TonalGradientStyleSelection } from '../../visual/tonalGradientGenerator';
import type {
  SharedRandomizerStrategies,
} from './randomizerStrategyTypes';

export type RandomizerLockSection =
  | 'ageLength'
  | 'ageLoop'
  | 'backgroundColor'
  | 'decayLength'
  | 'decayLoop'
  | 'seed'
  | 'seedAgeStamp'
  | 'seedMode'
  | 'seedRegion'
  | 'seedVariant'
  | 'shadingMode'
  | 'visual'
  | 'rule'
  | 'ruleNeighborhood';

export type RandomizerLocks = Record<RandomizerLockSection, boolean>;
export type SeedLockBehavior = 'keep-grid' | 'reapply';

export type DecayGradientStyleSelection = 'any' | DecayGradientStyleId;
export type VisualRandomizerOverride = 'none' | 'lineage-tonal';

export type RandomizerStrategies = SharedRandomizerStrategies & {
  decayGradient: DecayGradientStyleSelection;
  tonalGradient: TonalGradientStyleSelection;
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
  randomizeDecayGradient: () => void;
  randomizeDecayGradientStopColors: () => void;
  randomizeLifecycleGradient: () => void;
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
  LifecycleGradientStyleSelection,
  RefractoryGradientStyleSelection,
} from './randomizerStrategyTypes';
