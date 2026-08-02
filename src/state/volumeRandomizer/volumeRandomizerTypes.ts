import type {
  AgeGradientArchetypeId,
  LifecycleGradientArchetypeId,
} from '../../constants/visualPresets';
import type {
  RefractoryGradientArchetypeId,
} from '../../constants/volumeVisualPresets';
import type {
  VolumeRuleArchetypeSelection,
} from '../../simulation/volume/rules/volumeRuleRandomizer';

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

export type VolumeInstrumentArchetypeSelection =
  | 'any'
  | 'structured';
export type VolumeAgeGradientArchetypeSelection =
  | 'any'
  | AgeGradientArchetypeId;
export type VolumeRefractoryGradientArchetypeSelection =
  | 'any'
  | RefractoryGradientArchetypeId;
export type VolumeLifecycleGradientArchetypeSelection =
  | 'any'
  | LifecycleGradientArchetypeId;
export type VolumeSeedLockBehavior = 'keep-volume' | 'reapply';

export type VolumeRandomizerArchetypes = {
  ageGradient: VolumeAgeGradientArchetypeSelection;
  instrument: VolumeInstrumentArchetypeSelection;
  lifecycleGradient: VolumeLifecycleGradientArchetypeSelection;
  refractoryGradient: VolumeRefractoryGradientArchetypeSelection;
  rule: VolumeRuleArchetypeSelection;
};

export type VolumeRandomizerArchetypeTarget =
  keyof VolumeRandomizerArchetypes;

export type VolumeRandomizerState = {
  archetypes: VolumeRandomizerArchetypes;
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
  resetRandomizerArchetypes: () => void;
  resetRandomizerLocks: () => void;
  setRandomizerArchetype: <
    TTarget extends VolumeRandomizerArchetypeTarget,
  >(
    target: TTarget,
    archetype: VolumeRandomizerArchetypes[TTarget],
  ) => void;
  setSeedLockBehavior: (behavior: VolumeSeedLockBehavior) => void;
  toggleRandomizerLock: (
    section: VolumeRandomizerLockSection,
  ) => void;
};

export type VolumeRandomizerStore =
  & VolumeRandomizerState
  & VolumeRandomizerActions;
