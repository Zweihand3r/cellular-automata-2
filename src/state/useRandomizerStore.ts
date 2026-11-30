import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RANDOMIZER_CONFIG } from '../constants/randomizerConfig';
import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import { createRandomBackgroundColor } from '../visual/backgroundColorRandomizer';
import type { LayerGradientRoll } from '../visual/layerGradientRandomizer';
import { createPaletteEditor } from '../visual/paletteRecolor';
import {
  deriveLayerPalette,
  type KeptPalette,
  type LayerPalette,
  type VisualPalette,
} from '../visual/visualRecipePalette';
import { rollPhaseLengthScale } from '../visual/phaseLengthScale';
import { getStartupSessionVisualStrategy } from '../visual/startupVisualProfile';
import type { Weights } from '../utilities/randomUtils';
import {
  createTonalVisualPlan,
  type TonalGradientStyleSelection,
  type TonalVisualPlan,
} from '../visual/tonalGradientGenerator';
import {
  captureVisualGenerationContext,
  updateVisualGenerationLayerPalette,
  type VisualGenerationContext,
} from '../visual/visualGenerationContext';
import {
  globalRollKeepsNeighborhood,
  isFocusSupportedInNeighborhood,
  pickAnyFocus,
  resolveKnownRollFocus,
} from './randomizer/focusSupport';
import {
  filterRecipeWeights,
  getFocusPresetSettings,
  getFocusVisualWeights,
  getKeptInsideRecipeFilter,
  getMandalaShape,
  getRegionPairing,
  getRegionAExcludedPresetIds,
  getRegionBExcludedPresetIds,
  getRegionRuleRoles,
  getRiversLavaPresetSettings,
  inferRegionPairing,
  pickRegionPairing,
} from './randomizer/regionPairings';
import type {
  RegionPairingId,
  RegionPairingSelection,
} from './randomizer/randomizerStrategyTypes';
import { createRandomInstrumentPatch } from './randomizer/instrumentRandomizer';
import { cancelPendingPatternPayload } from './patternPayloadActions';
import {
  createRandomAgeGradientPatch,
  createRandomAgeGradientStopColorsPatch,
  createRandomTrailGradientPatch,
  createRandomTrailGradientStopColorsPatch,
  createRandomRefractoryGradientPatch,
  createRandomRefractoryGradientStopColorsPatch,
  isLayerPaletteLocked,
  type LayerGradientPatch,
} from './randomizer/gradientRandomizer';
import { toggleLockWithDependencies } from './randomizer/lockPolicy';
import {
  forceUnlockedRandomizerLocks,
  initialPreferCuratedRules,
  initialRandomizerStrategies,
  initialRandomizerLocks,
  initialSeedLockBehavior,
  initialVisualRandomizerOverride,
} from './randomizer/randomizerDefaults';
import { mergePersistedRandomizerState } from './randomizer/randomizerPersistence';
import {
  createFocusRegionBRulePatch,
  createFocusRulePatch,
  createOppositeRegionBRulePatch,
  createRandomRulePatch,
} from './randomizer/ruleRandomizer';
import {
  createFocusSeedPatch,
  createSeedAgeStampRampPatch,
} from './randomizer/seedRandomizer';
import {
  canRollSpecimens,
  chooseSpecimen,
  getCurrentSpecimenId,
  preloadSpecimenPatterns,
  type SpecimenRollKind,
} from './randomizer/specimenRandomizer';
import type {
  SpecimenId,
  SpecimenSelection,
} from '../constants/specimens';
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
  createGlobalVisualFamilyPlan,
  createVisualFamilyGenerationPlan,
  getKeptPalette,
  resolveVisualFamilyStrategy,
} from './randomizer/visualFamilyRandomizer';
import type { VisualPreset } from '../constants/visualFamilyPresets';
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

// Palette swatch edits recolor the gradients from where each edit began.
const paletteEditor = createPaletteEditor();

