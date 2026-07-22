import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  MOORE8_RULE_ARCHETYPES,
  type RuleArchetypeId,
} from '../constants/rulePresets';
import type {
  AgeGradientArchetypeId,
  DecayGradientArchetypeId,
  LifecycleGradientArchetypeId,
  ShadingMode,
} from '../constants/visualPresets';
import {
  SEED_AGE_STAMP_OPTIONS,
  type SeedAgeStampMode,
} from '../constants/seedOptions';
import {
  createRandomizedSeedSettings,
  type SeedRandomizerTarget,
} from '../simulation/seeding/seedPresetRandomizer';
import { getSeedPattern } from '../simulation/seeding/seedPatterns';
import { SEED_PRESETS } from '../simulation/seeding/seedPresets';
import type { SeedSettings } from '../simulation/seeding/seedTypes';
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
  createTonalGradientVisual,
  TONAL_GRADIENT_ARCHETYPES,
  type TonalGradientArchetypeSelection,
  type TonalGradientProfile,
} from '../visual/tonalGradientGenerator';
import {
  createRandomMoore8Rule,
  createRandomStructuredMoore8Rule,
} from '../simulation/rules/moore8RuleRandomizer';
import {
  NATIVE_RULE_ARCHETYPES,
  createRandomNeighborhoodRule,
  type NativeRuleArchetypeId,
  type RuleRandomizerArchetypeHint,
} from '../simulation/rules/neighborhoodRuleRandomizer';
import {
  DEFAULT_RULE_NEIGHBORHOOD,
  RULE_NEIGHBORHOODS,
  type RuleNeighborhoodId,
} from '../simulation/rules/ruleNeighborhood';
import {
  applyInstrumentRandomizerPatch,
  selectHasMultipleLineages,
  type InstrumentState,
  useInstrumentStore,
} from './useInstrumentStore';
import type { InstrumentSessionSnapshotSource } from './snapshots/snapshotTypes';
import { choose, pickWeighted, randomInteger } from '../utilities/randomUtils';

export type RandomizerLockSection =
  | 'ageLength'
  | 'ageLoop'
  | 'backgroundColor'
  | 'decayLength'
  | 'decayLoop'
  | 'seed'
  | 'seedAgeStamp'
  | 'seedMode'
  | 'seedVariant'
  | 'shadingMode'
  | 'visual'
  | 'rule'
  | 'ruleNeighborhood';

export type RandomizerLocks = Record<RandomizerLockSection, boolean>;
export type SeedLockBehavior = 'keep-grid' | 'reapply';

export type AgeGradientArchetypeSelection = 'any' | AgeGradientArchetypeId;
export type DecayGradientArchetypeSelection = 'any' | DecayGradientArchetypeId;
export type LifecycleGradientArchetypeSelection = 'any' | LifecycleGradientArchetypeId;
export type RuleArchetypeSelection = 'any' | RuleArchetypeId | NativeRuleArchetypeId;
export type InstrumentArchetypeSelection = 'any' | 'structured';
export type VisualRandomizerOverride = 'none' | 'lineage-tonal';

export type RandomizerArchetypeTarget =
  | 'instrument'
  | 'rule'
  | 'ageGradient'
  | 'decayGradient'
  | 'lifecycleGradient'
  | 'tonalGradient';

export type RandomizerArchetypes = {
  instrument: InstrumentArchetypeSelection;
  rule: RuleArchetypeSelection;
  ageGradient: AgeGradientArchetypeSelection;
  decayGradient: DecayGradientArchetypeSelection;
  lifecycleGradient: LifecycleGradientArchetypeSelection;
  tonalGradient: TonalGradientArchetypeSelection;
};

export type RandomizerState = {
  locks: RandomizerLocks;
  archetypes: RandomizerArchetypes;
  seedLockBehavior: SeedLockBehavior;
  visualRandomizerOverride: VisualRandomizerOverride;
};

