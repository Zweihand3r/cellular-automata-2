import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import type { VisualLayerId } from '../constants/visualLayers';
import { createRandomBackgroundColor } from '../visual/backgroundColorRandomizer';
import { getInitialSessionVisualStrategy } from '../visual/initialVisualProfile';
import {
  captureResolvedVisualStyle,
  updateResolvedVisualLayerColors,
  type ResolvedVisualStyle,
} from '../visual/resolvedVisualStyle';
import { usesActiveVisualStyle } from '../visual/visualLayerRandomizerContract';
import { createRandomInstrumentPatch } from './randomizer/instrumentRandomizer';
import {
  createRandomAgeGradientPatch,
  createRandomAgeGradientStopColorsPatch,
  createRandomTrailGradientPatch,
  createRandomTrailGradientStopColorsPatch,
  createRandomRefractoryGradientPatch,
  createRandomRefractoryGradientStopColorsPatch,
} from './randomizer/gradientRandomizer';
import { toggleLockWithDependencies } from './randomizer/lockPolicy';
import {
  forceUnlockedRandomizerLocks,
  initialRandomizerStrategies,
  initialRandomizerLocks,
  initialSeedLockBehavior,
  initialVisualLayerColorLinks,
  initialVisualRandomizerOverride,
} from './randomizer/randomizerDefaults';
import { mergePersistedRandomizerState } from './randomizer/randomizerPersistence';
import {
  createRandomRulePatch,
} from './randomizer/ruleRandomizer';
import { createRandomSeedPatch } from './randomizer/seedRandomizer';
import type {
  RandomizerStrategies,
  RandomizerStore,
  VisualRandomizerOverride,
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
  AgeLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
  InstrumentRandomizerFocus,
  RefractoryLayerRandomizerStyleSelection,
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
      activeVisualStyle: createInitialActiveVisualStyle(),
      locks: initialRandomizerLocks,
      strategies: initialRandomizerStrategies,
      seedLockBehavior: initialSeedLockBehavior,
      visualLayerColorLinks: { ...initialVisualLayerColorLinks },
      visualRandomizerOverride: initialVisualRandomizerOverride,
      randomizeInstrument: () => {
        const {
          strategies,
          locks,
          seedLockBehavior,
          visualRandomizerOverride,
        } = get();
        const familyGeneration = !locks.visual && usesVisualFamilyGenerator(
          useInstrumentStore.getState(),
          visualRandomizerOverride,
        )
          ? createVisualFamilyGeneration(
              strategies,
              resolveVisualFamilyBackground(locks.backgroundColor),
            )
          : undefined;

        applyInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(
            state,
            locks,
            strategies,
            seedLockBehavior,
            visualRandomizerOverride,
            familyGeneration,
          ),
        );

        if (familyGeneration) {
          set({
            activeVisualStyle: captureCurrentResolvedVisualStyle(
              familyGeneration.strategy,
            ),
          });
        }
      },
      randomizeAllInstrument: () => {
        const { strategies, visualRandomizerOverride } = get();
        const familyGeneration = usesVisualFamilyGenerator(
          useInstrumentStore.getState(),
          visualRandomizerOverride,
        )
          ? createVisualFamilyGeneration(
              strategies,
              createRandomBackgroundColor(),
            )
          : undefined;

        applyInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(
            state,
            forceUnlockedRandomizerLocks,
            strategies,
            initialSeedLockBehavior,
            visualRandomizerOverride,
            familyGeneration,
          ),
        );

        if (familyGeneration) {
          set({
            activeVisualStyle: captureCurrentResolvedVisualStyle(
              familyGeneration.strategy,
            ),
          });
        }
      },
      randomizeSeedSection: () => {
        const { locks } = get();

        applyInstrumentRandomizerPatch('seed-randomizer', (state) =>
          createRandomSeedPatch(state, locks),
        );
      },
      randomizeVisualSection: () => {
        const { locks, strategies, visualRandomizerOverride } = get();
        const familyGeneration = usesVisualFamilyGenerator(
          useInstrumentStore.getState(),
          visualRandomizerOverride,
        )
          ? createVisualFamilyGeneration(
              strategies,
              resolveVisualFamilyBackground(locks.backgroundColor),
            )
          : undefined;

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createSectionVisualPatch(
            state,
            locks,
            strategies,
            visualRandomizerOverride,
            familyGeneration,
          ),
        );

        if (familyGeneration) {
          set({
            activeVisualStyle: captureCurrentResolvedVisualStyle(
              familyGeneration.strategy,
            ),
          });
        }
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
        const {
          activeVisualStyle,
          locks,
          strategies,
          visualLayerColorLinks,
        } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientPatch(
            state,
            locks,
            strategies.ageGradient,
            visualLayerColorLinks.age,
            activeVisualStyle,
          ),
        );

        if (
          usesActiveVisualStyle(strategies.ageGradient)
          && !visualLayerColorLinks.age
        ) {
          set({
            activeVisualStyle: updateCurrentResolvedVisualLayer(
              activeVisualStyle,
              'age',
            ),
          });
        }
      },
      randomizeAgeGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientStopColorsPatch(state),
        );
      },
      randomizeTrailGradient: () => {
        const {
          activeVisualStyle,
          locks,
          strategies,
          visualLayerColorLinks,
        } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomTrailGradientPatch(
            state,
            locks,
            strategies.trailGradient,
            visualLayerColorLinks.trails,
            activeVisualStyle,
          ),
        );

        if (
          usesActiveVisualStyle(strategies.trailGradient)
          && !visualLayerColorLinks.trails
        ) {
          set({
            activeVisualStyle: updateCurrentResolvedVisualLayer(
              activeVisualStyle,
              'trails',
            ),
          });
        }
      },
      randomizeTrailGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomTrailGradientStopColorsPatch(state),
        );
      },
      randomizeVisualFamily: () => {
        const { locks, strategies } = get();
        const familyGeneration = createVisualFamilyGeneration(
          strategies,
          useInstrumentStore.getState().backgroundColor,
        );

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVisualFamilyPatch(
            state,
            locks,
            {
              backgroundBehavior: 'preserve',
              ...familyGeneration,
            },
          ),
        );
        set({
          activeVisualStyle: captureCurrentResolvedVisualStyle(
            familyGeneration.strategy,
          ),
        });
      },
      randomizeRefractoryGradient: () => {
        const {
          activeVisualStyle,
          strategies,
          visualLayerColorLinks,
        } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomRefractoryGradientPatch(
            state,
            strategies.refractoryGradient,
            visualLayerColorLinks.refractory,
            activeVisualStyle,
          ),
        );

        if (
          usesActiveVisualStyle(strategies.refractoryGradient)
          && !visualLayerColorLinks.refractory
        ) {
          set({
            activeVisualStyle: updateCurrentResolvedVisualLayer(
              activeVisualStyle,
              'refractory',
            ),
          });
        }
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
          visualLayerColorLinks: { ...initialVisualLayerColorLinks },
        });
      },
      resetRandomizerLocks: () => {
        set({ locks: { ...initialRandomizerLocks } });
      },
      setSeedLockBehavior: (seedLockBehavior) => {
        set({ seedLockBehavior });
      },
      setVisualLayerColorLinked: (layer, linked) => {
        set((state) => ({
          visualLayerColorLinks: {
            ...state.visualLayerColorLinks,
            [layer]: linked,
          },
        }));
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
        visualLayerColorLinks: state.visualLayerColorLinks,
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
      version: 10,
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

function createVisualFamilyGeneration(
  strategies: RandomizerStrategies,
  backgroundColor: string,
) {
  return {
    backgroundColor,
    strategy: resolveVisualFamilyStrategy(strategies),
  };
}

function createInitialActiveVisualStyle() {
  return captureCurrentResolvedVisualStyle(
    getInitialSessionVisualStrategy(),
  );
}

function captureCurrentResolvedVisualStyle(
  strategy: VisualFamilyStrategyId,
) {
  const state = useInstrumentStore.getState();

  return captureResolvedVisualStyle({
    ageGradientStops: state.ageGradientStops,
    backgroundColor: state.backgroundColor,
    refractoryGradientStops: state.refractoryGradientStops,
    strategy,
    trailGradientStops: state.trailGradientStops,
  });
}

function updateCurrentResolvedVisualLayer(
  resolution: ResolvedVisualStyle,
  layer: VisualLayerId,
) {
  const state = useInstrumentStore.getState();
  const gradientStops = layer === 'age'
    ? state.ageGradientStops
    : layer === 'refractory'
      ? state.refractoryGradientStops
      : state.trailGradientStops;

  return updateResolvedVisualLayerColors(
    resolution,
    layer,
    gradientStops,
    state.backgroundColor,
  );
}

function resolveVisualFamilyBackground(backgroundLocked: boolean) {
  return backgroundLocked
    ? useInstrumentStore.getState().backgroundColor
    : createRandomBackgroundColor();
}

function usesVisualFamilyGenerator(
  state: InstrumentState,
  override: VisualRandomizerOverride,
) {
  return override !== 'lineage-tonal'
    || !selectIndexedLineageControlsAvailable(state);
}