export const useRandomizerStore = create<RandomizerStore>()(
  persist(
    (set, get) => ({
      visualGenerationContext: createInitialVisualGenerationContext(),
      locks: initialRandomizerLocks,
      strategies: initialRandomizerStrategies,
      preferCuratedRules: initialPreferCuratedRules,
      seedLockBehavior: initialSeedLockBehavior,
      visualRandomizerOverride: initialVisualRandomizerOverride,
      layerGradientRolls: { age: null, trails: null },
      lastUsedFocus: null,
      lastUsedRegionPairing: null,
      lastUsedSpecimen: null,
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
        const { locks } = get();

        rollSeedSection(
          locks,
          takeRandomizeFocus(get, set, locks, 'seed', true, true),
        );
      },
      randomizeVisualSection: () => {
        rollVisualSection(get, set, 'random');
      },
      randomizeVisualSectionInFocus: () => {
        rollVisualSection(
          get,
          set,
          takeRandomizeFocus(get, set, get().locks, 'visual', true, true),
        );
      },
      randomizeRuleSection: () => {
        const { locks, preferCuratedRules } = get();

        rollRuleSection(locks, preferCuratedRules, 'random');
      },
      // A local Regions action: it switches regions on for good, unlike a
      // full Regions-focus roll's temporary regions.
      randomizeRegionPairing: () => {
        const instrument = useInstrumentStore.getState();

        // Switches regions on (or keeps temporary ones) before the roll, so
        // the roll finds them on and leaves them on.
        if (!instrument.ruleSplit.enabled || instrument.ruleSplitTemporarilyEnabled) {
          instrument.setRuleSplitEnabled(true);
        }

        const { locks, seedLockBehavior, strategies } = get();

        rollInstrument(get, set, locks, seedLockBehavior, strategies.regionPairing);
      },
      // Rolls the whole board as one specimen (or any), respecting locks; a
      // board that cannot stage it (regions on, a kept rule or seed it does
      // not suit, a grid too small) uses Random, as the focus does.
      randomizeSpecimen: () => {
        const { locks, seedLockBehavior, strategies } = get();

        rollInstrument(
          get,
          set,
          locks,
          seedLockBehavior,
          undefined,
          strategies.specimen,
        );
      },
      randomizeRuleSectionInFocus: () => {
        const { locks, preferCuratedRules } = get();
        const focus = takeRandomizeFocus(
          get,
          set,
          locks,
          'rule',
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
        const { visualGenerationContext, locks, strategies } = get();
        const palette = applyLayerGradientRoll(get, set, 'age', (state) =>
          createRandomAgeGradientPatch(
            state,
            locks,
            strategies.ageGradient,
            visualGenerationContext,
            '2d',
            rollPhaseLengthScale(state.gridMetrics),
          ),
        );

        updateGeneratedLayerContext(set, visualGenerationContext, 'age', palette);
      },
      randomizeAgeGradientStopColors: () => {
        applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createRandomAgeGradientStopColorsPatch(state),
        );
        followStopColorShuffle(get, set, 'age');
      },
      randomizeTrailGradient: () => {
        const { visualGenerationContext, locks, strategies } = get();
        const palette = applyLayerGradientRoll(get, set, 'trails', (state) =>
          createRandomTrailGradientPatch(
            state,
            locks,
            strategies.trailGradient,
            visualGenerationContext,
            '2d',
            rollPhaseLengthScale(state.gridMetrics),
          ),
        );

        updateGeneratedLayerContext(set, visualGenerationContext, 'trails', palette);
      },
      randomizeTrailGradientStopColors: () => {
        applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createRandomTrailGradientStopColorsPatch(state),
        );
        followStopColorShuffle(get, set, 'trails');
      },
      randomizeVisualFamily: () => {
        const { locks, strategies } = get();
        const familyGeneration = createRecipeShuffleGeneration(
          strategies.visualFamily,
          useInstrumentStore.getState().backgroundColor,
          getKeptPalette(locks, get().visualGenerationContext.palette),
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
            familyGeneration.palette,
          ),
        });
      },
      randomizeRefractoryGradient: () => {
        const { visualGenerationContext, locks, strategies } = get();

        applyVisualRandomizerPatch(locks, 'visual-randomizer', (state) =>
          createRandomRefractoryGradientPatch(
            state,
            selectMaximumActiveRuleStateCount(state),
            strategies.refractoryGradient,
            visualGenerationContext,
            '2d',
          ),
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

        const tonalGeneration = createTonalGeneration(
          locks,
          strategies.tonalGradient,
          RANDOMIZER_CONFIG['2d'].visual.recipeShuffleWeights,
        );

        applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createLineageTonalGradientPatch(state, locks, tonalGeneration),
        );
        captureTonalContext(get, set, tonalGeneration);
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
      setPaletteColor: (layer, index, color) => {
        const { visualGenerationContext } = get();
        const state = useInstrumentStore.getState();
        const edit = paletteEditor.apply({
          backgroundColor: state.backgroundColor,
          color,
          gradients: {
            age: state.ageGradientStops,
            refractory: state.refractoryGradientStops,
            trails: state.trailGradientStops,
          },
          palette: visualGenerationContext.palette,
          slot: { layer, index },
        });

        useInstrumentStore.setState({
          ageGradientStops: edit.gradients.age,
          refractoryGradientStops: edit.gradients.refractory,
          trailGradientStops: edit.gradients.trails,
        });
        set({
          visualGenerationContext: {
            ...visualGenerationContext,
            palette: edit.palette,
          },
        });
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

// Specimens rolls pick only from loaded payloads, so its few picks load now.
preloadSpecimenPatterns();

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

// Applies an Age or Trails shuffle and records what a style shuffle rolled.
// Returns the layer's new swatches for the generation context (null when its
// palette is locked).
function applyLayerGradientRoll(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  layer: 'age' | 'trails',
  createLayerPatch: (state: InstrumentState) => LayerGradientPatch,
): LayerPalette | null {
  let roll: LayerGradientRoll | null = null;
  let palette: LayerPalette | null = null;

  applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) => {
    const result = createLayerPatch(state);

    roll = result.roll;
    palette = result.palette;
    return result.patch;
  });
  set({
    layerGradientRolls: { ...get().layerGradientRolls, [layer]: roll },
  });

  return palette;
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

// Recipe shuffles pass the selector and use the even shuffle weights for
// 'any'. Locked layers' palettes carry over.
function createRecipeShuffleGeneration(
  selection: VisualFamilyStrategySelection,
  backgroundColor: string,
  keptPalette: KeptPalette,
) {
  return createVisualFamilyGenerationPlan(
    resolveVisualFamilyStrategy(
      selection,
      RANDOMIZER_CONFIG['2d'].visual.recipeShuffleWeights,
    ),
    backgroundColor,
    keptPalette,
  );
}

// Global and section rolls use the Focus's recipe weights, and now and then
// one of its presets. Locked layers' palettes carry over.
// Regions rolls use their pairing's recipes, limited to `recipeFilter` when
// the roll keeps a Region A rule that needs them (a boiling Corona sun,
// Rivers' lava; regionPairings.ts). Rivers rolls that can grow lava (Region
// A's rule free, `insideRuleFree`, or kept lava) roll its lava presets.
function createGlobalVisualGeneration(
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
  palette: VisualPalette,
  recipeFilter: readonly VisualFamilyStrategyId[] | undefined,
  pairing: RegionPairingId,
  insideRuleFree: boolean,
  specimenId?: SpecimenId,
) {
  const recipeWeights = getFocusVisualWeights(
    focus,
    pairing,
    specimenId,
  ).familyStrategyWeights;
  const riversLava = focus === 'regions'
    && pairing === 'rivers'
    && (insideRuleFree || recipeFilter !== undefined);

  return createGlobalVisualFamilyPlan({
    backgroundColor: resolveVisualFamilyBackground(locks.backgroundColor),
    backgroundLocked: locks.backgroundColor,
    keptPalette: getKeptPalette(locks, palette),
    ...getFocusPresetSettings(focus, pairing, specimenId),
    ...(riversLava ? getRiversLavaPresetSettings() : {}),
    recipeWeights: focus === 'regions' && recipeFilter
      ? filterRecipeWeights(recipeWeights, recipeFilter)
      : recipeWeights,
  });
}

// The focus a Randomize action uses, recorded as the last used one. A chosen
// focus falls back to Random in a kept neighbourhood it does not support, or
// (Specimens) on a board this kind of roll cannot stage it on.
// Any picks a focus on each full Randomize; the Randomizer screen's Rule,
// Seed, and Visual buttons reuse the last used focus while that still
// supports the neighbourhood they keep, so their sections stay coherent with
// the rest of the instrument.
function takeRandomizeFocus(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  locks: RandomizerLocks,
  kind: SpecimenRollKind,
  keepsNeighborhood: boolean,
  reuseLastUsedFocus: boolean,
): InstrumentRandomizerFocus {
  const { lastUsedFocus, strategies } = get();
  const instrument = useInstrumentStore.getState();
  const mask = instrument.ruleNeighborhoodMask;
  const canRoll = (focus: InstrumentRandomizerFocus) =>
    focus !== 'specimens' || canRollSpecimens(instrument, locks, kind);
  const focus = resolveKnownRollFocus(
    strategies.instrument,
    reuseLastUsedFocus ? lastUsedFocus : null,
    mask,
    keepsNeighborhood,
    canRoll,
  ) ?? pickAnyFocus(
    mask,
    keepsNeighborhood,
    instrument.ruleSplit.enabled && !instrument.ruleSplitTemporarilyEnabled,
    canRoll,
  );

  set({ lastUsedFocus: focus });

  return focus;
}

// A full Randomize. Force Randomize passes every lock off and the default
// seed lock behaviour, so it frees the neighbourhood and rolls every section.
// The Regions section's pairing roll passes its Pairing selection and rolls
// Regions (or Random, in a kept neighbourhood Regions does not support); the
// Specimen roll passes its Specimen selection and rolls Specimens (or
// Random). A Specimens roll chooses its specimen first, so its rule, seed,
// and look all follow that one.
function rollInstrument(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  locks: RandomizerLocks,
  seedLockBehavior: SeedLockBehavior,
  pairingSelection?: RegionPairingSelection,
  specimenSelection?: SpecimenSelection,
) {
  const { preferCuratedRules, visualRandomizerOverride } = get();
  const focus = specimenSelection !== undefined
    ? takeSpecimensFocus(set, locks, specimenSelection)
    : pairingSelection === undefined
      ? takeRandomizeFocus(
          get,
          set,
          locks,
          'full',
          globalRollKeepsNeighborhood(locks),
          false,
        )
      : takeRegionsFocus(set, locks);
  // Only a Regions roll picks a pairing; other focuses read the board's.
  const pairing = focus === 'regions'
    ? pickRegionPairing(
        pairingSelection ?? 'any',
        useInstrumentStore.getState(),
        locks,
      )
    : inferRegionPairing(useInstrumentStore.getState());

  if (focus === 'regions') {
    set({ lastUsedRegionPairing: pairing });
  }

  const specimenId = focus === 'specimens'
    ? chooseSpecimen(
        useInstrumentStore.getState(),
        locks,
        'full',
        specimenSelection,
      )
    : undefined;

  if (specimenId !== undefined) {
    set({ lastUsedSpecimen: specimenId });
  }

  const usesFamily = usesVisualFamilyGenerator(
    useInstrumentStore.getState(),
    visualRandomizerOverride,
  );
  const familyGeneration = !locks.visual && usesFamily
    ? createGlobalVisualGeneration(
        locks,
        focus,
        get().visualGenerationContext.palette,
        locks.rule
          ? getKeptInsideRecipeFilter(useInstrumentStore.getState(), pairing)
          : undefined,
        pairing,
        !locks.rule,
        specimenId,
      )
    : undefined;
  const tonalGeneration = !locks.visual && !usesFamily
    ? createTonalGeneration(
        locks,
        'any',
        getFocusVisualWeights(focus, pairing, specimenId).familyStrategyWeights,
      )
    : undefined;

  // A roll that sets the seed supersedes a pattern still loading from the
  // Seed panel, which would otherwise replace it when it lands.
  if (!locks.seed && !locks.seedMode) {
    cancelPendingPatternPayload('seed');
  }

  applyVisualRandomizerPatch(locks, 'instrument-randomizer', (state) =>
    createRandomInstrumentPatch(
      state,
      locks,
      focus,
      preferCuratedRules,
      seedLockBehavior,
      visualRandomizerOverride,
      familyGeneration,
      tonalGeneration,
      pairing,
      specimenId,
    ),
  );

  if (tonalGeneration && tonalLookApplied()) {
    captureTonalContext(get, set, tonalGeneration);
  }

  if (familyGeneration) {
    set({
      visualGenerationContext: captureCurrentVisualGenerationContext(
        familyGeneration.strategy,
        familyGeneration.palette,
        familyGeneration.preset,
      ),
    });
  }
}

// Specimens, or Random on a board that cannot stage the selection (as the
// focus falls back); recorded as the last used focus.
function takeSpecimensFocus(
  set: (partial: Partial<RandomizerStore>) => void,
  locks: RandomizerLocks,
  selection: SpecimenSelection,
): InstrumentRandomizerFocus {
  const focus = canRollSpecimens(
    useInstrumentStore.getState(),
    locks,
    'full',
    selection,
  )
    ? 'specimens'
    : 'random';

  set({ lastUsedFocus: focus });

  return focus;
}

// Regions, or Random in a kept neighbourhood Regions does not support (as
// other rolls fall back); recorded as the last used focus.
function takeRegionsFocus(
  set: (partial: Partial<RandomizerStore>) => void,
  locks: RandomizerLocks,
): InstrumentRandomizerFocus {
  const focus = !globalRollKeepsNeighborhood(locks)
    || isFocusSupportedInNeighborhood(
      'regions',
      useInstrumentStore.getState().ruleNeighborhoodMask,
    )
    ? 'regions'
    : 'random';

  set({ lastUsedFocus: focus });

  return focus;
}

function rollSeedSection(
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
) {
  // As in a full roll: the new seed supersedes a pattern still loading.
  if (!locks.seedMode) {
    cancelPendingPatternPayload('seed');
  }

  applyInstrumentRandomizerPatch('seed-randomizer', (state) => {
    const seedPatch = createFocusSeedPatch(state, locks, focus);

    return {
      ...seedPatch,
      ...createSeedAgeStampRampPatch({ ...state, ...seedPatch }, locks, focus),
    };
  });
}

function rollVisualSection(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  focus: InstrumentRandomizerFocus,
) {
  const { locks, visualRandomizerOverride } = get();
  const usesFamily = usesVisualFamilyGenerator(
    useInstrumentStore.getState(),
    visualRandomizerOverride,
  );
  const pairing = inferRegionPairing(useInstrumentStore.getState());
  // Specimens Visual rolls reach here only over a staged specimen.
  const specimenId = focus === 'specimens'
    ? getCurrentSpecimenId(useInstrumentStore.getState())
    : undefined;
  const familyGeneration = usesFamily
    ? createGlobalVisualGeneration(
        locks,
        focus,
        get().visualGenerationContext.palette,
        getKeptInsideRecipeFilter(useInstrumentStore.getState(), pairing),
        pairing,
        // Visual rolls keep the rule.
        false,
        specimenId,
      )
    : undefined;
  const tonalGeneration = usesFamily
    ? undefined
    : createTonalGeneration(
        locks,
        'any',
        getFocusVisualWeights(focus, pairing, specimenId).familyStrategyWeights,
      );

  applyVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
    createGlobalVisualPatch(
      state,
      locks,
      focus,
      visualRandomizerOverride,
      familyGeneration,
      tonalGeneration,
    ),
  );

  if (tonalGeneration && tonalLookApplied()) {
    captureTonalContext(get, set, tonalGeneration);
  }

  if (familyGeneration) {
    set({
      visualGenerationContext: captureCurrentVisualGenerationContext(
        familyGeneration.strategy,
        familyGeneration.palette,
        familyGeneration.preset,
      ),
    });
  }
}