export type RandomizerActions = {
  randomizeInstrument: () => void;
  randomizeAllInstrument: () => void;
  randomizeSeedSection: () => void;
  randomizeVisualSection: () => void;
  randomizeRuleSection: () => void;
  randomizeRuleForCurrentNeighborhood: () => void;
  randomizeAgeGradient: () => void;
  randomizeAgeGradientStopColors: () => void;
  randomizeDecayGradient: () => void;
  randomizeDecayGradientStopColors: () => void;
  randomizeLifecycleGradient: () => void;
  generateLineageTonalGradient: () => void;
  setRandomizerArchetype: <TTarget extends RandomizerArchetypeTarget>(
    target: TTarget,
    archetype: RandomizerArchetypes[TTarget],
  ) => void;
  resetRandomizerArchetypes: () => void;
  resetRandomizerLocks: () => void;
  setSeedLockBehavior: (behavior: SeedLockBehavior) => void;
  setVisualRandomizerOverride: (override: VisualRandomizerOverride) => void;
  toggleRandomizerLock: (section: RandomizerLockSection) => void;
};

export type RandomizerStore = RandomizerState & RandomizerActions;

type GlobalRandomizerContext = {
  instrumentArchetype: InstrumentArchetypeSelection;
  locks: RandomizerLocks;
  archetypes: RandomizerArchetypes;
  seedLockBehavior: SeedLockBehavior;
  visualRandomizerOverride: VisualRandomizerOverride;
};

type GradientShadingMode = Extract<ShadingMode, 'age' | 'lifecycle' | 'decay'>;

type GlobalVisualRandomizerProfile = {
  shadingModes: readonly GradientShadingMode[];
  ageLengthRange?: readonly [min: number, max: number];
  ageLoop?: boolean;
};

const ANY_GLOBAL_VISUAL_PROFILE: GlobalVisualRandomizerProfile = {
  shadingModes: ['age', 'lifecycle', 'decay'],
};

const STRUCTURED_GLOBAL_VISUAL_PROFILE: GlobalVisualRandomizerProfile = {
  shadingModes: ['age', 'lifecycle'],
  ageLengthRange: [6, 28],
  ageLoop: false,
};

const initialLocks: RandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  decayLength: false,
  decayLoop: false,
  rule: false,
  ruleNeighborhood: true,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedVariant: false,
  shadingMode: false,
  visual: false,
};

const forceUnlockedLocks: RandomizerLocks = {
  ageLength: false,
  ageLoop: false,
  backgroundColor: false,
  decayLength: false,
  decayLoop: false,
  rule: false,
  ruleNeighborhood: false,
  seed: false,
  seedAgeStamp: false,
  seedMode: false,
  seedVariant: false,
  shadingMode: false,
  visual: false,
};

const initialArchetypes: RandomizerArchetypes = {
  instrument: 'any',
  rule: 'any',
  ageGradient: 'any',
  decayGradient: 'any',
  lifecycleGradient: 'any',
  tonalGradient: 'any',
};

const initialSeedLockBehavior: SeedLockBehavior = 'keep-grid';
const initialVisualRandomizerOverride: VisualRandomizerOverride = 'none';

