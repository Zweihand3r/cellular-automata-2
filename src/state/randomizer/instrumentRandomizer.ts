import type { InstrumentState } from '../instrument/instrumentTypes';
import { createRandomRegionLayoutPatch } from './regionRandomizer';
import {
  createRandomRegionBRulePatch,
  createRandomRulePatch,
} from './ruleRandomizer';
import {
  createBloomSeedPatch,
  createLockedSeedPatch,
  createRandomSeedPatch,
  createStructuredSeedPatch,
} from './seedRandomizer';
import type {
  InstrumentRandomizerFocus,
  RandomizerStrategies,
  RandomizerLocks,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';
import { createGlobalVisualPatch } from './visualRandomizer';
import type { VisualFamilyGenerationPlan } from './visualFamilyRandomizer';

type GlobalRandomizerContext = {
  instrumentFocus: InstrumentRandomizerFocus;
  locks: RandomizerLocks;
  strategies: RandomizerStrategies;
  seedLockBehavior: SeedLockBehavior;
  visualRandomizerOverride: VisualRandomizerOverride;
};

export function createRandomInstrumentPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  strategies: RandomizerStrategies,
  seedLockBehavior: SeedLockBehavior,
  visualRandomizerOverride: VisualRandomizerOverride,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
): Partial<InstrumentState> {
  const context: GlobalRandomizerContext = {
    instrumentFocus: strategies.instrument,
    locks,
    strategies,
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

  if (workingState.ruleSplit.enabled && !locks.regionBRule) {
    applySectionPatch(createGlobalRegionBRulePatch(workingState, context));
  }

  if (workingState.ruleSplit.enabled && !locks.regionLayout) {
    applySectionPatch(createRandomRegionLayoutPatch(
      workingState,
      context.instrumentFocus,
    ));
  }

  applySectionPatch(createGlobalSeedPatch(workingState, context));

  if (!locks.visual) {
    applySectionPatch(createGlobalVisualPatch(
      workingState,
      context.locks,
      context.strategies,
      context.instrumentFocus,
      context.visualRandomizerOverride,
      visualFamilyPlan,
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
    context.strategies.rule,
    {
      focus: context.instrumentFocus,
      randomizeNeighborhood: !context.locks.ruleNeighborhood,
    },
  );
}

function createGlobalRegionBRulePatch(
  state: InstrumentState,
  context: GlobalRandomizerContext,
): Partial<InstrumentState> {
  return createRandomRegionBRulePatch(
    state,
    context.strategies.rule,
    {
      focus: context.instrumentFocus,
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

  switch (context.instrumentFocus) {
    case 'random':
      return createRandomSeedPatch(state, context.locks);
    case 'structured':
      return createStructuredSeedPatch(state, context.locks);
    case 'bloom':
      return createBloomSeedPatch(state, context.locks);
  }
}