function rollRuleSection(
  locks: RandomizerLocks,
  preferCuratedRules: boolean,
  focus: InstrumentRandomizerFocus,
) {
  applyRuleRandomizerPatch((state) => {
    const pairing = inferRegionPairing(state);
    const roles = getRegionRuleRoles(focus, pairing);
    // A pairing with rule pairs (Mandala) rolls Region B as a listed partner.
    // Rule rolls keep the layout, so the pair must cross its rings or bands
    // (bands at other angles leave any listed pair).
    const rollsPair = focus === 'regions'
      && getRegionPairing(pairing).rulePairs !== undefined;
    const ringShape = rollsPair
      ? getMandalaShape(state.ruleSplit.selector)
      : undefined;
    const patch = createFocusRulePatch(state, {
      // Regions rolls Region A in the board's pairing.
      focus: roles.inside,
      preferCuratedRules,
      randomizeNeighborhood: !locks.ruleNeighborhood,
      // Rule rolls keep the seed, which may not cover a boiling sun.
      blendAllowed: focus !== 'regions',
      excludedPresetIds: ringShape && !locks.regionBRule
        ? getRegionAExcludedPresetIds(pairing, ringShape)
        : [],
    });
    const rolledState = { ...state, ...patch };

    if (focus !== 'regions' || locks.regionBRule) {
      return patch;
    }

    // Mirror keeps Region B on the new Region A rule's opposite; Mandala
    // rolls one of its listed partners.
    if (roles.outside === 'opposite') {
      return { ...patch, ...createOppositeRegionBRulePatch(rolledState) };
    }

    return rollsPair
      ? {
          ...patch,
          ...createFocusRegionBRulePatch(rolledState, {
            focus: roles.outside,
            preferCuratedRules,
            excludedPresetIds: getRegionBExcludedPresetIds(
              pairing,
              rolledState,
              ringShape,
            ),
          }),
        }
      : patch;
  });
}