export const useRandomizerStore = create<RandomizerStore>()(
  persist(
    (set, get) => ({
      locks: initialLocks,
      archetypes: initialArchetypes,
      seedLockBehavior: initialSeedLockBehavior,
      visualRandomizerOverride: initialVisualRandomizerOverride,
      randomizeInstrument: () => {
        const {
          archetypes,
          locks,
          seedLockBehavior,
          visualRandomizerOverride,
        } = get();

        applyRuleNeighborhoodChangingPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(
            state,
            locks,
            archetypes,
            seedLockBehavior,
            visualRandomizerOverride,
          ),
        );
      },
      randomizeAllInstrument: () => {
        const { archetypes, visualRandomizerOverride } = get();

        applyRuleNeighborhoodChangingPatch('instrument-randomizer', (state) =>
          createRandomInstrumentPatch(
            state,
            forceUnlockedLocks,
            archetypes,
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
        const { archetypes, locks, visualRandomizerOverride } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createSectionVisualPatch(
            state,
            locks,
            archetypes,
            visualRandomizerOverride,
          ),
        );
      },
      randomizeRuleSection: () => {
        const { archetypes, locks } = get();

        applyRuleNeighborhoodChangingPatch('rule-randomizer', (state) =>
          createRandomRulePatch(state, resolveRuleArchetype(archetypes), {
            randomizeNeighborhood: !locks.ruleNeighborhood,
          }),
        );
      },
      randomizeRuleForCurrentNeighborhood: () => {
        const { archetypes } = get();

        applyInstrumentRandomizerPatch('rule-randomizer', (state) =>
          createRandomRulePatch(state, resolveRuleArchetype(archetypes), {
            randomizeNeighborhood: false,
          }),
        );
      },
      randomizeAgeGradient: () => {
        const { archetypes, locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientPatch(
            state,
            locks,
            resolveAgeArchetype(archetypes),
          ),
        );
      },
      randomizeAgeGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomAgeGradientStopColorsPatch(state),
        );
      },
      randomizeDecayGradient: () => {
        const { archetypes, locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientPatch(
            state,
            locks,
            resolveDecayArchetype(archetypes),
          ),
        );
      },
      randomizeDecayGradientStopColors: () => {
        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomDecayGradientStopColorsPatch(state),
        );
      },
      randomizeLifecycleGradient: () => {
        const { archetypes, locks } = get();

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createRandomLifecycleGradientPatch(
            state,
            locks,
            resolveLifecycleArchetype(archetypes),
          ),
        );
      },
      generateLineageTonalGradient: () => {
        const { archetypes, locks } = get();

        if (!selectHasMultipleLineages(useInstrumentStore.getState())) {
          return;
        }

        applyInstrumentRandomizerPatch('visual-randomizer', (state) =>
          createLineageTonalGradientPatch(
            state,
            locks,
            archetypes.tonalGradient,
          ),
        );
      },
      setRandomizerArchetype: (target, archetype) => {
        if (target === 'instrument' && archetype !== 'any') {
          pinRuleNeighborhoodToDefault();
        }

        set((state) => ({
          archetypes: {
            ...state.archetypes,
            [target]: archetype,
          },
        }));
      },
      resetRandomizerArchetypes: () => {
        set({ archetypes: { ...initialArchetypes } });
      },
      resetRandomizerLocks: () => {
        set({ locks: { ...initialLocks } });
      },
      setSeedLockBehavior: (seedLockBehavior) => {
        set({ seedLockBehavior });
      },
      setVisualRandomizerOverride: (visualRandomizerOverride) => {
        set({
          visualRandomizerOverride:
            visualRandomizerOverride === 'lineage-tonal' &&
            !selectHasMultipleLineages(useInstrumentStore.getState())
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
        archetypes: state.archetypes,
        seedLockBehavior: state.seedLockBehavior,
        visualRandomizerOverride: state.visualRandomizerOverride,
      }),
      merge: (persistedState, currentState) => {
        const persistedRandomizerState =
          persistedState as Partial<RandomizerState> | undefined;

        return {
          ...currentState,
          ...persistedRandomizerState,
          locks: normalizeRandomizerLocks(persistedRandomizerState?.locks),
          archetypes: {
            ...initialArchetypes,
            ...persistedRandomizerState?.archetypes,
            instrument: normalizeInstrumentArchetype(
              persistedRandomizerState?.archetypes?.instrument,
            ),
            rule: normalizeRuleArchetype(
              persistedRandomizerState?.archetypes?.rule,
            ),
            tonalGradient: normalizeTonalGradientArchetype(
              persistedRandomizerState?.archetypes?.tonalGradient,
            ),
          },
          seedLockBehavior: normalizeSeedLockBehavior(
            persistedRandomizerState?.seedLockBehavior,
          ),
          visualRandomizerOverride: selectHasMultipleLineages(
            useInstrumentStore.getState(),
          )
            ? normalizeVisualRandomizerOverride(
                persistedRandomizerState?.visualRandomizerOverride,
              )
            : initialVisualRandomizerOverride,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (state?.archetypes.instrument !== 'any') {
          pinRuleNeighborhoodToDefault();
        }
      },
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

function applyRuleNeighborhoodChangingPatch(
  source: InstrumentSessionSnapshotSource,
  createPatch: (state: InstrumentState) => Partial<InstrumentState>,
) {
  const previousRuleNeighborhood = useInstrumentStore.getState().ruleNeighborhood;

  applyInstrumentRandomizerPatch(source, createPatch);

  const nextRuleNeighborhood = useInstrumentStore.getState().ruleNeighborhood;

  if (previousRuleNeighborhood !== nextRuleNeighborhood) {
    resetRuleArchetypeToAny();
  }
}

export function resetRuleArchetypeToAny() {
  useRandomizerStore.setState((state) => {
    if (state.archetypes.rule === 'any') {
      return state;
    }

    return {
      archetypes: {
        ...state.archetypes,
        rule: 'any',
      },
    };
  });
}

function pinRuleNeighborhoodToDefault() {
  const { ruleNeighborhood, setRuleNeighborhood } = useInstrumentStore.getState();

  if (ruleNeighborhood !== DEFAULT_RULE_NEIGHBORHOOD) {
    setRuleNeighborhood(DEFAULT_RULE_NEIGHBORHOOD);
    resetRuleArchetypeToAny();
  }
}

function createRandomInstrumentPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetypes: RandomizerArchetypes,
  seedLockBehavior: SeedLockBehavior,
  visualRandomizerOverride: VisualRandomizerOverride,
): Partial<InstrumentState> {
  const context: GlobalRandomizerContext = {
    instrumentArchetype: archetypes.instrument,
    locks,
    archetypes,
    seedLockBehavior,
    visualRandomizerOverride,
  };
  const patch: Partial<InstrumentState> = {};
  let workingState = state;
  const applySectionPatch = (sectionPatch: Partial<InstrumentState>) => {
    Object.assign(patch, sectionPatch);
    workingState = { ...workingState, ...sectionPatch };
  };

  if (!locks.rule) {
    applySectionPatch(createGlobalRulePatch(workingState, context));
  }

  applySectionPatch(createGlobalSeedPatch(workingState, context));

  if (!locks.visual) {
    applySectionPatch(createGlobalVisualPatch(workingState, context));
  }

  return patch;
}

function createGlobalRulePatch(
  state: InstrumentState,
  context: GlobalRandomizerContext,
): Partial<InstrumentState> {
  switch (context.instrumentArchetype) {
    case 'any':
      return createRandomRulePatch(
        state,
        resolveRuleArchetype(context.archetypes),
        { randomizeNeighborhood: !context.locks.ruleNeighborhood },
      );
    case 'structured':
      return {
        ruleNeighborhood: DEFAULT_RULE_NEIGHBORHOOD,
        rule: createRandomStructuredMoore8Rule(),
      };
  }
}

function createGlobalSeedPatch(
  state: InstrumentState,
  context: GlobalRandomizerContext,
): Partial<InstrumentState> {
  if (context.locks.seed) {
    return createLockedSeedPatch(state, context.seedLockBehavior);
  }

  switch (context.instrumentArchetype) {
    case 'any':
      return createRandomSeedPatch(state, context.locks);
    case 'structured':
      return createStructuredSeedPatch(state, context.locks);
  }
}

function createGlobalVisualPatch(
  state: InstrumentState,
  context: GlobalRandomizerContext,
): Partial<InstrumentState> {
  if (
    context.visualRandomizerOverride === 'lineage-tonal' &&
    selectHasMultipleLineages(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      context.locks,
      context.archetypes.tonalGradient,
      context.instrumentArchetype === 'structured' ? 'structured' : 'default',
    );
  }

  switch (context.instrumentArchetype) {
    case 'any':
      return createRandomVisualPatch(
        state,
        context.locks,
        context.archetypes,
        ANY_GLOBAL_VISUAL_PROFILE,
      );
    case 'structured':
      return createRandomVisualPatch(
        state,
        context.locks,
        context.archetypes,
        STRUCTURED_GLOBAL_VISUAL_PROFILE,
      );
  }
}

function createSectionVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetypes: RandomizerArchetypes,
  visualRandomizerOverride: VisualRandomizerOverride,
): Partial<InstrumentState> {
  if (
    visualRandomizerOverride === 'lineage-tonal' &&
    selectHasMultipleLineages(state)
  ) {
    return createLineageTonalGradientPatch(
      state,
      locks,
      archetypes.tonalGradient,
    );
  }

  return createRandomVisualPatch(state, locks, archetypes);
}

