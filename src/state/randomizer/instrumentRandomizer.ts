import type { InstrumentState } from '../instrument/instrumentTypes';
import { createRandomRegionLayoutPatch } from './regionRandomizer';
import {
  createFocusRegionBRulePatch,
  createFocusRulePatch,
} from './ruleRandomizer';
import {
  createFocusSeedPatch,
  createLockedSeedPatch,
} from './seedRandomizer';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';
import { createGlobalVisualPatch } from './visualRandomizer';
import type { VisualFamilyGenerationPlan } from './visualFamilyRandomizer';
import type { TonalVisualPlan } from '../../visual/tonalGradientGenerator';

// Global rolls read only the Focus, the curated-rule preference, and locks;
// section selectors steer their own shuffles.
export function createRandomInstrumentPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
  preferCuratedRules: boolean,
  seedLockBehavior: SeedLockBehavior,
  visualRandomizerOverride: VisualRandomizerOverride,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
  tonalPlan?: TonalVisualPlan,
): Partial<InstrumentState> {
  const patch: Partial<InstrumentState> = {};
  let workingState = state;
  const applySectionPatch = (sectionPatch: Partial<InstrumentState>) => {
    Object.assign(patch, sectionPatch);
    workingState = { ...workingState, ...sectionPatch };
  };

  if (!locks.rule) {
    applySectionPatch(createFocusRulePatch(workingState, {
      focus,
      preferCuratedRules,
      randomizeNeighborhood: !locks.ruleNeighborhood,
    }));
  }

  if (workingState.ruleSplit.enabled && !locks.regionBRule) {
    applySectionPatch(createFocusRegionBRulePatch(workingState, {
      focus,
      preferCuratedRules,
    }));
  }

  if (workingState.ruleSplit.enabled && !locks.regionLayout) {
    applySectionPatch(createRandomRegionLayoutPatch(workingState, focus));
  }

  applySectionPatch(createGlobalSeedPatch(
    workingState,
    locks,
    focus,
    seedLockBehavior,
  ));

  if (!locks.visual) {
    applySectionPatch(createGlobalVisualPatch(
      workingState,
      locks,
      focus,
      visualRandomizerOverride,
      visualFamilyPlan,
      tonalPlan,
    ));
  }

  return patch;
}

function createGlobalSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
  seedLockBehavior: SeedLockBehavior,
): Partial<InstrumentState> {
  return locks.seed
    ? createLockedSeedPatch(state, seedLockBehavior)
    : createFocusSeedPatch(state, locks, focus);
}
