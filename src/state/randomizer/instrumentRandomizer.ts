import type { InstrumentState } from '../instrument/instrumentTypes';
import {
  createRandomRulePatch,
} from './ruleRandomizer';
import type {
  RuleRandomizerMode,
} from '../../simulation/rules/ruleRandomizerContract';
import {
  createLockedSeedPatch,
  createRandomSeedPatch,
  createStructuredSeedPatch,
} from './seedRandomizer';
import type {
  InstrumentArchetypeSelection,
  RandomizerArchetypes,
  RandomizerLocks,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';
import { createGlobalVisualPatch } from './visualRandomizer';

type GlobalRandomizerContext = {
  instrumentArchetype: InstrumentArchetypeSelection;
  locks: RandomizerLocks;
  ruleMode: RuleRandomizerMode;
  archetypes: RandomizerArchetypes;
  seedLockBehavior: SeedLockBehavior;
  visualRandomizerOverride: VisualRandomizerOverride;
};

export function createRandomInstrumentPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  archetypes: RandomizerArchetypes,
  ruleMode: RuleRandomizerMode,
  seedLockBehavior: SeedLockBehavior,
  visualRandomizerOverride: VisualRandomizerOverride,
): Partial<InstrumentState> {
  const context: GlobalRandomizerContext = {
    instrumentArchetype: archetypes.instrument,
    locks,
    ruleMode,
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
    applySectionPatch(createGlobalVisualPatch(
      workingState,
      context.locks,
      context.archetypes,
      context.instrumentArchetype,
      context.visualRandomizerOverride,
    ));
  }

  return patch;
}

function createGlobalRulePatch(
  state: InstrumentState,
  context: GlobalRandomizerContext,
): Partial<InstrumentState> {
  return createRandomRulePatch(
    state,
    context.ruleMode,
    {
      randomizeNeighborhood: !context.locks.ruleNeighborhood,
      structured: context.instrumentArchetype === 'structured',
    },
  );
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
