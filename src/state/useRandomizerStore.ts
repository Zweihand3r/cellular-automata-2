import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { DEFAULT_RULE, RULE_PRESETS } from '../constants/rulePresets';
import type {
  AgeGradientArchetypeId,
  DecayGradientArchetypeId,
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
import {
  applyInstrumentRandomizerPatch,
  type InstrumentState,
} from './useInstrumentStore';

export type RandomizerLockSection = 'seed' | 'shadingMode' | 'visual' | 'rule';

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
  toggleRandomizerLock: (section: RandomizerLockSection) => void;
};

export type RandomizerStore = RandomizerState & RandomizerActions;

const initialLocks: RandomizerLocks = {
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
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientPatch(state, archetype),
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientStopColorsPatch(state),
        );
      },
      randomizeDecayGradient: (archetype) => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientPatch(state, archetype),
        );
      },
      randomizeDecayGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientStopColorsPatch(state),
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
  const backgroundColor = createRandomBackgroundColor();
  const shadingMode = locks.shadingMode
    ? state.shadingMode
    : pickRandomGradientShadingMode();

  if (shadingMode === 'decay') {
    return createRandomDecayVisualPatch(backgroundColor, !locks.shadingMode);
  }

  if (shadingMode === 'age') {
    return createRandomAgeVisualPatch(backgroundColor, !locks.shadingMode);
  }

  return {
    backgroundColor,
  };
}

function createRandomAgeVisualPatch(
  backgroundColor: string,
  includeShadingMode: boolean,
): Partial<InstrumentState> {
  const visual = createRandomAgeGradient({ backgroundColor });

  return {
    backgroundColor,
    ageGradientStops: visual.ageGradientStops,
    ageLength: visual.ageLength,
    ageLoop: visual.ageLoop,
    ...(includeShadingMode ? { shadingMode: 'age' as const } : {}),
  };
}

function createRandomDecayVisualPatch(
  backgroundColor: string,
  includeShadingMode: boolean,
): Partial<InstrumentState> {
  const visual = createRandomDecayGradient({ backgroundColor });

  return {
    backgroundColor,
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    decayLength: visual.decayLength,
    decayLoop: visual.decayLoop,
    ...(includeShadingMode ? { shadingMode: 'decay' as const } : {}),
  };
}

function createRandomAgeGradientPatch(
  state: InstrumentState,
  archetype?: AgeGradientArchetypeId,
): Partial<InstrumentState> {
  const visual = createRandomAgeGradient({
    archetype,
    backgroundColor: state.backgroundColor,
  });

  return {
    ageGradientStops: visual.ageGradientStops,
    ageLength: visual.ageLength,
    ageLoop: visual.ageLoop,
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
  archetype?: DecayGradientArchetypeId,
): Partial<InstrumentState> {
  const visual = createRandomDecayGradient({
    archetype,
    backgroundColor: state.backgroundColor,
  });

  return {
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    decayLength: visual.decayLength,
    decayLoop: visual.decayLoop,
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

function pickRandomGradientShadingMode(): Extract<ShadingMode, 'age' | 'decay'> {
  return Math.random() < 0.5 ? 'decay' : 'age';
}

function pickRandomRulePreset() {
  return RULE_PRESETS[Math.floor(Math.random() * RULE_PRESETS.length)] ?? DEFAULT_RULE;
}

function pickRandomSeedPreset() {
  return SEED_PRESETS[Math.floor(Math.random() * SEED_PRESETS.length)] ?? SEED_PRESETS[0];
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