function createInitialVisualGenerationContext() {
  return captureCurrentVisualGenerationContext(
    getStartupSessionVisualStrategy(),
  );
}

// Without a palette (startup), it is rebuilt from the gradients.
function captureCurrentVisualGenerationContext(
  familyStrategy: VisualFamilyStrategyId,
  palette?: VisualPalette,
  preset?: VisualPreset,
  tonal?: boolean,
) {
  const state = useInstrumentStore.getState();

  return captureVisualGenerationContext({
    ageGradientStops: state.ageGradientStops,
    backgroundColor: state.backgroundColor,
    familyStrategy,
    palette,
    preset,
    tonal,
    trailGradientStops: state.trailGradientStops,
  });
}

// Lineage tonal rolls: Contrast now and then, otherwise a recipe from the
// given weights, on black unless the Background lock keeps the current color.
function createTonalGeneration(
  locks: RandomizerLocks,
  selection: TonalGradientStyleSelection,
  recipeWeights: Weights<VisualFamilyStrategyId>,
): TonalVisualPlan {
  return createTonalVisualPlan({
    backgroundColor: locks.backgroundColor
      ? useInstrumentStore.getState().backgroundColor
      : undefined,
    contrastChance: RANDOMIZER_CONFIG['2d'].visual.tonal.contrastChance,
    recipeWeights,
    selection,
  });
}