function createRandomRulePatch(
  state: InstrumentState,
  archetype: RuleArchetypeSelection | undefined,
  options: { randomizeNeighborhood: boolean },
): Partial<InstrumentState> {
  const currentArchetype = resolveRuleArchetypeForNeighborhood(
    archetype,
    state.ruleNeighborhood,
  );
  const ruleNeighborhood = options.randomizeNeighborhood
    ? pickRandomRuleNeighborhood()
    : state.ruleNeighborhood;
  const targetArchetype = resolveRuleArchetypeForNeighborhood(
    currentArchetype,
    ruleNeighborhood,
  );

  return {
    rule: createRandomRuleForNeighborhood(ruleNeighborhood, targetArchetype),
    ruleNeighborhood,
  };
}

function createRandomRuleForNeighborhood(
  ruleNeighborhood: RuleNeighborhoodId,
  archetype?: RuleArchetypeSelection,
) {
  return ruleNeighborhood === 'moore8'
    ? createRandomMoore8Rule(resolveMoore8RuleArchetype(archetype))
    : createRandomNeighborhoodRule(
      ruleNeighborhood,
      resolveNativeRuleArchetypeHint(archetype),
    );
}

function createRandomSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const seedSettings = createRandomizedSeedSettings({
    ageStampMode: resolveRandomSeedAgeStampMode(state, locks),
    gridMetrics: state.gridMetrics,
    inverted: state.seedInverted,
    target: resolveSeedRandomizerTarget(state, locks),
  });

  return {
    seedApplyToken: state.seedApplyToken + 1,
    ...createSeedStatePatch(seedSettings),
  };
}

