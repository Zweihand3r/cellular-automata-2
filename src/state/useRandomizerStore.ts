import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createRandomInstrumentPatch } from './randomizer/instrumentRandomizer';
import {
  createRandomAgeGradientPatch,
  createRandomAgeGradientStopColorsPatch,
  createRandomTrailGradientPatch,
  createRandomTrailGradientStopColorsPatch,
  createRandomRefractoryGradientPatch,
  createRandomRefractoryGradientStopColorsPatch,
  resolveAgeGradientStyle,
  resolveTrailGradientStyle,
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
  createRandomVisualFamilyPatch,
  resolveVisualFamilyStrategy,
} from './randomizer/visualFamilyRandomizer';
import {
  applyInstrumentRandomizerPatch,
  selectIndexedLineageControlsAvailable,
  selectHasMultipleLineages,
  type InstrumentState,
  useInstrumentStore,
} from './useInstrumentStore';

export type {
  AgeGradientStyleSelection,
  TrailGradientStyleSelection,
  InstrumentRandomizerFocus,
  RefractoryLayerStyleSelection,
  VisualFamilyStrategySelection,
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
      randomizeTrailGradient: () => {
        const { locks, strategies } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomTrailGradientPatch(
            state,
            locks,
            resolveTrailGradientStyle(strategies),
          ),
        );
      },
      randomizeTrailGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomTrailGradientStopColorsPatch(state),
        );
      },
      randomizeVisualFamily: () => {
        const { locks, strategies } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVisualFamilyPatch(
            state,
            locks,
            {
              backgroundBehavior: 'preserve',
              strategy: resolveVisualFamilyStrategy(strategies),
            },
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
      version: 5,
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
