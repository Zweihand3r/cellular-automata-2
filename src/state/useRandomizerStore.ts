import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_RULE, RULE_PRESETS } from '../constants/rulePresets';
import type {
  AgeGradientArchetypeId,
  DecayGradientArchetypeId,
  LifecycleGradientArchetypeId,
  ShadingMode,
} from '../constants/visualPresets';
import type { GridMetrics } from '../simulation/engine/engineTypes';
import { createSeedValue } from '../simulation/seeding/seedRandom';
import { SEED_PRESETS } from '../simulation/seeding/seedPresets';
import { clampSeedParameters } from '../simulation/seeding/seedPatterns';
import type { SeedPreset, SeedSettings } from '../simulation/seeding/seedTypes';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
  createRandomBackgroundColor,
} from '../visual/ageGradientRandomizer';
import {
  createRandomDecayGradient,
  createRandomDecayGradientStopColors,
} from '../visual/decayGradientRandomizer';
import { createRandomLifecycleGradient } from '../visual/lifecycleGradientRandomizer';
import { createRandomMonoColor } from '../visual/monoColorRandomizer';
import {
  applyInstrumentRandomizerPatch,
  type InstrumentState,
} from './useInstrumentStore';

export type RandomizerLockSection =
  | 'ageLength'
  | 'ageLoop'
  | 'backgroundColor'
  | 'decayLength'
  | 'decayLoop'
  | 'seed'
  | 'shadingMode'
  | 'visual'
  | 'rule';

export type RandomizerLocks = Record<RandomizerLockSection, boolean>;

export type RandomizerState = {
  locks: RandomizerLocks;
};

export type RandomizerActions = {
  randomizeInstrument: () => void;
  randomizeAllInstrument: () => void;
  randomizeSeedSection: () => void;
  randomizeVisualSection: () => void;
  randomizeRuleSection: () => void;
  randomizeAgeGradient: (archetype?: AgeGradientArchetypeId) => void;
  randomizeAgeGradientStopColors: () => void;
  randomizeDecayGradient: (archetype?: DecayGradientArchetypeId) => void;
  randomizeDecayGradientStopColors: () => void;
  randomizeLifecycleGradient: (archetype?: LifecycleGradientArchetypeId) => void;
  toggleRandomizerLock: (section: RandomizerLockSection) => void;
};

export type RandomizerStore = RandomizerState & RandomizerActions;

const initialLocks: RandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  decayLength: false,
  decayLoop: false,
  rule: false,
  seed: false,
  shadingMode: false,
  visual: false,
};

export const useRandomizerStore = create<RandomizerStore>()(
  persist(
    (set, get) => ({
      locks: initialLocks,
      randomizeInstrument: () => {
        const { locks } = get();

        applyInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(state, locks),
        );
      },
      randomizeAllInstrument: () => {
        applyInstrumentRandomizerPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(state, {
            ageLength: false,
            ageLoop: false,
            backgroundColor: false,
            decayLength: false,
            decayLoop: false,
            rule: false,
            seed: false,
            shadingMode: false,
            visual: false,
          }),
        );
      },
      randomizeSeedSection: () => {
        applyInstrumentRandomizerPatch('seed-randomizer', (state) =>
          createRandomSeedPatch(state),
        );
      },
      randomizeVisualSection: () => {
        const { locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomVisualPatch(state, locks),
        );
      },
      randomizeRuleSection: () => {
        applyInstrumentRandomizerPatch('rule-randomizer', () => createRandomRulePatch());
      },
      randomizeAgeGradient: (archetype) => {
        const { locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientPatch(state, locks, archetype),
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientStopColorsPatch(state),
        );
      },
      randomizeDecayGradient: (archetype) => {
        const { locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientPatch(state, locks, archetype),
        );
      },
      randomizeDecayGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientStopColorsPatch(state),
        );
      },
      randomizeLifecycleGradient: (archetype) => {
        const { locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomLifecycleGradientPatch(state, locks, archetype),
        );
      },
      toggleRandomizerLock: (section) => {
        set((state) => ({
          locks: {
            ...state.locks,
            [section]: !state.locks[section],
          },
        }));
      },
    }),
    {
      name: 'ca2-randomizer-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        locks: state.locks,
      }),
      merge: (persistedState, currentState) => {
        const persistedRandomizerState =
          persistedState as Partial<RandomizerState> | undefined;

        return {
          ...currentState,
          ...persistedRandomizerState,
          locks: {
            ...initialLocks,
            ...persistedRandomizerState?.locks,
          },
        };
      },
    },
  ),
);

function createRandomInstrumentPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const patch: Partial<InstrumentState> = {};

  if (!locks.rule) {
    Object.assign(patch, createRandomRulePatch());
  }

  if (!locks.seed) {
    Object.assign(patch, createRandomSeedPatch(state));
  }

  if (!locks.visual) {
    Object.assign(patch, createRandomVisualPatch(state, locks));
  }

  return patch;
}

function createRandomRulePatch(): Partial<InstrumentState> {
  return {
    rule: pickRandomRulePreset(),
  };
}

