import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  applyVolumeInstrumentRandomizerPatch,
} from './useVolumeInstrumentStore';
import {
  forceUnlockedVolumeRandomizerLocks,
  initialVolumeRandomizerArchetypes,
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

export const useVolumeRandomizerStore =
create<VolumeRandomizerStore>()(
  persist(
    (set, get) => ({
      archetypes: { ...initialVolumeRandomizerArchetypes },
      locks: { ...initialVolumeRandomizerLocks },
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
        const { archetypes } = get();

        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            forceUnlockedVolumeRandomizerLocks,
            archetypes,
            initialVolumeSeedLockBehavior,
          ),
        );
      },
      randomizeInstrument: () => {
        const {
          archetypes,
          locks,
          seedLockBehavior,
        } = get();

        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            locks,
            archetypes,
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
        const { archetypes } = get();

        applyVolumeInstrumentRandomizerPatch('rule-randomizer', (state) =>
          createRandomVolumeRuleForCurrentNeighborhoodPatch(
            state,
            archetypes.rule,
          ),
        );
      },
      randomizeRuleSection: () => {
        const { archetypes, locks } = get();

        applyVolumeInstrumentRandomizerPatch('rule-randomizer', (state) =>
          createRandomVolumeRulePatch(
            state,
            locks,
            archetypes.rule,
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
      resetRandomizerArchetypes: () => {
        set({
          archetypes: { ...initialVolumeRandomizerArchetypes },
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
        seedLockBehavior: state.seedLockBehavior,
      }),
      merge: mergePersistedVolumeRandomizerState,
    },
  ),
);