function createLockedSeedPatch(
  state: InstrumentState,
  seedLockBehavior: SeedLockBehavior,
): Partial<InstrumentState> {
  return seedLockBehavior === 'reapply'
    ? { seedApplyToken: state.seedApplyToken + 1 }
    : {};
}

function resolveRandomSeedAgeStampMode(
  state: InstrumentState,
  locks: RandomizerLocks,
) {
  return locks.seedAgeStamp
    ? state.seedAgeStampMode
    : pickRandomSeedAgeStampMode();
}

function resolveSeedRandomizerTarget(
  state: InstrumentState,
  locks: RandomizerLocks,
): SeedRandomizerTarget | undefined {
  if (!locks.seedMode) {
    return undefined;
  }

  const target: SeedRandomizerTarget = {
    patternId: state.seedPatternId,
  };
  const variantParameterId = getSeedPattern(state.seedPatternId).variantParameterId;

  if (locks.seedVariant && variantParameterId) {
    target.variant = String(state.seedParameters[variantParameterId]);
  }

  return target;
}

function createRandomVisualPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetypes: RandomizerArchetypes,
  profile: GlobalVisualRandomizerProfile = ANY_GLOBAL_VISUAL_PROFILE,
): Partial<InstrumentState> {
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : createRandomBackgroundColor();
  const includeBackgroundColor = !locks.backgroundColor;
  const shadingMode = locks.shadingMode
    ? state.shadingMode
    : pickRandomGradientShadingMode(profile.shadingModes);

  const createProfiledPatch = (visualPatch: Partial<InstrumentState>) => ({
    ...visualPatch,
    ...createGlobalVisualProfilePatch(locks, profile),
  });

  if (shadingMode === 'lifecycle') {
    return createProfiledPatch(
      createRandomLifecycleVisualPatch(
        locks,
        archetypes,
        backgroundColor,
        includeBackgroundColor,
        !locks.shadingMode,
      ),
    );
  }

  const nextShadingMode =
    !locks.shadingMode && (shadingMode === 'age' || shadingMode === 'decay')
      ? shadingMode
      : undefined;

  return createProfiledPatch(
    createRandomIndependentGradientVisualPatch(
      locks,
      archetypes,
      backgroundColor,
      includeBackgroundColor,
      nextShadingMode,
    ),
  );
}

