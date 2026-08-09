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
  resolveAgeGradientStyle,
  resolveDecayGradientStyle,
  resolveLifecycleGradientStyle,
  resolveRefractoryGradientStyle,
} from './randomizer/gradientRandomizer';
import { toggleLockWithDependencies } from './randomizer/lockPolicy';
import {
  forceUnlockedRandomizerLocks,
  initialRandomizerStrategies,
  initialRandomizerLocks,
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
  AgeGradientStyleSelection,
  DecayGradientStyleSelection,
  InstrumentRandomizerFocus,
  LifecycleGradientStyleSelection,
  RefractoryGradientStyleSelection,
  RandomizerActions,
  RandomizerStrategies,
  RandomizerStrategyTarget,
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
      strategies: initialRandomizerStrategies,
      seedLockBehavior: initialSeedLockBehavior,
      visualRandomizerOverride: initialVisualRandomizerOverride,
      randomizeInstrument: () => {
        const {
          strategies,
          locks,
          seedLockBehavior,
          visualRandomizerOverride,
        } = get();

        applyInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(
            state,
            locks,
            strategies,
            seedLockBehavior,
            visualRandomizerOverride,
          ),
        );
      },
      randomizeAllInstrument: () => {
        const { strategies, visualRandomizerOverride } = get();

        applyInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(
            state,
            forceUnlockedRandomizerLocks,
            strategies,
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
        const { locks, strategies, visualRandomizerOverride } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createSectionVisualPatch(
            state,
            locks,
            strategies,
            visualRandomizerOverride,
          ),
        );
      },
      randomizeRuleSection: () => {
        const { locks, strategies } = get();

        applyRuleRandomizerPatch((state) =>
          createRandomRulePatch(state, strategies.rule, {
            randomizeNeighborhood: !locks.ruleNeighborhood,
          }),
        );
      },
      randomizeRuleForCurrentNeighborhood: () => {
        const { strategies } = get();

        applyRuleRandomizerPatch((state) =>
          createRandomRulePatch(state, strategies.rule, {
            randomizeNeighborhood: false,
          }),
        );
      },
      randomizeAgeGradient: () => {
        const { locks, strategies } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientPatch(
            state,
            locks,
            resolveAgeGradientStyle(strategies),
          ),
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientStopColorsPatch(state),
        );
      },
      randomizeDecayGradient: () => {
        const { locks, strategies } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientPatch(
            state,
            locks,
            resolveDecayGradientStyle(strategies),
          ),
        );
      },
      randomizeDecayGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientStopColorsPatch(state),
        );
      },
      randomizeLifecycleGradient: () => {
        const { locks, strategies } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomLifecycleGradientPatch(
            state,
            locks,
            resolveLifecycleGradientStyle(strategies),
          ),
        );
      },
      randomizeRefractoryGradient: () => {
        const { strategies } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomRefractoryGradientPatch(
            state,
            resolveRefractoryGradientStyle(strategies),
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
        const { locks, strategies } = get();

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
            strategies.tonalGradient,
          ),
        );
      },
      setRandomizerStrategy: (target, strategy) => {
        if (target === 'instrument' && strategy !== 'any') {
          pinRuleNeighborhoodToDefault();
        }

        set((state) => ({
          strategies: {
            ...state.strategies,
            [target]: strategy,
          },
        }));
      },
      resetRandomizerStrategies: () => {
        set({
          strategies: { ...initialRandomizerStrategies },
        });
      },
      resetRandomizerLocks: () => {
        set({ locks: { ...initialRandomizerLocks } });
      },
      setSeedLockBehavior: (seedLockBehavior) => {
        set({ seedLockBehavior });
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
        strategies: state.strategies,
        seedLockBehavior: state.seedLockBehavior,
        visualRandomizerOverride: state.visualRandomizerOverride,
      }),
      merge: (persistedState, currentState) =>
        mergePersistedRandomizerState(
          persistedState,
          currentState,
          selectHasMultipleLineages(useInstrumentStore.getState()),
        ),
      // The custom merge owns legacy-shape migration and validation.
      migrate: (persistedState) => persistedState,
      onRehydrateStorage: () => (state) => {
        if (state?.strategies.instrument !== 'any') {
          pinRuleNeighborhoodToDefault();
        }
      },
      version: 2,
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
