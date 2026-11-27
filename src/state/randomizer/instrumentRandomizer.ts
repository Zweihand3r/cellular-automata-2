import type { InstrumentState } from '../instrument/instrumentTypes';
import { createRandomRegionLayoutPatch } from './regionRandomizer';
import {
  createFocusRegionBRulePatch,
  createFocusRulePatch,
} from './ruleRandomizer';
import {
  createFocusSeedPatch,
  createLockedSeedPatch,
  hasRegionASeedBox,
} from './seedRandomizer';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';
import { createGlobalVisualPatch } from './visualRandomizer';
import { ageGradientStartsOnColor, isCoronaBoilingRecipe } from './coronaLook';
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

  applySectionPatch(createRollRegionsPatch(state, focus));

  if (!locks.rule) {
    applySectionPatch(createFocusRulePatch(workingState, {
      focus,
      preferCuratedRules,
      randomizeNeighborhood: !locks.ruleNeighborhood,
      blendAllowed: focus !== 'regions'
        || canBoilCoronaSun(workingState, locks, visualFamilyPlan),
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

// A Regions roll runs regions for itself when they are off, leaving the
// switch off (`ruleSplitTemporarilyEnabled`); the next full roll by another
// focus turns those temporary regions off again. Regions switched on stay on.
function createRollRegionsPatch(
  state: InstrumentState,
  focus: InstrumentRandomizerFocus,
): Partial<InstrumentState> {
  if (focus === 'regions') {
    return state.ruleSplit.enabled
      ? {}
      : {
          ruleSplit: { ...state.ruleSplit, enabled: true },
          ruleSplitTemporarilyEnabled: true,
        };
  }

  return state.ruleSplitTemporarilyEnabled
    ? {
        ruleSplit: { ...state.ruleSplit, enabled: false },
        ruleSplitTemporarilyEnabled: false,
      }
    : {};
}

// A boiling sun needs this roll to seed it with noise covering the sun (an
// unlocked seed and a layout with a box) and a look whose Age starts on a
// colour (coronaLook.ts).
function canBoilCoronaSun(
  state: InstrumentState,
  locks: RandomizerLocks,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
) {
  const seedsSun = !locks.seed
    && !locks.seedMode
    && !locks.seedRegion
    && (!locks.regionLayout || hasRegionASeedBox(state.ruleSplit.selector));

  return seedsSun && (locks.visual
    ? ageGradientStartsOnColor(state)
    : visualFamilyPlan !== undefined
      && isCoronaBoilingRecipe(visualFamilyPlan.strategy));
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