function createRandomSeedPatch(state: InstrumentState): Partial<InstrumentState> {
  const seedPreset = pickRandomSeedPreset();
  const seedSettings = createSeedSettingsFromPreset(seedPreset, state.gridMetrics);

  return {
    seedApplyToken: state.seedApplyToken + 1,
    ...createSeedStatePatch(seedSettings),
  };
}

function createRandomVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : createRandomBackgroundColor();
  const includeBackgroundColor = !locks.backgroundColor;
  const shadingMode = locks.shadingMode
    ? state.shadingMode
    : pickRandomGradientShadingMode();

  if (shadingMode === 'lifecycle') {
    return createRandomLifecycleVisualPatch(
      locks,
      backgroundColor,
      includeBackgroundColor,
      !locks.shadingMode,
    );
  }

  const nextShadingMode =
    !locks.shadingMode && (shadingMode === 'age' || shadingMode === 'decay')
      ? shadingMode
      : undefined;

  return createRandomIndependentGradientVisualPatch(
    locks,
    backgroundColor,
    includeBackgroundColor,
    nextShadingMode,
  );
}

function createRandomIndependentGradientVisualPatch(
  locks: RandomizerLocks,
  backgroundColor: string,
  includeBackgroundColor: boolean,
  shadingMode?: Extract<ShadingMode, 'age' | 'decay'>,
): Partial<InstrumentState> {
  const ageVisual = createRandomAgeGradient({ backgroundColor });
  const decayVisual = createRandomDecayGradient({ backgroundColor });

  return {
    ...(includeBackgroundColor ? { backgroundColor } : {}),
    monoColor: createRandomMonoColor(backgroundColor, ageVisual.ageGradientStops),
    ageGradientStops: ageVisual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: ageVisual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: ageVisual.ageLoop }),
    decayAliveColor: decayVisual.decayAliveColor,
    decayGradientStops: decayVisual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: decayVisual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: decayVisual.decayLoop }),
    ...(shadingMode ? { shadingMode } : {}),
  };
}

function createRandomLifecycleVisualPatch(
  locks: RandomizerLocks,
  backgroundColor: string,
  includeBackgroundColor: boolean,
  includeShadingMode: boolean,
): Partial<InstrumentState> {
  const visual = createRandomLifecycleGradient({ backgroundColor });

  return {
    ...(includeBackgroundColor ? { backgroundColor } : {}),
    monoColor: createRandomMonoColor(backgroundColor, visual.ageGradientStops),
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: visual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: visual.decayLoop }),
    ...(includeShadingMode ? { shadingMode: 'lifecycle' as const } : {}),
  };
}

function createRandomAgeGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype?: AgeGradientArchetypeId,
): Partial<InstrumentState> {
  const visual = createRandomAgeGradient({
    archetype,
    backgroundColor: state.backgroundColor,
  });

  return {
    monoColor: createRandomMonoColor(state.backgroundColor, visual.ageGradientStops),
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
  };
}

function createRandomAgeGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    ageGradientStops: createRandomAgeGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.ageGradientStops,
    }),
  };
}

function createRandomDecayGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype?: DecayGradientArchetypeId,
): Partial<InstrumentState> {
  const visual = createRandomDecayGradient({
    archetype,
    backgroundColor: state.backgroundColor,
  });

  return {
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: visual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: visual.decayLoop }),
  };
}

function createRandomDecayGradientStopColorsPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    decayGradientStops: createRandomDecayGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.decayGradientStops,
    }),
  };
}

function createRandomLifecycleGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype?: LifecycleGradientArchetypeId,
): Partial<InstrumentState> {
  const visual = createRandomLifecycleGradient({
    archetype,
    backgroundColor: state.backgroundColor,
  });

  return {
    monoColor: createRandomMonoColor(state.backgroundColor, visual.ageGradientStops),
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: visual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: visual.decayLoop }),
  };
}

function pickRandomGradientShadingMode(): Extract<ShadingMode, 'age' | 'lifecycle' | 'decay'> {
  return choose(['age', 'lifecycle', 'decay'] as const);
}

function pickRandomRulePreset() {
  return RULE_PRESETS[Math.floor(Math.random() * RULE_PRESETS.length)] ?? DEFAULT_RULE;
}

function pickRandomSeedPreset() {
  return SEED_PRESETS[Math.floor(Math.random() * SEED_PRESETS.length)] ?? SEED_PRESETS[0];
}

function choose<T>(options: readonly T[]) {
  return options[Math.floor(Math.random() * options.length)];
}

function createSeedSettingsFromPreset(preset: SeedPreset, gridMetrics: GridMetrics): SeedSettings {
  return {
    patternId: preset.patternId,
    seedValue: preset.seedValue ?? createSeedValue(),
    parameters: clampSeedParameters(preset.patternId, preset.parameters, gridMetrics),
  };
}

function createSeedStatePatch(settings: SeedSettings) {
  return {
    seedPatternId: settings.patternId,
    seedParameters: settings.parameters,
    seedValue: settings.seedValue,
  };
}
