import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  applyVolumeInstrumentRandomizerPatch,
  useVolumeInstrumentStore,
} from './useVolumeInstrumentStore';
import type {
  VolumeInstrumentState,
} from './volume/volumeTypes';
import {
  forceUnlockedVolumeRandomizerLocks,
  initialVolumeRandomizerStrategies,
  initialVolumeRandomizerLocks,
  initialVolumeSeedLockBehavior,
} from './volumeRandomizer/volumeRandomizerDefaults';
import {
  createRandomVolumeInstrumentPatch,
} from './volumeRandomizer/volumeInstrumentRandomizer';
import {
  toggleVolumeRandomizerLock,
} from './volumeRandomizer/volumeRandomizerLockPolicy';
import {
  mergePersistedVolumeRandomizerState,
} from './volumeRandomizer/volumeRandomizerPersistence';
import type {
  VolumeRandomizerStore,
} from './volumeRandomizer/volumeRandomizerTypes';
import {
  createRandomVolumeRuleForCurrentNeighborhoodPatch,
  createRandomVolumeRulePatch,
} from './volumeRandomizer/volumeRuleRandomizer';
import {
  createRandomVolumeSeedPatch,
} from './volumeRandomizer/volumeSeedRandomizer';
import {
  createRandomVolumeAgeGradientPatch,
  createRandomVolumeAgeGradientStopColorsPatch,
  createRandomVolumeLifecycleGradientPatch,
  createRandomVolumeRefractoryGradientPatch,
  createRandomVolumeRefractoryGradientStopColorsPatch,
  createRandomVolumeVisualPatch,
} from './volumeRandomizer/volumeVisualRandomizer';

export type {
  AgeGradientStyleSelection,
  InstrumentRandomizerFocus,
  LifecycleGradientStyleSelection,
  VolumeRandomizerActions,
  VolumeRandomizerStrategies,
  VolumeRandomizerStrategyTarget,
  VolumeRandomizerLocks,
  VolumeRandomizerLockSection,
  VolumeRandomizerState,
  VolumeRandomizerStore,
  RefractoryGradientStyleSelection,
  VolumeSeedLockBehavior,
} from './volumeRandomizer/volumeRandomizerTypes';
export type {
  RuleRandomizerMode,
} from '../simulation/rules/ruleRandomizerContract';

export const useVolumeRandomizerStore =
create<VolumeRandomizerStore>()(
  persist(
    (set, get) => ({
      strategies: { ...initialVolumeRandomizerStrategies },
      locks: { ...initialVolumeRandomizerLocks },
      seedLockBehavior: initialVolumeSeedLockBehavior,
      randomizeAgeGradient: () => {
        const { locks, strategies } = get();

        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeAgeGradientPatch(
            state,
            locks,
            strategies.ageGradient,
          ),
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyVolumeInstrumentRandomizerPatch(
          'visual-randomizer',
          createRandomVolumeAgeGradientStopColorsPatch,
        );
      },
      randomizeAllInstrument: () => {
        const { strategies } = get();

        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            forceUnlockedVolumeRandomizerLocks,
            strategies,
            initialVolumeSeedLockBehavior,
          ),
        );
      },
      randomizeInstrument: () => {
        const {
          strategies,
          locks,
          seedLockBehavior,
        } = get();

        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            locks,
            strategies,
            seedLockBehavior,
          ),
        );
      },
      randomizeLifecycleGradient: () => {
        const { locks, strategies } = get();

        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeLifecycleGradientPatch(
            state,
            locks,
            strategies.lifecycleGradient,
          ),
        );
      },
      randomizeRefractoryGradient: () => {
        const { strategies } = get();

        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeRefractoryGradientPatch(
            state,
            strategies.refractoryGradient,
          ),
        );
      },
      randomizeRefractoryGradientStopColors: () => {
        applyVolumeInstrumentRandomizerPatch(
          'visual-randomizer',
          createRandomVolumeRefractoryGradientStopColorsPatch,
        );
      },
      randomizeRuleForCurrentNeighborhood: () => {
        const { strategies } = get();

        applyVolumeRuleRandomizerPatch((state) =>
          createRandomVolumeRuleForCurrentNeighborhoodPatch(
            state,
            strategies.rule,
          ),
        );
      },
      randomizeRuleSection: () => {
        const { locks, strategies } = get();

        applyVolumeRuleRandomizerPatch((state) =>
          createRandomVolumeRulePatch(
            state,
            locks,
            strategies.rule,
          ),
        );
      },
      randomizeSeedSection: () => {
        const { locks } = get();

        applyVolumeInstrumentRandomizerPatch('seed-randomizer', (state) =>
          createRandomVolumeSeedPatch(
            state,
            locks,
          ),
        );
      },
      randomizeVisualSection: () => {
        const { locks, strategies } = get();

        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeVisualPatch(
            state,
            locks,
            strategies,
          ),
        );
      },
      resetRandomizerStrategies: () => {
        set({
          strategies: { ...initialVolumeRandomizerStrategies },
        });
      },
      resetRandomizerLocks: () => {
        set({ locks: { ...initialVolumeRandomizerLocks } });
      },
      setRandomizerStrategy: (target, strategy) => {
        set((state) => ({
          strategies: {
            ...state.strategies,
            [target]: strategy,
          },
        }));
      },
      setSeedLockBehavior: (seedLockBehavior) => {
        set({ seedLockBehavior });
      },
      toggleRandomizerLock: (section) => {
        set((state) => ({
          locks: toggleVolumeRandomizerLock(
            state.locks,
            section,
          ),
        }));
      },
    }),
    {
      name: 'ca2-volume-randomizer-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        strategies: state.strategies,
        locks: state.locks,
        seedLockBehavior: state.seedLockBehavior,
      }),
      merge: mergePersistedVolumeRandomizerState,
      // The custom merge owns legacy-shape migration and validation.
      migrate: (persistedState) => persistedState,
      version: 2,
    },
  ),
);

function applyVolumeRuleRandomizerPatch(
  createPatch: (
    state: VolumeInstrumentState,
  ) => Partial<VolumeInstrumentState>,
) {
  const patch = createPatch(useVolumeInstrumentStore.getState());

  if (Object.keys(patch).length === 0) {
    return;
  }

  applyVolumeInstrumentRandomizerPatch(
    'rule-randomizer',
    () => patch,
  );
}
