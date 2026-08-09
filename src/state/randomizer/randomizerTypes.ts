import type {
  AgeGradientArchetypeId,
  DecayGradientArchetypeId,
  LifecycleGradientArchetypeId,
  RefractoryGradientArchetypeId,
} from '../../constants/visualPresets';
import type {
  RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';
import type { TonalGradientArchetypeSelection } from '../../visual/tonalGradientGenerator';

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

export type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;
export type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;
export type LifecycleGradientArchetypeSelection =
  | 'any'
  | LifecycleGradientArchetypeId;
export type RefractoryGradientArchetypeSelection =
  | 'any'
  | RefractoryGradientArchetypeId;
export type InstrumentArchetypeSelection = 'any' | 'structured';
export type VisualRandomizerOverride = 'none' | 'lineage-tonal';

export type RandomizerArchetypeTarget =
  | 'instrument'
  | 'ageGradient'
  | 'decayGradient'
  | 'lifecycleGradient'
  | 'refractoryGradient'
  | 'tonalGradient';

export type RandomizerArchetypes = {
  instrument: InstrumentArchetypeSelection;
  ageGradient: AgeGradientArchetypeSelection;
  decayGradient: DecayGradientArchetypeSelection;
  lifecycleGradient: LifecycleGradientArchetypeSelection;
  refractoryGradient: RefractoryGradientArchetypeSelection;
  tonalGradient: TonalGradientArchetypeSelection;
};

export type RandomizerState = {
  locks: RandomizerLocks;
  archetypes: RandomizerArchetypes;
  ruleMode: RuleRandomizerMode;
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
  setRandomizerArchetype: <TTarget extends RandomizerArchetypeTarget>(
    target: TTarget,
    archetype: RandomizerArchetypes[TTarget],
  ) => void;
  resetRandomizerSelections: () => void;
  resetRandomizerLocks: () => void;
  setRuleRandomizerMode: (mode: RuleRandomizerMode) => void;
  setSeedLockBehavior: (behavior: SeedLockBehavior) => void;
  setVisualRandomizerOverride: (override: VisualRandomizerOverride) => void;
  toggleRandomizerLock: (section: RandomizerLockSection) => void;
};

export type RandomizerStore = RandomizerState & RandomizerActions;
