import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { applyVolumeInstrumentPatch } from './useVolumeInstrumentStore';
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
  createRandomVolumeLineagePatch,
} from './volumeRandomizer/volumeLineageRandomizer';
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
  createRandomVolumeSettingsPatch,
} from './volumeRandomizer/volumeSettingsRandomizer';
import {
  createRandomVolumeAgeGradientStopColorsPatch,
  createRandomVolumeVisualPatch,
} from './volumeRandomizer/volumeVisualRandomizer';

export type {
  VolumeAgeGradientArchetypeSelection,
  VolumeInstrumentArchetypeSelection,
  VolumeRandomizerActions,
  VolumeRandomizerArchetypes,
  VolumeRandomizerArchetypeTarget,
  VolumeRandomizerLocks,
  VolumeRandomizerLockSection,
  VolumeRandomizerState,
  VolumeRandomizerStore,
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

        applyVolumeInstrumentPatch((state) =>
          createRandomVolumeVisualPatch(
            state,
            {
              ...locks,
              backgroundColor: true,
              colorMode: true,
            },
            archetypes.ageGradient,
          ),
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyVolumeInstrumentPatch(
          createRandomVolumeAgeGradientStopColorsPatch,
        );
      },
      randomizeAllInstrument: () => {
        const { archetypes } = get();

        applyVolumeInstrumentPatch((state) =>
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

        applyVolumeInstrumentPatch((state) =>
          createRandomVolumeInstrumentPatch(
            state,
            locks,
            archetypes,
            seedLockBehavior,
          ),
        );
      },
      randomizeLineageSection: () => {
        const { archetypes } = get();

        applyVolumeInstrumentPatch((state) =>
          createRandomVolumeLineagePatch(
            state,
            archetypes.instrument,
          ),
        );
      },
      randomizeRuleForCurrentNeighborhood: () => {
        const { archetypes } = get();

        applyVolumeInstrumentPatch((state) =>
          createRandomVolumeRuleForCurrentNeighborhoodPatch(
            state,
            archetypes.rule,
          ),
        );
      },
      randomizeRuleSection: () => {
        const { archetypes, locks } = get();

        applyVolumeInstrumentPatch((state) =>
          createRandomVolumeRulePatch(
            state,
            locks,
            archetypes.rule,
          ),
        );
      },
      randomizeSeedSection: () => {
        const { archetypes, locks } = get();

        applyVolumeInstrumentPatch((state) =>
          createRandomVolumeSeedPatch(
            state,
            locks,
            archetypes.instrument,
          ),
        );
      },
      randomizeVisualSection: () => {
        const { archetypes, locks } = get();

        applyVolumeInstrumentPatch((state) =>
          createRandomVolumeVisualPatch(
            state,
            locks,
            archetypes.ageGradient,
            archetypes.instrument,
          ),
        );
      },
      randomizeVolumeSection: () => {
        const { archetypes, locks } = get();

        applyVolumeInstrumentPatch((state) =>
          createRandomVolumeSettingsPatch(
            state,
            locks,
            archetypes.instrument,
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
