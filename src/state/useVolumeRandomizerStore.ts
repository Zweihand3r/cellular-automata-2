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
  initialVolumeRandomizerArchetypes,
  initialVolumeRandomizerLocks,
  initialVolumeRuleRandomizerMode,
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
  VolumeAgeGradientArchetypeSelection,
  VolumeInstrumentArchetypeSelection,
  VolumeLifecycleGradientArchetypeSelection,
  VolumeRandomizerActions,
  VolumeRandomizerArchetypes,
  VolumeRandomizerArchetypeTarget,
  VolumeRandomizerLocks,
  VolumeRandomizerLockSection,
  VolumeRandomizerState,
  VolumeRandomizerStore,
  VolumeRefractoryGradientArchetypeSelection,
  VolumeSeedLockBehavior,
} from './volumeRandomizer/volumeRandomizerTypes';
export type {
  RuleRandomizerMode,
} from '../simulation/rules/ruleRandomizerContract';

export const useVolumeRandomizerStore =
create<VolumeRandomizerStore>()(
  persist(
    (set, get) => ({
      archetypes: { ...initialVolumeRandomizerArchetypes },
      locks: { ...initialVolumeRandomizerLocks },
      ruleMode: initialVolumeRuleRandomizerMode,
      seedLockBehavior: initialVolumeSeedLockBehavior,
      randomizeAgeGradient: () => {
        const { archetypes, locks } = get();

        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeAgeGradientPatch(
            state,
            locks,
            archetypes.ageGradient,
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
        const { archetypes, ruleMode } = get();

        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            forceUnlockedVolumeRandomizerLocks,
            archetypes,
            ruleMode,
            initialVolumeSeedLockBehavior,
          ),
        );
      },
      randomizeInstrument: () => {
        const {
          archetypes,
          locks,
          ruleMode,
          seedLockBehavior,
        } = get();

        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            locks,
            archetypes,
            ruleMode,
            seedLockBehavior,
          ),
        );
      },
      randomizeLifecycleGradient: () => {
        const { archetypes, locks } = get();

        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeLifecycleGradientPatch(
            state,
            locks,
            archetypes.lifecycleGradient,
          ),
        );
      },
      randomizeRefractoryGradient: () => {
        const { archetypes } = get();

        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeRefractoryGradientPatch(
            state,
            archetypes.refractoryGradient,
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
        const { ruleMode } = get();

        applyVolumeRuleRandomizerPatch((state) =>
          createRandomVolumeRuleForCurrentNeighborhoodPatch(
            state,
            ruleMode,
          ),
        );
      },
      randomizeRuleSection: () => {
        const { locks, ruleMode } = get();

        applyVolumeRuleRandomizerPatch((state) =>
          createRandomVolumeRulePatch(
            state,
            locks,
            ruleMode,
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
        const { archetypes, locks } = get();

        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeVisualPatch(
            state,
            locks,
            archetypes,
          ),
        );
      },
      resetRandomizerSelections: () => {
        set({
          archetypes: { ...initialVolumeRandomizerArchetypes },
          ruleMode: initialVolumeRuleRandomizerMode,
        });
      },
      resetRandomizerLocks: () => {
        set({ locks: { ...initialVolumeRandomizerLocks } });
      },
      setRandomizerArchetype: (target, archetype) => {
        set((state) => ({
          archetypes: {
            ...state.archetypes,
            [target]: archetype,
          },
        }));
      },
      setSeedLockBehavior: (seedLockBehavior) => {
        set({ seedLockBehavior });
      },
      setRuleRandomizerMode: (ruleMode) => {
        set({ ruleMode });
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
        archetypes: state.archetypes,
        locks: state.locks,
        ruleMode: state.ruleMode,
        seedLockBehavior: state.seedLockBehavior,
      }),
      merge: mergePersistedVolumeRandomizerState,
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
