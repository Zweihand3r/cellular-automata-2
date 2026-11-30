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
import { getStartupSessionVisualStrategy } from '../visual/startupVisualProfile';
import {
  captureVisualGenerationContext,
  updateVisualGenerationLayerPalette,
  type VisualGenerationContext,
} from '../visual/visualGenerationContext';
import {
  applyVolumeInstrumentRandomizerPatch,
  useVolumeInstrumentStore,
} from './useVolumeInstrumentStore';
import type { VolumeInstrumentState } from './volume/volumeTypes';
import {
  forceUnlockedVolumeRandomizerLocks,
  initialVolumePreferCuratedRules,
  initialVolumeRandomizerStrategies,
  initialVolumeRandomizerLocks,
  initialVolumeSeedLockBehavior,
} from './volumeRandomizer/volumeRandomizerDefaults';
import {
  createRandomVolumeInstrumentPatch,
} from './volumeRandomizer/volumeInstrumentRandomizer';
import { toggleVolumeRandomizerLock } from './volumeRandomizer/volumeRandomizerLockPolicy';
import { mergePersistedVolumeRandomizerState } from './volumeRandomizer/volumeRandomizerPersistence';
import type {
  VisualFamilyStrategySelection,
  VolumeRandomizerFocus,
  VolumeRandomizerLocks,
  VolumeRandomizerStore,
  VolumeSeedLockBehavior,
} from './volumeRandomizer/volumeRandomizerTypes';
import {
  createFocusVolumeRulePatch,
  createRandomVolumeRuleForCurrentNeighborhoodPatch,
} from './volumeRandomizer/volumeRuleRandomizer';
import {
  createFocusVolumeSeedPatch,
  createVolumeSeedAgeStampRampPatch,
} from './volumeRandomizer/volumeSeedRandomizer';
import {
  applyModesToCellSizing,
  followGradientSizingModes,
} from './randomizer/sizingFollow';
import {
  isLayerPaletteLocked,
  type LayerGradientPatch,
} from './randomizer/gradientRandomizer';
import {
  createRandomVolumeAgeGradientPatch,
  createRandomVolumeAgeGradientStopColorsPatch,
  createRandomVolumeRefractoryGradientPatch,
  createRandomVolumeRefractoryGradientStopColorsPatch,
  createRandomVolumeTrailGradientPatch,
  createRandomVolumeTrailGradientStopColorsPatch,
  createRandomVolumeVisualFamilyPatch,
  createRandomVolumeVisualPatch,
} from './volumeRandomizer/volumeVisualRandomizer';
import {
  createGlobalVisualFamilyPlan,
  createVisualFamilyGenerationPlan,
  getKeptPalette,
  resolveVisualFamilyStrategy,
} from './randomizer/visualFamilyRandomizer';
import type { VisualPreset } from '../constants/visualFamilyPresets';
import { pickAnyFocusFromPools, type AnyFocusPool } from './randomizer/anyFocus';
import { VOLUME_RANDOMIZER_FOCUS_GROUPS } from './randomizer/randomizerStrategyTypes';
import {
  isVolumeFocusSupported,
  resolveKnownVolumeRollFocus,
  volumeGlobalRollKeepsNeighborhood,
} from './volumeRandomizer/volumeFocusSupport';

export type {
  AgeLayerRandomizerStyleSelection,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
  VisualFamilyStrategySelection,
  VolumeRandomizerActions,
  VolumeRandomizerFocus,
  VolumeRandomizerStrategies,
  VolumeRandomizerStrategyTarget,
  VolumeRandomizerLocks,
  VolumeRandomizerLockSection,
  VolumeRandomizerState,
  VolumeRandomizerStore,
  VolumeSeedLockBehavior,
} from './volumeRandomizer/volumeRandomizerTypes';
export type { RuleRandomizerMode } from '../simulation/rules/ruleRandomizerContract';

// Palette swatch edits recolor the gradients from where each edit began.
const paletteEditor = createPaletteEditor();

