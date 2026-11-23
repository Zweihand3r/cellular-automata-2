import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RANDOMIZER_CONFIG } from '../constants/randomizerConfig';
import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import type { VisualLayerId } from '../constants/visualLayers';
import { createRandomBackgroundColor } from '../visual/backgroundColorRandomizer';
import type { LayerGradientRoll } from '../visual/layerGradientRandomizer';
import { rollPhaseLengthScale } from '../visual/phaseLengthScale';
import { getStartupSessionVisualStrategy } from '../visual/startupVisualProfile';
import {
  captureVisualGenerationContext,
  updateVisualGenerationLayerColors,
  type VisualGenerationContext,
} from '../visual/visualGenerationContext';
import { usesVisualGenerationContext } from '../visual/visualLayerRandomizerContract';
import {
  globalRollKeepsNeighborhood,
  pickAnyFocus,
  resolveKnownRollFocus,
} from './randomizer/focusSupport';
import { createRandomInstrumentPatch } from './randomizer/instrumentRandomizer';
import {
  createRandomAgeGradientPatch,
  createRandomAgeGradientStopColorsPatch,
  createRandomTrailGradientPatch,
  createRandomTrailGradientStopColorsPatch,
  createRandomRefractoryGradientPatch,
  createRandomRefractoryGradientStopColorsPatch,
  type LayerGradientPatch,
} from './randomizer/gradientRandomizer';
import { toggleLockWithDependencies } from './randomizer/lockPolicy';
import {
  forceUnlockedRandomizerLocks,
  initialPreferCuratedRules,
  initialRandomizerStrategies,
  initialRandomizerLocks,
  initialSeedLockBehavior,
  initialVisualLayerColorLinks,
  initialVisualRandomizerOverride,
} from './randomizer/randomizerDefaults';
import { mergePersistedRandomizerState } from './randomizer/randomizerPersistence';
import {
  createFocusRulePatch,
  createRandomRulePatch,
} from './randomizer/ruleRandomizer';
import { createFocusSeedPatch } from './randomizer/seedRandomizer';
import {
  applyModesToCellSizing,
  applyModesToSurfaceHeights,
  followGradientSizingModes,
} from './randomizer/sizingFollow';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
  RandomizerStore,
  SeedLockBehavior,
  VisualFamilyStrategySelection,
  VisualRandomizerOverride,
} from './randomizer/randomizerTypes';
import {
  createGlobalVisualPatch,
  createLineageTonalGradientPatch,
} from './randomizer/visualRandomizer';
import {
  createRandomVisualFamilyPatch,
  resolveVisualFamilyStrategy,
} from './randomizer/visualFamilyRandomizer';
import {
  applyInstrumentRandomizerPatch,
  selectIndexedLineageControlsAvailable,
  selectHasMultipleLineages,
  selectMaximumActiveRuleStateCount,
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
      visualGenerationContext: createInitialVisualGenerationContext(),
      locks: initialRandomizerLocks,
      strategies: initialRandomizerStrategies,
      preferCuratedRules: initialPreferCuratedRules,
      seedLockBehavior: initialSeedLockBehavior,
      visualLayerColorLinks: { ...initialVisualLayerColorLinks },
      visualRandomizerOverride: initialVisualRandomizerOverride,
      layerGradientRolls: { age: null, trails: null },
      lastUsedFocus: null,
      randomizeInstrument: () => {
        const { locks, seedLockBehavior } = get();

        rollInstrument(get, set, locks, seedLockBehavior);
      },
      randomizeAllInstrument: () => {
        rollInstrument(
          get,
          set,
          forceUnlockedRandomizerLocks,
          initialSeedLockBehavior,
        );
      },
      // Section rolls are global rolls limited to one section; they run
      // even when that section is locked but keep its field locks. Panel and
      // toolbar buttons roll Random and leave the last used focus as it is;
      // the Randomizer screen's buttons (InFocus) follow the Focus and record
      // the focus they use. Seed and Visual rolls keep the neighbourhood, so
      // an unsupported focus makes them use Random.
      randomizeSeedSection: () => {
        rollSeedSection(get().locks, 'random');
      },
      randomizeSeedSectionInFocus: () => {
        rollSeedSection(get().locks, takeRandomizeFocus(get, set, true, true));
      },
      randomizeVisualSection: () => {
        rollVisualSection(get, set, 'random');
      },
      randomizeVisualSectionInFocus: () => {
        rollVisualSection(get, set, takeRandomizeFocus(get, set, true, true));
      },
      randomizeRuleSection: () => {
        const { locks, preferCuratedRules } = get();

        rollRuleSection(locks, preferCuratedRules, 'random');
      },
      randomizeRuleSectionInFocus: () => {
        const { locks, preferCuratedRules } = get();
        const focus = takeRandomizeFocus(
          get,
          set,
          locks.ruleNeighborhood,
          true,
        );

        rollRuleSection(locks, preferCuratedRules, focus);
      },
      randomizeRuleForCurrentNeighborhood: () => {
        const { strategies } = get();

        applyRuleRandomizerPatch((state) =>
          createRandomRulePatch(state, strategies.rule),
        );
      },
      randomizeAgeGradient: () => {
        const {
          visualGenerationContext,
          locks,
          strategies,
          visualLayerColorLinks,
        } = get();

        applyLayerGradientRoll(get, set, 'age', (state) =>
          createRandomAgeGradientPatch(
            state,
            locks,
            strategies.ageGradient,
            visualLayerColorLinks.age,
            visualGenerationContext,
            '2d',
            rollPhaseLengthScale(state.gridMetrics),
          ),
        );

        updateGeneratedLayerContext(
          set,
          visualGenerationContext,
          'age',
          strategies.ageGradient,
          visualLayerColorLinks.age,
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createRandomAgeGradientStopColorsPatch(state),
        );
      },
      randomizeTrailGradient: () => {
        const {
          visualGenerationContext,
          locks,
          strategies,
          visualLayerColorLinks,
        } = get();

        applyLayerGradientRoll(get, set, 'trails', (state) =>
          createRandomTrailGradientPatch(
            state,
            locks,
            strategies.trailGradient,
            visualLayerColorLinks.trails,
            visualGenerationContext,
            '2d',
            rollPhaseLengthScale(state.gridMetrics),
          ),
        );

        updateGeneratedLayerContext(
          set,
          visualGenerationContext,
          'trails',
          strategies.trailGradient,
          visualLayerColorLinks.trails,
        );
      },
      randomizeTrailGradientStopColors: () => {
        applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createRandomTrailGradientStopColorsPatch(state),
        );
      },
      randomizeVisualFamily: () => {
        const { locks, strategies } = get();
        const familyGeneration = createVisualFamilyGeneration(
          strategies.visualFamily,
          useInstrumentStore.getState().backgroundColor,
          'random',
        );

        applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createRandomVisualFamilyPatch(
            state,
            locks,
            {
              instrumentId: '2d',
              backgroundBehavior: 'preserve',
              ...familyGeneration,
              stateCount: selectMaximumActiveRuleStateCount(state),
              lengthScale: rollPhaseLengthScale(state.gridMetrics),
            },
          ),
        );
        set({
          visualGenerationContext: captureCurrentVisualGenerationContext(
            familyGeneration.strategy,
          ),
        });
      },
      randomizeRefractoryGradient: () => {
        const {
          visualGenerationContext,
          strategies,
          visualLayerColorLinks,
        } = get();

        applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createRandomRefractoryGradientPatch(
            state,
            selectMaximumActiveRuleStateCount(state),
            strategies.refractoryGradient,
            visualLayerColorLinks.refractory,
            visualGenerationContext,
            '2d',
          ),
        );

        updateGeneratedLayerContext(
          set,
          visualGenerationContext,
          'refractory',
          strategies.refractoryGradient,
          visualLayerColorLinks.refractory,
        );
      },
      randomizeRefractoryGradientStopColors: () => {
        applyVisualRandomizerPatch(
          get().locks,
          'visual-randomizer',
          (state) => createRandomRefractoryGradientStopColorsPatch(
            state,
            selectMaximumActiveRuleStateCount(state),
            '2d',
          ),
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

        applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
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
      resetRandomizerLocks: () => {
        set({ locks: { ...initialRandomizerLocks } });
      },
      setPreferCuratedRules: (preferCuratedRules) => {
        set({ preferCuratedRules });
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
        preferCuratedRules: state.preferCuratedRules,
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
      // Version mismatches reuse current fields only after the custom merge
      // validates them; no legacy aliases are translated here.
      migrate: (persistedState) => persistedState,
      version: 11,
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

// Visual rolls carry cell sizing (while it is on) and 2.5D heights with
// the gradients they change (sizingFollow.ts), unless those are locked.
// Force Randomize passes its unlocked locks.
function applyVisualRandomizerPatch(
  locks: RandomizerLocks,
  source: Parameters<typeof applyInstrumentRandomizerPatch>[0],
  createPatch: (state: InstrumentState) => Partial<InstrumentState>,
) {
  applyInstrumentRandomizerPatch(source, (state) => {
    const patch = createPatch(state);

    return { ...patch, ...createSizingFollowPatch(state, patch, locks) };
  });
}

// Applies an Age or Trails style shuffle and records what it rolled.
function applyLayerGradientRoll(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  layer: 'age' | 'trails',
  createLayerPatch: (state: InstrumentState) => LayerGradientPatch,
) {
  let roll: LayerGradientRoll | null = null;

  applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) => {
    const result = createLayerPatch(state);

    roll = result.roll;
    return result.patch;
  });
  set({
    layerGradientRolls: { ...get().layerGradientRolls, [layer]: roll },
  });
}

function createSizingFollowPatch(
  state: InstrumentState,
  patch: Partial<InstrumentState>,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const followsCellSizing = state.cellSizingEnabled && !locks.cellSizing;

  if (!followsCellSizing && locks.surfaceHeights) {
    return {};
  }

  const modes = followGradientSizingModes(state, { ...state, ...patch });

  if (Object.keys(modes).length === 0) {
    return {};
  }

  return {
    ...(followsCellSizing
      ? { cellSizing: applyModesToCellSizing(state.cellSizing, modes) }
      : {}),
    ...(!locks.surfaceHeights
      ? { surfaceHeights: applyModesToSurfaceHeights(state.surfaceHeights, modes) }
      : {}),
  };
}

function applyRuleRandomizerPatch(
  createPatch: (state: InstrumentState) => Partial<InstrumentState>,
) {
  const patch = createPatch(useInstrumentStore.getState());

  if (Object.keys(patch).length === 0) {
    return;
  }

  applyInstrumentRandomizerPatch('rule-randomizer', () => patch);
}

// Global and section rolls pass 'any' with the Focus; Visual style shuffles
// pass the selector with Random, whose weights serve their 'any'.
function createVisualFamilyGeneration(
  selection: VisualFamilyStrategySelection,
  backgroundColor: string,
  focus: InstrumentRandomizerFocus,
) {
  return {
    backgroundColor,
    strategy: resolveVisualFamilyStrategy(
      selection,
      RANDOMIZER_CONFIG['2d'].visual.familyStrategyWeights[focus],
    ),
  };
}

// The focus a Randomize action uses, recorded as the last used one. A chosen
// focus falls back to Random in a kept neighbourhood it does not support.
// Any picks a focus on each full Randomize; the Randomizer screen's Rule,
// Seed, and Visual buttons reuse the last used focus while that still
// supports the neighbourhood they keep, so their sections stay coherent with
// the rest of the instrument.
function takeRandomizeFocus(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  keepsNeighborhood: boolean,
  reuseLastUsedFocus: boolean,
): InstrumentRandomizerFocus {
  const { lastUsedFocus, strategies } = get();
  const mask = useInstrumentStore.getState().ruleNeighborhoodMask;
  const focus = resolveKnownRollFocus(
    strategies.instrument,
    reuseLastUsedFocus ? lastUsedFocus : null,
    mask,
    keepsNeighborhood,
  ) ?? pickAnyFocus(mask, keepsNeighborhood);

  set({ lastUsedFocus: focus });

  return focus;
}

// A full Randomize. Force Randomize passes every lock off and the default
// seed lock behaviour, so it frees the neighbourhood and rolls every section.
function rollInstrument(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  locks: RandomizerLocks,
  seedLockBehavior: SeedLockBehavior,
) {
  const { preferCuratedRules, visualRandomizerOverride } = get();
  const focus = takeRandomizeFocus(
    get,
    set,
    globalRollKeepsNeighborhood(locks),
    false,
  );
  const familyGeneration = !locks.visual && usesVisualFamilyGenerator(
    useInstrumentStore.getState(),
    visualRandomizerOverride,
  )
    ? createVisualFamilyGeneration(
        'any',
        resolveVisualFamilyBackground(locks.backgroundColor),
        focus,
      )
    : undefined;

  applyVisualRandomizerPatch(locks, 'instrument-randomizer', (state) =>
    createRandomInstrumentPatch(
      state,
      locks,
      focus,
      preferCuratedRules,
      seedLockBehavior,
      visualRandomizerOverride,
      familyGeneration,
    ),
  );

  if (familyGeneration) {
    set({
      visualGenerationContext: captureCurrentVisualGenerationContext(
        familyGeneration.strategy,
      ),
    });
  }
}

function rollSeedSection(
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
) {
  applyInstrumentRandomizerPatch('seed-randomizer', (state) =>
    createFocusSeedPatch(state, locks, focus),
  );
}

function rollVisualSection(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  focus: InstrumentRandomizerFocus,
) {
  const { locks, visualRandomizerOverride } = get();
  const familyGeneration = usesVisualFamilyGenerator(
    useInstrumentStore.getState(),
    visualRandomizerOverride,
  )
    ? createVisualFamilyGeneration(
        'any',
        resolveVisualFamilyBackground(locks.backgroundColor),
        focus,
      )
    : undefined;

  applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
    createGlobalVisualPatch(
      state,
      locks,
      focus,
      visualRandomizerOverride,
      familyGeneration,
    ),
  );

  if (familyGeneration) {
    set({
      visualGenerationContext: captureCurrentVisualGenerationContext(
        familyGeneration.strategy,
      ),
    });
  }
}