function createGlobalVisualProfilePatch(
  locks: RandomizerLocks,
  profile: GlobalVisualRandomizerProfile,
): Partial<InstrumentState> {
  return {
    ...(!locks.ageLength && profile.ageLengthRange
      ? { ageLength: randomInteger(...profile.ageLengthRange) }
      : {}),
    ...(!locks.ageLoop && profile.ageLoop !== undefined
      ? { ageLoop: profile.ageLoop }
      : {}),
  };
}

function createRandomIndependentGradientVisualPatch(
  locks: RandomizerLocks,
  archetypes: RandomizerArchetypes,
  backgroundColor: string,
  includeBackgroundColor: boolean,
  shadingMode?: Extract<ShadingMode, 'age' | 'decay'>,
): Partial<InstrumentState> {
  const ageVisual = createRandomAgeGradient({
    archetype: resolveAgeArchetype(archetypes),
    backgroundColor,
  });
  const decayVisual = createRandomDecayGradient({
    archetype: resolveDecayArchetype(archetypes),
    backgroundColor,
  });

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
  archetypes: RandomizerArchetypes,
  backgroundColor: string,
  includeBackgroundColor: boolean,
  includeShadingMode: boolean,
): Partial<InstrumentState> {
  const visual = createRandomLifecycleGradient({
    archetype: resolveLifecycleArchetype(archetypes),
    backgroundColor,
  });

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

function createStructuredSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const structuredPresetIds = new Set([
    'canvas-border',
    'horizontal-bars',
    'nested-boxes',
    'single-horizontal',
    'single-vertical',
    'square-frame',
    'vertical-bars',
  ]);
  const structuredPresets = SEED_PRESETS.filter((preset) =>
    structuredPresetIds.has(preset.id) ||
    (preset.patternId === 'lattice' && preset.id !== 'offset-cross'),
  );
  const target = resolveSeedRandomizerTarget(state, locks);
  const seedSettings = createRandomizedSeedSettings({
    ageStampMode: resolveRandomSeedAgeStampMode(state, locks),
    gridMetrics: state.gridMetrics,
    inverted: state.seedInverted,
    presets: target ? SEED_PRESETS : structuredPresets,
    target,
  });

  return {
    seedApplyToken: state.seedApplyToken + 1,
    ...createSeedStatePatch(seedSettings),
  };
}

function resolveAgeArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.ageGradient === 'any'
    ? undefined
    : archetypes.ageGradient;
}

function resolveDecayArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.decayGradient === 'any'
    ? undefined
    : archetypes.decayGradient;
}

function resolveLifecycleArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.lifecycleGradient === 'any'
    ? undefined
    : archetypes.lifecycleGradient;
}

function resolveRuleArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.rule === 'any'
    ? undefined
    : archetypes.rule;
}

function normalizeRuleArchetype(
  archetype: RuleArchetypeSelection | undefined,
): RuleArchetypeSelection {
  if (
    archetype !== undefined &&
    (archetype === 'any' ||
      MOORE8_RULE_ARCHETYPES.some((option) => option.id === archetype) ||
      NATIVE_RULE_ARCHETYPES.some((option) => option.id === archetype))
  ) {
    return archetype;
  }

  return initialArchetypes.rule;
}

function resolveMoore8RuleArchetype(
  archetype: RuleArchetypeSelection | undefined,
) {
  return isMoore8RuleArchetype(archetype)
    ? archetype
    : undefined;
}

function resolveNativeRuleArchetypeHint(
  archetype: RuleArchetypeSelection | undefined,
): RuleRandomizerArchetypeHint | undefined {
  return isNativeRuleArchetype(archetype)
    ? archetype
    : undefined;
}

function resolveRuleArchetypeForNeighborhood(
  archetype: RuleArchetypeSelection | undefined,
  ruleNeighborhood: RuleNeighborhoodId,
): RuleArchetypeSelection | undefined {
  if (ruleNeighborhood === 'moore8') {
    return resolveMoore8RuleArchetype(archetype);
  }

  return resolveNativeRuleArchetypeHint(archetype);
}

function isMoore8RuleArchetype(
  archetype: RuleArchetypeSelection | undefined,
): archetype is RuleArchetypeId {
  return archetype !== undefined &&
    archetype !== 'any' &&
    MOORE8_RULE_ARCHETYPES.some((option) => option.id === archetype);
}