export const useVolumeRandomizerStore = create<VolumeRandomizerStore>()(
  persist(
    (set, get) => ({
      visualGenerationContext: createInitialVolumeVisualGenerationContext(),
      lastUsedFocus: null,
      strategies: { ...initialVolumeRandomizerStrategies },
      locks: { ...initialVolumeRandomizerLocks },
      preferCuratedRules: initialVolumePreferCuratedRules,
      seedLockBehavior: initialVolumeSeedLockBehavior,
      layerGradientRolls: { age: null, trails: null },
      randomizeAgeGradient: () => {
        const { locks, strategies, visualGenerationContext } = get();
        const palette = applyVolumeLayerGradientRoll(get, set, 'age', (state) =>
          createRandomVolumeAgeGradientPatch(
            state,
            locks,
            strategies.ageGradient,
            visualGenerationContext,
          ));
        updateGeneratedLayerContext(set, visualGenerationContext, 'age', palette);
      },
      randomizeAgeGradientStopColors: () => {
        applyVolumeVisualRandomizerPatch(
          get().locks,
          'visual-randomizer',
          createRandomVolumeAgeGradientStopColorsPatch,
        );
        followVolumeStopColorShuffle(get, set, 'age');
      },
      randomizeAllInstrument: () => {
        rollVolumeInstrument(
          get,
          set,
          forceUnlockedVolumeRandomizerLocks,
          initialVolumeSeedLockBehavior,
        );
      },
      randomizeInstrument: () => {
        const { locks, seedLockBehavior } = get();
        rollVolumeInstrument(get, set, locks, seedLockBehavior);
      },
      randomizeRefractoryGradient: () => {
        const { locks, strategies, visualGenerationContext } = get();
        applyVolumeVisualRandomizerPatch(locks, 'visual-randomizer', (state) =>
          createRandomVolumeRefractoryGradientPatch(
            state,
            strategies.refractoryGradient,
            visualGenerationContext,
          ));
      },
      randomizeRefractoryGradientStopColors: () => {
        applyVolumeVisualRandomizerPatch(
          get().locks,
          'visual-randomizer',
          createRandomVolumeRefractoryGradientStopColorsPatch,
        );
      },
      randomizeTrailGradient: () => {
        const { locks, strategies, visualGenerationContext } = get();
        const palette = applyVolumeLayerGradientRoll(get, set, 'trails', (state) =>
          createRandomVolumeTrailGradientPatch(
            state,
            locks,
            strategies.trailGradient,
            visualGenerationContext,
          ));
        updateGeneratedLayerContext(set, visualGenerationContext, 'trails', palette);
      },
      randomizeTrailGradientStopColors: () => {
        applyVolumeVisualRandomizerPatch(
          get().locks,
          'visual-randomizer',
          createRandomVolumeTrailGradientStopColorsPatch,
        );
        followVolumeStopColorShuffle(get, set, 'trails');
      },
      randomizeVisualFamily: () => {
        const { locks, strategies } = get();
        const familyPlan = createVolumeRecipeShuffleGeneration(
          strategies.visualFamily,
          useVolumeInstrumentStore.getState().backgroundColor,
          getKeptPalette(locks, get().visualGenerationContext.palette),
        );
        applyVolumeVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createRandomVolumeVisualFamilyPatch(state, locks, familyPlan));
        set({
          visualGenerationContext: captureCurrentVolumeVisualGenerationContext(
            familyPlan.strategy,
            familyPlan.palette,
          ),
        });
      },
      randomizeRuleForCurrentNeighborhood: () => {
        const { strategies } = get();
        applyVolumeRuleRandomizerPatch((state) =>
          createRandomVolumeRuleForCurrentNeighborhoodPatch(state, strategies.rule));
      },
      // Section rolls are global rolls limited to one section; they run
      // even when that section is locked but keep its field locks. Panel and
      // toolbar buttons roll Random and leave the last used focus as it is;
      // the Randomizer screen's buttons (InFocus) follow the Focus and record
      // the focus they use.
      randomizeRuleSection: () => {
        const { locks, preferCuratedRules } = get();
        rollVolumeRuleSection(locks, preferCuratedRules, 'random');
      },
      randomizeRuleSectionInFocus: () => {
        const { locks, preferCuratedRules } = get();
        const focus = takeVolumeRandomizeFocus(
          get,
          set,
          locks.ruleNeighborhood,
          true,
        );
        rollVolumeRuleSection(locks, preferCuratedRules, focus);
      },
      randomizeSeedSection: () => {
        rollVolumeSeedSection(get().locks, 'random');
      },
      randomizeSeedSectionInFocus: () => {
        rollVolumeSeedSection(
          get().locks,
          takeVolumeRandomizeFocus(get, set, true, true),
        );
      },
      randomizeVisualSection: () => {
        rollVolumeVisualSection(get().locks, set, 'random');
      },
      randomizeVisualSectionInFocus: () => {
        rollVolumeVisualSection(
          get().locks,
          set,
          takeVolumeRandomizeFocus(get, set, true, true),
        );
      },
      resetRandomizerLocks: () => set({ locks: { ...initialVolumeRandomizerLocks } }),
      setRandomizerStrategy: (target, strategy) => {
        set((state) => ({ strategies: { ...state.strategies, [target]: strategy } }));
      },
      setPreferCuratedRules: (preferCuratedRules) => set({ preferCuratedRules }),
      setSeedLockBehavior: (seedLockBehavior) => set({ seedLockBehavior }),
      setPaletteColor: (layer, index, color) => {
        const { visualGenerationContext } = get();
        const state = useVolumeInstrumentStore.getState();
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

        useVolumeInstrumentStore.setState({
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
      toggleRandomizerLock: (section) => {
        set((state) => ({
          locks: toggleVolumeRandomizerLock(state.locks, section),
        }));
      },
    }),
    {
      name: 'ca2-volume-randomizer-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        strategies: state.strategies,
        locks: state.locks,
        preferCuratedRules: state.preferCuratedRules,
        seedLockBehavior: state.seedLockBehavior,
      }),
      merge: mergePersistedVolumeRandomizerState,
      migrate: (persistedState) => persistedState,
      version: 3,
    },
  ),
);

