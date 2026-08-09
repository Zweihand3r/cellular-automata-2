import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_RULE_NEIGHBORHOOD } from '../simulation/rules/ruleNeighborhood';
import { createRandomInstrumentPatch } from './randomizer/instrumentRandomizer';
import {
  createRandomAgeGradientPatch,
  createRandomAgeGradientStopColorsPatch,
  createRandomDecayGradientPatch,
  createRandomDecayGradientStopColorsPatch,
  createRandomLifecycleGradientPatch,
  createRandomRefractoryGradientPatch,
  createRandomRefractoryGradientStopColorsPatch,
  resolveAgeArchetype,
  resolveDecayArchetype,
  resolveLifecycleArchetype,
  resolveRefractoryArchetype,
} from './randomizer/gradientRandomizer';
import { toggleLockWithDependencies } from './randomizer/lockPolicy';
import {
  forceUnlockedRandomizerLocks,
  initialRandomizerArchetypes,
  initialRandomizerLocks,
  initialRuleRandomizerMode,
  initialSeedLockBehavior,
  initialVisualRandomizerOverride,
} from './randomizer/randomizerDefaults';
import { mergePersistedRandomizerState } from './randomizer/randomizerPersistence';
import {
  createRandomRulePatch,
} from './randomizer/ruleRandomizer';
import { createRandomSeedPatch } from './randomizer/seedRandomizer';
import type {
  RandomizerStore,
} from './randomizer/randomizerTypes';
import {
  createLineageTonalGradientPatch,
  createSectionVisualPatch,
} from './randomizer/visualRandomizer';
import {
  applyInstrumentRandomizerPatch,
  selectIndexedLineageControlsAvailable,
  selectHasMultipleLineages,
  type InstrumentState,
  useInstrumentStore,
} from './useInstrumentStore';