function rollRuleSection(
  locks: RandomizerLocks,
  preferCuratedRules: boolean,
  focus: InstrumentRandomizerFocus,
) {
  applyRuleRandomizerPatch((state) =>
    createFocusRulePatch(state, {
      focus,
      preferCuratedRules,
      randomizeNeighborhood: !locks.ruleNeighborhood,
    }),
  );
}

function createInitialVisualGenerationContext() {
  return captureCurrentVisualGenerationContext(
    getStartupSessionVisualStrategy(),
  );
}

function captureCurrentVisualGenerationContext(
  familyStrategy: VisualFamilyStrategyId,
) {
  const state = useInstrumentStore.getState();

  return captureVisualGenerationContext({
    ageGradientStops: state.ageGradientStops,
    backgroundColor: state.backgroundColor,
    refractoryGradientStops: state.refractoryGradientStops,
    familyStrategy,
    trailGradientStops: state.trailGradientStops,
  });
}

function updateCurrentVisualGenerationLayer(
  generationContext: VisualGenerationContext,
  layer: VisualLayerId,
) {
  const state = useInstrumentStore.getState();
  const gradientStops = layer === 'age'
    ? state.ageGradientStops
    : layer === 'refractory'
      ? state.refractoryGradientStops
      : state.trailGradientStops;

  return updateVisualGenerationLayerColors(
    generationContext,
    layer,
    gradientStops,
    state.backgroundColor,
  );
}

// A generated style records the colours it drew so the next roll varies from
// them; linked colours follow the visual style instead.
function updateGeneratedLayerContext(
  set: (partial: Partial<RandomizerStore>) => void,
  context: VisualGenerationContext,
  layer: VisualLayerId,
  strategy: string,
  colorsLinked: boolean,
) {
  if (!usesVisualGenerationContext(strategy) || colorsLinked) {
    return;
  }

  set({
    visualGenerationContext: updateCurrentVisualGenerationLayer(context, layer),
  });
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
