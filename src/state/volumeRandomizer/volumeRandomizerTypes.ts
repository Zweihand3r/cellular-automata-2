import type {
  AgeGradientArchetypeId,
} from '../../constants/visualPresets';
import type {
  VolumeRuleArchetypeSelection,
} from '../../simulation/volume/rules/volumeRuleRandomizer';

export type VolumeRandomizerLockSection =
  | 'ageLength'
  | 'ageLoop'
  | 'backgroundColor'
  | 'colorMode'
  | 'lineages'
  | 'rule'
  | 'ruleNeighborhood'
  | 'seed'
  | 'seedAgeStamp'
  | 'seedInverted'
  | 'seedMode'
  | 'visual'
  | 'volume'
  | 'volumeResolution'
  | 'worldWrap';

export type VolumeRandomizerLocks =
  Record<VolumeRandomizerLockSection, boolean>;

export type VolumeInstrumentArchetypeSelection =
  | 'any'
  | 'structured';
export type VolumeAgeGradientArchetypeSelection =
  | 'any'
  | AgeGradientArchetypeId;
export type VolumeSeedLockBehavior = 'keep-volume' | 'reapply';

export type VolumeRandomizerArchetypes = {
  ageGradient: VolumeAgeGradientArchetypeSelection;
  instrument: VolumeInstrumentArchetypeSelection;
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
  randomizeLineageSection: () => void;
  randomizeRuleForCurrentNeighborhood: () => void;
  randomizeRuleSection: () => void;
  randomizeSeedSection: () => void;
  randomizeVisualSection: () => void;
  randomizeVolumeSection: () => void;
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
