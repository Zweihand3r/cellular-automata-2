import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { VisualFamilyStrategyId } from '../constants/visualPresets';
import type { VisualLayerId } from '../constants/visualLayers';
import { createRandomBackgroundColor } from '../visual/backgroundColorRandomizer';
import { getInitialSessionVisualStrategy } from '../visual/initialVisualProfile';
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
  VolumeRandomizerStore,
  VolumeRandomizerStrategies,
} from './volumeRandomizer/volumeRandomizerTypes';
import {
  createRandomVolumeRuleForCurrentNeighborhoodPatch,
  createRandomVolumeRulePatch,
} from './volumeRandomizer/volumeRuleRandomizer';
import { createRandomVolumeSeedPatch } from './volumeRandomizer/volumeSeedRandomizer';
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

export type {
  AgeLayerRandomizerStyleSelection,
  InstrumentRandomizerFocus,
  RefractoryLayerRandomizerStyleSelection,
  TrailLayerRandomizerStyleSelection,
  VisualFamilyStrategySelection,
  VolumeRandomizerActions,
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
      strategies: { ...initialVolumeRandomizerStrategies },
      locks: { ...initialVolumeRandomizerLocks },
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
        const { strategies } = get();
        const familyPlan = createVolumeVisualFamilyGeneration(
          strategies,
          createRandomBackgroundColor(),
        );
        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            forceUnlockedVolumeRandomizerLocks,
            strategies,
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
        const { strategies, locks, seedLockBehavior } = get();
        const familyPlan = !locks.visual
          ? createVolumeVisualFamilyGeneration(
              strategies,
              locks.backgroundColor
                ? useVolumeInstrumentStore.getState().backgroundColor
                : createRandomBackgroundColor(),
            )
          : undefined;
        applyVolumeInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomVolumeInstrumentPatch(
            state,
            locks,
            strategies,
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
          strategies,
          useVolumeInstrumentStore.getState().backgroundColor,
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
      randomizeRuleSection: () => {
        const { locks, strategies } = get();
        applyVolumeRuleRandomizerPatch((state) =>
          createRandomVolumeRulePatch(state, locks, strategies.rule));
      },
      randomizeSeedSection: () => {
        const { locks } = get();
        applyVolumeInstrumentRandomizerPatch('seed-randomizer', (state) =>
          createRandomVolumeSeedPatch(state, locks));
      },
      randomizeVisualSection: () => {
        const { locks, strategies } = get();
        const familyPlan = createVolumeVisualFamilyGeneration(
          strategies,
          locks.backgroundColor
            ? useVolumeInstrumentStore.getState().backgroundColor
            : createRandomBackgroundColor(),
        );
        applyVolumeInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVolumeVisualPatch(
            state,
            locks,
            strategies,
            strategies.instrument,
            familyPlan,
          ));
        set({
          visualGenerationContext: captureCurrentVolumeVisualGenerationContext(
            familyPlan.strategy,
          ),
        });
      },
      resetRandomizerStrategies: () => {
        set({
          strategies: { ...initialVolumeRandomizerStrategies },
          visualLayerColorLinks: { ...initialVolumeVisualLayerColorLinks },
        });
      },
      resetRandomizerLocks: () => set({ locks: { ...initialVolumeRandomizerLocks } }),
      setRandomizerStrategy: (target, strategy) => {
        set((state) => ({ strategies: { ...state.strategies, [target]: strategy } }));
      },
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

function createVolumeVisualFamilyGeneration(
  strategies: VolumeRandomizerStrategies,
  backgroundColor: string,
) {
  return {
    backgroundColor,
    strategy: resolveVisualFamilyStrategy(strategies, '3d'),
  };
}

function createInitialVolumeVisualGenerationContext() {
  return captureCurrentVolumeVisualGenerationContext(
    getInitialSessionVisualStrategy(),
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
