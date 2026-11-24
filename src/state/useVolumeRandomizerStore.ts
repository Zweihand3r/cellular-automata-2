import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RANDOMIZER_CONFIG } from '../constants/randomizerConfig';
import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import type { VisualLayerId } from '../constants/visualLayers';
import { createRandomBackgroundColor } from '../visual/backgroundColorRandomizer';
import type { LayerGradientRoll } from '../visual/layerGradientRandomizer';
import type { RecipePalette } from '../visual/visualRecipePalette';
import { getStartupSessionVisualStrategy } from '../visual/startupVisualProfile';
import {
  captureVisualGenerationContext,
  updateVisualGenerationLayerColors,
  type VisualGenerationContext,
} from '../visual/visualGenerationContext';
import {
  usesVisualGenerationContext,
} from '../visual/visualLayerRandomizerContract';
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
  initialVolumeVisualLayerColorLinks,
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
import { createFocusVolumeSeedPatch } from './volumeRandomizer/volumeSeedRandomizer';
import {
  applyModesToCellSizing,
  followGradientSizingModes,
} from './randomizer/sizingFollow';
import type { LayerGradientPatch } from './randomizer/gradientRandomizer';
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
  createVisualFamilyGenerationPlan,
  resolveVisualFamilyStrategy,
} from './randomizer/visualFamilyRandomizer';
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