// A tonal recipe becomes the active recipe with its grey palette; Contrast
// keeps the active recipe and rebuilds the palette from the gradients.
function captureTonalContext(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  plan: TonalVisualPlan,
) {
  set({
    visualGenerationContext: captureCurrentVisualGenerationContext(
      plan.style === 'contrast'
        ? get().visualGenerationContext.familyStrategy
        : plan.style,
      plan.palette ?? undefined,
      undefined,
      true,
    ),
  });
}

// A rule roll can turn lineage colors off, and then the look is a recipe's.
function tonalLookApplied() {
  return selectIndexedLineageControlsAvailable(useInstrumentStore.getState());
}

// Records a layer's new swatches when a shuffle changed them (see
// LayerGradientPatch); a locked palette stays (null).
function updateGeneratedLayerContext(
  set: (partial: Partial<RandomizerStore>) => void,
  context: VisualGenerationContext,
  layer: 'age' | 'trails',
  palette: LayerPalette | null,
) {
  if (palette) {
    set({
      visualGenerationContext: updateVisualGenerationLayerPalette(
        context,
        layer,
        palette,
      ),
    });
  }
}

// A stop color shuffle's new colors become the layer's swatches, unless its
// palette is locked.
function followStopColorShuffle(
  get: () => RandomizerStore,
  set: (partial: Partial<RandomizerStore>) => void,
  layer: 'age' | 'trails',
) {
  const { locks, visualGenerationContext } = get();
  const state = useInstrumentStore.getState();

  updateGeneratedLayerContext(
    set,
    visualGenerationContext,
    layer,
    isLayerPaletteLocked(locks, layer)
      ? null
      : deriveLayerPalette(
          layer === 'age' ? state.ageGradientStops : state.trailGradientStops,
          state.backgroundColor,
        ),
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
