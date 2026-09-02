import type {
  SharedRandomizerStrategies,
} from '../randomizer/randomizerStrategyTypes';
import type {
  LifecycleGradientStyleId,
  RefractoryGradientStyleId,
} from '../../constants/visualPresets';

export type RefractoryGradientStyleSelection = 'any' | RefractoryGradientStyleId;
export type LifecycleGradientStyleSelection =
  | 'any'
  | LifecycleGradientStyleId;

export type VolumeRandomizerLockSection =
  | 'ageLength'
  | 'ageLoop'
  | 'backgroundColor'
  | 'colorMode'
  | 'rule'
  | 'ruleNeighborhood'
  | 'seed'
  | 'seedAgeStamp'
  | 'seedMode'
  | 'seedRegion'
  | 'seedVariant'
  | 'visual';

export type VolumeRandomizerLocks =
  Record<VolumeRandomizerLockSection, boolean>;

export type VolumeSeedLockBehavior = 'keep-volume' | 'reapply';

export type VolumeRandomizerStrategies = SharedRandomizerStrategies & {
  lifecycleGradient: LifecycleGradientStyleSelection;
  refractoryGradient: RefractoryGradientStyleSelection;
};

export type VolumeRandomizerStrategyTarget =
  keyof VolumeRandomizerStrategies;

export type VolumeRandomizerState = {
  strategies: VolumeRandomizerStrategies;
  locks: VolumeRandomizerLocks;
  seedLockBehavior: VolumeSeedLockBehavior;
};

export type VolumeRandomizerActions = {
  randomizeAgeGradient: () => void;
  randomizeAgeGradientStopColors: () => void;
  randomizeAllInstrument: () => void;
  randomizeInstrument: () => void;
  randomizeLifecycleGradient: () => void;
  randomizeRefractoryGradient: () => void;
  randomizeRefractoryGradientStopColors: () => void;
  randomizeRuleForCurrentNeighborhood: () => void;
  randomizeRuleSection: () => void;
  randomizeSeedSection: () => void;
  randomizeVisualSection: () => void;
  resetRandomizerStrategies: () => void;
  resetRandomizerLocks: () => void;
  setRandomizerStrategy: <
    TTarget extends VolumeRandomizerStrategyTarget,
  >(
    target: TTarget,
    strategy: VolumeRandomizerStrategies[TTarget],
  ) => void;
  setSeedLockBehavior: (behavior: VolumeSeedLockBehavior) => void;
  toggleRandomizerLock: (
    section: VolumeRandomizerLockSection,
  ) => void;
};

export type VolumeRandomizerStore =
  & VolumeRandomizerState
  & VolumeRandomizerActions;

export type {
  AgeGradientStyleSelection,
  InstrumentRandomizerFocus,
} from '../randomizer/randomizerStrategyTypes';