export const useVolumeRandomizerStore = create<VolumeRandomizerStore>()(
  persist(
    (set, get) => ({
      visualGenerationContext: createInitialVolumeVisualGenerationContext(),
      lastUsedFocus: null,
      strategies: { ...initialVolumeRandomizerStrategies },
      locks: { ...initialVolumeRandomizerLocks },
      preferCuratedRules: initialVolumePreferCuratedRules,
      seedLockBehavior: initialVolumeSeedLockBehavior,
      visualLayerColorLinks: { ...initialVolumeVisualLayerColorLinks },
      layerGradientRolls: { age: null, trails: null },
      randomizeAgeGradient: () => {
        const { locks, strategies, visualGenerationContext, visualLayerColorLinks } = get();
        const palette = applyVolumeLayerGradientRoll(get, set, 'age', (state) =>
          createRandomVolumeAgeGradientPatch(
            state,
            locks,
            strategies.ageGradient,
            visualLayerColorLinks.age,
            visualGenerationContext,
          ));
        updateGeneratedLayerContext(
          set,
          visualGenerationContext,
          'age',
          strategies.ageGradient,
          visualLayerColorLinks.age,
          palette,
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyVolumeVisualRandomizerPatch(
          get().locks,
          'visual-randomizer',
          createRandomVolumeAgeGradientStopColorsPatch,
        );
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
        const { strategies, visualGenerationContext, visualLayerColorLinks } = get();
        applyVolumeVisualRandomizerPatch(get().locks, 'visual-randomizer', (state) =>
          createRandomVolumeRefractoryGradientPatch(
            state,
            strategies.refractoryGradient,
            visualLayerColorLinks.refractory,
            visualGenerationContext,
          ));
        updateGeneratedLayerContext(
          set,
          visualGenerationContext,
          'refractory',
          strategies.refractoryGradient,
          visualLayerColorLinks.refractory,
        );
      },
      randomizeRefractoryGradientStopColors: () => {
        applyVolumeVisualRandomizerPatch(
          get().locks,
          'visual-randomizer',
          createRandomVolumeRefractoryGradientStopColorsPatch,
        );
      },
      randomizeTrailGradient: () => {
        const { locks, strategies, visualGenerationContext, visualLayerColorLinks } = get();
        const palette = applyVolumeLayerGradientRoll(get, set, 'trails', (state) =>
          createRandomVolumeTrailGradientPatch(
            state,
            locks,
            strategies.trailGradient,
            visualLayerColorLinks.trails,
            visualGenerationContext,
          ));
        updateGeneratedLayerContext(
          set,
          visualGenerationContext,
          'trails',
          strategies.trailGradient,
          visualLayerColorLinks.trails,
          palette,
        );
      },
      randomizeTrailGradientStopColors: () => {
        applyVolumeVisualRandomizerPatch(
          get().locks,
          'visual-randomizer',
          createRandomVolumeTrailGradientStopColorsPatch,
        );
      },
      randomizeVisualFamily: () => {
        const { locks, strategies } = get();
        const familyPlan = createVolumeVisualFamilyGeneration(
          strategies.visualFamily,
          useVolumeInstrumentStore.getState().backgroundColor,
          'random',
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
      setVisualLayerColorLinked: (layer, linked) => {
        set((state) => ({
          visualLayerColorLinks: {
            ...state.visualLayerColorLinks,
            [layer]: linked,
          },
        }));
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
        visualLayerColorLinks: state.visualLayerColorLinks,
      }),
      merge: mergePersistedVolumeRandomizerState,
      migrate: (persistedState) => persistedState,
      version: 3,
    },
  ),
);

// Applies an Age or Trails shuffle and records what a style shuffle rolled.
// Returns an Active visual style reroll's palette for the generation context.
function applyVolumeLayerGradientRoll(
  get: () => VolumeRandomizerStore,
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  layer: 'age' | 'trails',
  createLayerPatch: (state: VolumeInstrumentState) => LayerGradientPatch,
): RecipePalette | null {
  let roll: LayerGradientRoll | null = null;
  let palette: RecipePalette | null = null;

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
    ? createVolumeVisualFamilyGeneration(
        'any',
        resolveVolumeVisualBackground(locks.backgroundColor),
        focus,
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
  applyVolumeInstrumentRandomizerPatch('seed-randomizer', (state) =>
    createFocusVolumeSeedPatch(state, locks, focus));
}

function rollVolumeVisualSection(
  locks: VolumeRandomizerLocks,
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  focus: VolumeRandomizerFocus,
) {
  const familyPlan = createVolumeVisualFamilyGeneration(
    'any',
    resolveVolumeVisualBackground(locks.backgroundColor),
    focus,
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
    ),
  });
}

// Global and section rolls pass 'any' with the focus they use; Visual style
// shuffles pass the selector with Random, whose weights serve their 'any'.
function createVolumeVisualFamilyGeneration(
  selection: VisualFamilyStrategySelection,
  backgroundColor: string,
  focus: VolumeRandomizerFocus,
) {
  return createVisualFamilyGenerationPlan(
    resolveVisualFamilyStrategy(
      selection,
      RANDOMIZER_CONFIG['3d'].visual.familyStrategyWeights[focus],
    ),
    backgroundColor,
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
  palette?: RecipePalette,
) {
  const state = useVolumeInstrumentStore.getState();
  return captureVisualGenerationContext({
    ageGradientStops: state.ageGradientStops,
    backgroundColor: state.backgroundColor,
    familyStrategy,
    palette,
    refractoryGradientStops: state.refractoryGradientStops,
    trailGradientStops: state.trailGradientStops,
  });
}

function updateGeneratedLayerContext(
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  context: VisualGenerationContext,
  layer: VisualLayerId,
  strategy: string,
  colorsLinked: boolean,
  // An Active visual style reroll's palette, with the layer's new anchors.
  palette: RecipePalette | null = null,
) {
  if (!usesVisualGenerationContext(strategy) || colorsLinked) {
    return;
  }

  const state = useVolumeInstrumentStore.getState();
  const stops = layer === 'age'
    ? state.ageGradientStops
    : layer === 'refractory'
      ? state.refractoryGradientStops
      : state.trailGradientStops;
  set({
    visualGenerationContext: updateVisualGenerationLayerColors(
      context,
      layer,
      stops,
      state.backgroundColor,
      palette ?? undefined,
    ),
  });
}