function isNativeRuleArchetype(
  archetype: RuleArchetypeSelection | undefined,
): archetype is NativeRuleArchetypeId {
  return archetype !== undefined &&
    archetype !== 'any' &&
    NATIVE_RULE_ARCHETYPES.some((option) => option.id === archetype);
}

function normalizeInstrumentArchetype(
  archetype: InstrumentArchetypeSelection | undefined,
): InstrumentArchetypeSelection {
  return archetype === 'structured' ? archetype : initialArchetypes.instrument;
}

function normalizeTonalGradientArchetype(
  archetype: TonalGradientArchetypeSelection | undefined,
): TonalGradientArchetypeSelection {
  if (
    archetype !== undefined &&
    (archetype === 'any' ||
      TONAL_GRADIENT_ARCHETYPES.some((option) => option.id === archetype))
  ) {
    return archetype;
  }

  return initialArchetypes.tonalGradient;
}

function createLineageTonalGradientPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetype: TonalGradientArchetypeSelection,
  profile: TonalGradientProfile = 'default',
): Partial<InstrumentState> {
  const visual = createTonalGradientVisual({
    archetype,
    profile,
    purpose: 'lineage',
  });

  return {
    ...(visual.backgroundColor === state.backgroundColor
      ? {}
      : { backgroundColor: visual.backgroundColor }),
    monoColor: visual.monoColor,
    shadingMode: visual.shadingMode,
    lineageColorEnabled: true,
    lineageMixAmount: 1,
    ageGradientStops: visual.ageGradientStops,
    ...(locks.ageLength ? {} : { ageLength: visual.ageLength }),
    ...(locks.ageLoop ? {} : { ageLoop: visual.ageLoop }),
    decayAliveColor: visual.decayAliveColor,
    decayGradientStops: visual.decayGradientStops,
    ...(locks.decayLength ? {} : { decayLength: visual.decayLength }),
    ...(locks.decayLoop ? {} : { decayLoop: visual.decayLoop }),
  };
}

function normalizeSeedLockBehavior(
  behavior: SeedLockBehavior | undefined,
): SeedLockBehavior {
  return behavior === 'reapply' ? behavior : initialSeedLockBehavior;
}

function normalizeVisualRandomizerOverride(
  override: VisualRandomizerOverride | undefined,
): VisualRandomizerOverride {
  return override === 'lineage-tonal'
    ? override
    : initialVisualRandomizerOverride;
}

function normalizeRandomizerLocks(
  locks: Partial<RandomizerLocks> | undefined,
): RandomizerLocks {
  const normalizedLocks = {
    ...initialLocks,
    ...locks,
  };

  if (normalizedLocks.seedVariant) {
    normalizedLocks.seedMode = true;
  }

  return normalizedLocks;
}

function toggleLockWithDependencies(
  locks: RandomizerLocks,
  section: RandomizerLockSection,
): RandomizerLocks {
  const nextLocks = {
    ...locks,
    [section]: !locks[section],
  };

  if (section === 'seedVariant' && nextLocks.seedVariant) {
    nextLocks.seedMode = true;
  }

  if (section === 'seedMode' && !nextLocks.seedMode) {
    nextLocks.seedVariant = false;
  }

  return nextLocks;
}

function pickRandomRuleNeighborhood() {
  return choose(RULE_NEIGHBORHOODS).id;
}

function pickRandomGradientShadingMode(
  shadingModes: readonly GradientShadingMode[] = ANY_GLOBAL_VISUAL_PROFILE.shadingModes,
) {
  return choose(shadingModes);
}

function createSeedStatePatch(settings: SeedSettings) {
  return {
    seedAgeStampMode: settings.ageStampMode,
    seedInverted: settings.inverted,
    seedPatternId: settings.patternId,
    seedParameters: settings.parameters,
    seedValue: settings.seedValue,
  };
}

function pickRandomSeedAgeStampMode() {
  return pickWeighted<SeedAgeStampMode>(
    SEED_AGE_STAMP_OPTIONS.map(({ value }) => ({
      value,
      weight: value === 'none' ? 0.5 : 0.1,
    })),
  );
}