// Applies an Age or Trails shuffle and records what a style shuffle rolled.
// Returns the layer's new swatches for the generation context (null when its
// palette is locked).
function applyVolumeLayerGradientRoll(
  get: () => VolumeRandomizerStore,
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  layer: 'age' | 'trails',
  createLayerPatch: (state: VolumeInstrumentState) => LayerGradientPatch,
): LayerPalette | null {
  let roll: LayerGradientRoll | null = null;
  let palette: LayerPalette | null = null;

  applyVolumeVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) => {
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

// Visual rolls carry cell sizing (while it is on) with the gradients they
// change (sizingFollow.ts), unless it is locked. Force Randomize passes its
// unlocked locks.
function applyVolumeVisualRandomizerPatch(
  locks: VolumeRandomizerLocks,
  source: Parameters<typeof applyVolumeInstrumentRandomizerPatch>[0],
  createPatch: (state: VolumeInstrumentState) => Partial<VolumeInstrumentState>,
) {
  applyVolumeInstrumentRandomizerPatch(source, (state) => {
    const patch = createPatch(state);

    if (!state.cellSizingEnabled || locks.cellSizing) {
      return patch;
    }

    const modes = followGradientSizingModes(state, { ...state, ...patch });

    return Object.keys(modes).length === 0
      ? patch
      : {
          ...patch,
          cellSizing: applyModesToCellSizing(state.cellSizing, modes),
        };
  });
}

function applyVolumeRuleRandomizerPatch(
  createPatch: (state: VolumeInstrumentState) => Partial<VolumeInstrumentState>,
) {
  const patch = createPatch(useVolumeInstrumentStore.getState());
  if (Object.keys(patch).length > 0) {
    applyVolumeInstrumentRandomizerPatch('rule-randomizer', () => patch);
  }
}

const VOLUME_ANY_FOCUS_POOLS = {
  random: ['random'],
  ...VOLUME_RANDOMIZER_FOCUS_GROUPS,
} satisfies Record<AnyFocusPool, readonly VolumeRandomizerFocus[]>;

// The focus a Randomize action uses, recorded as the last used one. A chosen
// focus falls back to Random where it is not supported: a world it does not
// suit, or a kept neighbourhood it does not support.
// Any picks one on each full Randomize (anyFocus.ts), leaving out focuses
// the world or the kept neighbourhood does not support; the Randomizer
// screen's Rule, Seed, and Visual buttons reuse the last used focus while it
// is still supported.
function takeVolumeRandomizeFocus(
  get: () => VolumeRandomizerStore,
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  keepsNeighborhood: boolean,
  reuseLastUsedFocus: boolean,
): VolumeRandomizerFocus {
  const { lastUsedFocus, strategies } = get();
  const world = useVolumeInstrumentStore.getState();
  const { neighborhoodId } = world;
  const focus = resolveKnownVolumeRollFocus(
    strategies.instrument,
    reuseLastUsedFocus ? lastUsedFocus : null,
    neighborhoodId,
    keepsNeighborhood,
    world,
  ) ?? pickAnyFocusFromPools<VolumeRandomizerFocus>(
    VOLUME_ANY_FOCUS_POOLS,
    RANDOMIZER_CONFIG['3d'].anyFocusGroupWeights,
    (candidate) => isVolumeFocusSupported(
      candidate,
      neighborhoodId,
      keepsNeighborhood,
      world,
    ),
  );

  set({ lastUsedFocus: focus });

  return focus;
}

// A full Randomize. Force Randomize passes every lock off and the default
// seed lock behaviour, so it frees the neighbourhood and rolls every section.
function rollVolumeInstrument(
  get: () => VolumeRandomizerStore,
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  locks: VolumeRandomizerLocks,
  seedLockBehavior: VolumeSeedLockBehavior,
) {
  const { preferCuratedRules } = get();
  const focus = takeVolumeRandomizeFocus(
    get,
    set,
    volumeGlobalRollKeepsNeighborhood(locks),
    false,
  );
  const familyPlan = !locks.visual
    ? createVolumeGlobalVisualGeneration(
        locks,
        focus,
        get().visualGenerationContext.palette,
      )
    : undefined;
  applyVolumeVisualRandomizerPatch(locks, 'instrument-randomizer', (state) =>
    createRandomVolumeInstrumentPatch(
      state,
      locks,
      focus,
      preferCuratedRules,
      seedLockBehavior,
      familyPlan,
    ));
  if (familyPlan) {
    set({
      visualGenerationContext: captureCurrentVolumeVisualGenerationContext(
        familyPlan.strategy,
        familyPlan.palette,
        familyPlan.preset,
      ),
    });
  }
}

function rollVolumeRuleSection(
  locks: VolumeRandomizerLocks,
  preferCuratedRules: boolean,
  focus: VolumeRandomizerFocus,
) {
  applyVolumeRuleRandomizerPatch((state) =>
    createFocusVolumeRulePatch(state, locks, {
      focus,
      preferCuratedRules,
    }));
}

function rollVolumeSeedSection(
  locks: VolumeRandomizerLocks,
  focus: VolumeRandomizerFocus,
) {
  applyVolumeInstrumentRandomizerPatch('seed-randomizer', (state) => {
    const seedPatch = createFocusVolumeSeedPatch(state, locks, focus);

    return {
      ...seedPatch,
      ...createVolumeSeedAgeStampRampPatch({ ...state, ...seedPatch }, locks, focus),
    };
  });
}

function rollVolumeVisualSection(
  locks: VolumeRandomizerLocks,
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  focus: VolumeRandomizerFocus,
) {
  const familyPlan = createVolumeGlobalVisualGeneration(
    locks,
    focus,
    useVolumeRandomizerStore.getState().visualGenerationContext.palette,
  );
  applyVolumeVisualRandomizerPatch(locks, 'visual-randomizer', (state) =>
    createRandomVolumeVisualPatch(
      state,
      locks,
      focus,
      familyPlan,
    ));
  set({
    visualGenerationContext: captureCurrentVolumeVisualGenerationContext(
      familyPlan.strategy,
      familyPlan.palette,
      familyPlan.preset,
    ),
  });
}

// Recipe shuffles pass the selector and use the even shuffle weights for
// 'any'. Locked layers' palettes carry over.
function createVolumeRecipeShuffleGeneration(
  selection: VisualFamilyStrategySelection,
  backgroundColor: string,
  keptPalette: KeptPalette,
) {
  return createVisualFamilyGenerationPlan(
    resolveVisualFamilyStrategy(
      selection,
      RANDOMIZER_CONFIG['3d'].visual.recipeShuffleWeights,
    ),
    backgroundColor,
    keptPalette,
  );
}

// Global and section rolls use the focus's recipe weights, and now and then
// one of its presets. Locked layers' palettes carry over.
function createVolumeGlobalVisualGeneration(
  locks: VolumeRandomizerLocks,
  focus: VolumeRandomizerFocus,
  palette: VisualPalette,
) {
  const visual = RANDOMIZER_CONFIG['3d'].visual;

  return createGlobalVisualFamilyPlan({
    backgroundColor: resolveVolumeVisualBackground(locks.backgroundColor),
    backgroundLocked: locks.backgroundColor,
    keptPalette: getKeptPalette(locks, palette),
    presetBoosts: visual.presetBoosts[focus],
    presetChance: visual.presetChance[focus],
    recipeWeights: visual.familyStrategyWeights[focus],
  });
}

// A stop color shuffle's new colors become the layer's swatches, unless its
// palette is locked.
function followVolumeStopColorShuffle(
  get: () => VolumeRandomizerStore,
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  layer: 'age' | 'trails',
) {
  const { locks, visualGenerationContext } = get();
  const state = useVolumeInstrumentStore.getState();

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

function resolveVolumeVisualBackground(backgroundLocked: boolean) {
  return backgroundLocked
    ? useVolumeInstrumentStore.getState().backgroundColor
    : createRandomBackgroundColor();
}

function createInitialVolumeVisualGenerationContext() {
  return captureCurrentVolumeVisualGenerationContext(
    getStartupSessionVisualStrategy(),
  );
}

// Without a palette (startup), it is rebuilt from the gradients.
function captureCurrentVolumeVisualGenerationContext(
  familyStrategy: VisualFamilyStrategyId,
  palette?: VisualPalette,
  preset?: VisualPreset,
) {
  const state = useVolumeInstrumentStore.getState();
  return captureVisualGenerationContext({
    ageGradientStops: state.ageGradientStops,
    backgroundColor: state.backgroundColor,
    familyStrategy,
    palette,
    preset,
    trailGradientStops: state.trailGradientStops,
  });
}

// Records a layer's new swatches when a shuffle changed them (see
// LayerGradientPatch); a locked palette stays (null).
function updateGeneratedLayerContext(
  set: (partial: Partial<VolumeRandomizerStore>) => void,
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