export type {
  AgeGradientArchetypeSelection,
  DecayGradientArchetypeSelection,
  InstrumentArchetypeSelection,
  LifecycleGradientArchetypeSelection,
  RefractoryGradientArchetypeSelection,
  RandomizerActions,
  RandomizerArchetypes,
  RandomizerArchetypeTarget,
  RandomizerLocks,
  RandomizerLockSection,
  RandomizerState,
  RandomizerStore,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizer/randomizerTypes';
export type {
  RuleRandomizerMode,
} from '../simulation/rules/ruleRandomizerContract';

export const useRandomizerStore = create<RandomizerStore>()(
  persist(
    (set, get) => ({
      locks: initialRandomizerLocks,
      archetypes: initialRandomizerArchetypes,
      ruleMode: initialRuleRandomizerMode,
      seedLockBehavior: initialSeedLockBehavior,
      visualRandomizerOverride: initialVisualRandomizerOverride,
      randomizeInstrument: () => {
        const {
          archetypes,
          locks,
          ruleMode,
          seedLockBehavior,
          visualRandomizerOverride,
        } = get();

        applyInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(
            state,
            locks,
            archetypes,
            ruleMode,
            seedLockBehavior,
            visualRandomizerOverride,
          ),
        );
      },
      randomizeAllInstrument: () => {
        const { archetypes, ruleMode, visualRandomizerOverride } = get();

        applyInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(
            state,
            forceUnlockedRandomizerLocks,
            archetypes,
            ruleMode,
            initialSeedLockBehavior,
            visualRandomizerOverride,
          ),
        );
      },
      randomizeSeedSection: () => {
        const { locks } = get();

        applyInstrumentRandomizerPatch('seed-randomizer', (state) =>
          createRandomSeedPatch(state, locks),
        );
      },
      randomizeVisualSection: () => {
        const { archetypes, locks, visualRandomizerOverride } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createSectionVisualPatch(
            state,
            locks,
            archetypes,
            visualRandomizerOverride,
          ),
        );
      },
      randomizeRuleSection: () => {
        const { locks, ruleMode } = get();

        applyRuleRandomizerPatch((state) =>
          createRandomRulePatch(state, ruleMode, {
            randomizeNeighborhood: !locks.ruleNeighborhood,
          }),
        );
      },
      randomizeRuleForCurrentNeighborhood: () => {
        const { ruleMode } = get();

        applyRuleRandomizerPatch((state) =>
          createRandomRulePatch(state, ruleMode, {
            randomizeNeighborhood: false,
          }),
        );
      },
      randomizeAgeGradient: () => {
        const { archetypes, locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientPatch(
            state,
            locks,
            resolveAgeArchetype(archetypes),
          ),
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientStopColorsPatch(state),
        );
      },
      randomizeDecayGradient: () => {
        const { archetypes, locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientPatch(
            state,
            locks,
            resolveDecayArchetype(archetypes),
          ),
        );
      },
      randomizeDecayGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientStopColorsPatch(state),
        );
      },
      randomizeLifecycleGradient: () => {
        const { archetypes, locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomLifecycleGradientPatch(
            state,
            locks,
            resolveLifecycleArchetype(archetypes),
          ),
        );
      },
      randomizeRefractoryGradient: () => {
        const { archetypes } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomRefractoryGradientPatch(
            state,
            resolveRefractoryArchetype(archetypes),
          ),
        );
      },
      randomizeRefractoryGradientStopColors: () => {
        applyInstrumentRandomizerPatch(
          'visual-randomizer',
          createRandomRefractoryGradientStopColorsPatch,
        );
      },
      generateLineageTonalGradient: () => {
        const { archetypes, locks } = get();

        if (
          !selectIndexedLineageControlsAvailable(
            useInstrumentStore.getState(),
          )
        ) {
          return;
        }

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createLineageTonalGradientPatch(
            state,
            locks,
            archetypes.tonalGradient,
          ),
        );
      },
      setRandomizerArchetype: (target, archetype) => {
        if (target === 'instrument' && archetype !== 'any') {
          pinRuleNeighborhoodToDefault();
        }

        set((state) => ({
          archetypes: {
            ...state.archetypes,
            [target]: archetype,
          },
        }));
      },
      resetRandomizerSelections: () => {
        set({
          archetypes: { ...initialRandomizerArchetypes },
          ruleMode: initialRuleRandomizerMode,
        });
      },
      resetRandomizerLocks: () => {
        set({ locks: { ...initialRandomizerLocks } });
      },
      setSeedLockBehavior: (seedLockBehavior) => {
        set({ seedLockBehavior });
      },
      setRuleRandomizerMode: (ruleMode) => {
        set({ ruleMode });
      },
      setVisualRandomizerOverride: (visualRandomizerOverride) => {
        set({
          visualRandomizerOverride:
            visualRandomizerOverride === 'lineage-tonal' &&
            !selectIndexedLineageControlsAvailable(
              useInstrumentStore.getState(),
            )
              ? 'none'
              : visualRandomizerOverride,
        });
      },
      toggleRandomizerLock: (section) => {
        set((state) => ({
          locks: toggleLockWithDependencies(state.locks, section),
        }));
      },
    }),
    {
      name: 'ca2-randomizer-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        locks: state.locks,
        archetypes: state.archetypes,
        ruleMode: state.ruleMode,
        seedLockBehavior: state.seedLockBehavior,
        visualRandomizerOverride: state.visualRandomizerOverride,
      }),
      merge: (persistedState, currentState) =>
        mergePersistedRandomizerState(
          persistedState,
          currentState,
          selectHasMultipleLineages(useInstrumentStore.getState()),
        ),
      onRehydrateStorage: () => (state) => {
        if (state?.archetypes.instrument !== 'any') {
          pinRuleNeighborhoodToDefault();
        }
      },
    },
  ),
);

useInstrumentStore.subscribe((state) => {
  if (
    selectHasMultipleLineages(state) ||
    useRandomizerStore.getState().visualRandomizerOverride === 'none'
  ) {
    return;
  }

  useRandomizerStore.setState({
    visualRandomizerOverride: initialVisualRandomizerOverride,
  });
});

function applyRuleRandomizerPatch(
  createPatch: (state: InstrumentState) => Partial<InstrumentState>,
) {
  const patch = createPatch(useInstrumentStore.getState());

  if (Object.keys(patch).length === 0) {
    return;
  }

  applyInstrumentRandomizerPatch('rule-randomizer', () => patch);
}

function pinRuleNeighborhoodToDefault() {
  const { ruleNeighborhood, setRuleNeighborhood } = useInstrumentStore.getState();

  if (ruleNeighborhood !== DEFAULT_RULE_NEIGHBORHOOD) {
    setRuleNeighborhood(DEFAULT_RULE_NEIGHBORHOOD);
  }
}
