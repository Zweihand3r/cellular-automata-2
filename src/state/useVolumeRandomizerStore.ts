import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RANDOMIZER_CONFIG } from '../constants/randomizerConfig';
import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import type { VisualLayerId } from '../constants/visualLayers';
import { createRandomBackgroundColor } from '../visual/backgroundColorRandomizer';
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
  VolumeRandomizerStore,
} from './volumeRandomizer/volumeRandomizerTypes';
import {
  createFocusVolumeRulePatch,
  createRandomVolumeRuleForCurrentNeighborhoodPatch,
} from './volumeRandomizer/volumeRuleRandomizer';
import { createFocusVolumeSeedPatch } from './volumeRandomizer/volumeSeedRandomizer';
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
import { resolveVisualFamilyStrategy } from './randomizer/visualFamilyRandomizer';
import { pickAnyFocusFromPools, type AnyFocusPool } from './randomizer/anyFocus';
import { VOLUME_RANDOMIZER_FOCUS_GROUPS } from './randomizer/randomizerStrategyTypes';
import {
  isVolumeFocusSupportedInNeighborhood,
  resolveVolumeRollFocus,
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
      randomizeAgeGradient: () => {
        const { locks, strategies, visualGenerationContext, visualLayerColorLinks } = get();
        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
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
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyVolumeInstrumentRandomizerPatch(
          'visual-randomizer',
          createRandomVolumeAgeGradientStopColorsPatch,
        );
      },
      randomizeAllInstrument: () => {
        const { preferCuratedRules } = get();
        // Force Randomize frees the neighbourhood, so any focus applies.
        const focus = takeVolumeRandomizeFocus(get, set, false, false);
        const familyPlan = createVolumeVisualFamilyGeneration(
          'any',
          createRandomBackgroundColor(),
          focus,
        );
        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            forceUnlockedVolumeRandomizerLocks,
            focus,
            preferCuratedRules,
            initialVolumeSeedLockBehavior,
            familyPlan,
          ));
        set({
          visualGenerationContext: captureCurrentVolumeVisualGenerationContext(
            familyPlan.strategy,
          ),
        });
      },
      randomizeInstrument: () => {
        const {
          locks,
          preferCuratedRules,
          seedLockBehavior,
        } = get();
        const focus = takeVolumeRandomizeFocus(
          get,
          set,
          volumeGlobalRollKeepsNeighborhood(locks),
          false,
        );
        const familyPlan = !locks.visual
          ? createVolumeVisualFamilyGeneration(
              'any',
              locks.backgroundColor
                ? useVolumeInstrumentStore.getState().backgroundColor
                : createRandomBackgroundColor(),
              focus,
            )
          : undefined;
        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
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
            ),
          });
        }
      },
      randomizeRefractoryGradient: () => {
        const { strategies, visualGenerationContext, visualLayerColorLinks } = get();
        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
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
        applyVolumeInstrumentRandomizerPatch(
          'visual-randomizer',
          createRandomVolumeRefractoryGradientStopColorsPatch,
        );
      },
      randomizeTrailGradient: () => {
        const { locks, strategies, visualGenerationContext, visualLayerColorLinks } = get();
        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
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
        );
      },
      randomizeTrailGradientStopColors: () => {
        applyVolumeInstrumentRandomizerPatch(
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
        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeVisualFamilyPatch(state, locks, familyPlan));
        set({
          visualGenerationContext: captureCurrentVolumeVisualGenerationContext(
            familyPlan.strategy,
          ),
        });
      },
      randomizeRuleForCurrentNeighborhood: () => {
        const { strategies } = get();
        applyVolumeRuleRandomizerPatch((state) =>
          createRandomVolumeRuleForCurrentNeighborhoodPatch(state, strategies.rule));
      },
      // Section rolls are global rolls limited to one section; they run
      // even when that section is locked but keep its field locks.
      randomizeRuleSection: () => {
        const { locks, preferCuratedRules } = get();
        const focus = takeVolumeRandomizeFocus(
          get,
          set,
          locks.ruleNeighborhood,
          true,
        );
        applyVolumeRuleRandomizerPatch((state) =>
          createFocusVolumeRulePatch(state, locks, {
            focus,
            preferCuratedRules,
          }));
      },
      randomizeSeedSection: () => {
        const { locks } = get();
        const focus = takeVolumeRandomizeFocus(get, set, true, true);
        applyVolumeInstrumentRandomizerPatch('seed-randomizer', (state) =>
          createFocusVolumeSeedPatch(state, locks, focus));
      },
      randomizeVisualSection: () => {
        const { locks } = get();
        const focus = takeVolumeRandomizeFocus(get, set, true, true);
        const familyPlan = createVolumeVisualFamilyGeneration(
          'any',
          locks.backgroundColor
            ? useVolumeInstrumentStore.getState().backgroundColor
            : createRandomBackgroundColor(),
          focus,
        );
        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeVisualPatch(
            state,
            locks,
            focus,
            familyPlan,
          ));
        set({
          visualGenerationContext: captureCurrentVolumeVisualGenerationContext(
            familyPlan.strategy,
          ),
        });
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
// focus falls back to Random in a kept neighbourhood it does not support.
// Any picks one on each full Randomize (anyFocus.ts), leaving out focuses
// the kept neighbourhood does not support; its Rule, Seed, and Visual
// buttons reuse the last used focus while it still supports it.
function takeVolumeRandomizeFocus(
  get: () => VolumeRandomizerStore,
  set: (partial: Partial<VolumeRandomizerStore>) => void,
  keepsNeighborhood: boolean,
  reuseLastUsedFocus: boolean,
): VolumeRandomizerFocus {
  const { lastUsedFocus, strategies } = get();
  const { neighborhoodId } = useVolumeInstrumentStore.getState();
  const isEligible = (candidate: VolumeRandomizerFocus) => !keepsNeighborhood
    || isVolumeFocusSupportedInNeighborhood(candidate, neighborhoodId);
  let focus: VolumeRandomizerFocus;

  if (strategies.instrument !== 'any') {
    focus = resolveVolumeRollFocus(
      strategies.instrument,
      neighborhoodId,
      keepsNeighborhood,
    );
  } else if (
    reuseLastUsedFocus
    && lastUsedFocus !== null
    && isEligible(lastUsedFocus)
  ) {
    focus = lastUsedFocus;
  } else {
    focus = pickAnyFocusFromPools<VolumeRandomizerFocus>(
      VOLUME_ANY_FOCUS_POOLS,
      RANDOMIZER_CONFIG['3d'].anyFocusGroupWeights,
      isEligible,
    );
  }

  set({ lastUsedFocus: focus });

  return focus;
}

// Global and section rolls pass 'any' with the focus they use; Visual style
// shuffles pass the selector with Random, whose weights serve their 'any'.
function createVolumeVisualFamilyGeneration(
  selection: VisualFamilyStrategySelection,
  backgroundColor: string,
  focus: VolumeRandomizerFocus,
) {
  return {
    backgroundColor,
    strategy: resolveVisualFamilyStrategy(
      selection,
      RANDOMIZER_CONFIG['3d'].visual.familyStrategyWeights[focus],
    ),
  };
}

function createInitialVolumeVisualGenerationContext() {
  return captureCurrentVolumeVisualGenerationContext(
    getStartupSessionVisualStrategy(),
  );
}

export function captureCurrentVolumeVisualGenerationContext(
  familyStrategy: VisualFamilyStrategyId,
) {
  const state = useVolumeInstrumentStore.getState();
  return captureVisualGenerationContext({
    ageGradientStops: state.ageGradientStops,
    backgroundColor: state.backgroundColor,
    familyStrategy,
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
    ),
  });
}
