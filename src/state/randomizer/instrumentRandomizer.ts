import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import type { InstrumentState } from '../instrument/instrumentTypes';
import {
  createRandomRegionLayoutPatch,
  createRegionPairingLayoutPatch,
} from './regionRandomizer';
import {
  getRegionBExcludedPresetIds,
  getRegionRuleRoles,
  isRiversLavaPreset,
} from './regionPairings';
import type { RegionPairingId } from './randomizerStrategyTypes';
import {
  createFocusRegionBRulePatch,
  createFocusRulePatch,
  createOppositeRegionBRulePatch,
} from './ruleRandomizer';
import {
  createFocusSeedPatch,
  createSeedAgeStampRampPatch,
  createLockedSeedPatch,
  hasRegionASeedBox,
} from './seedRandomizer';
import type {
  InstrumentRandomizerFocus,
  RandomizerLocks,
  SeedLockBehavior,
  VisualRandomizerOverride,
} from './randomizerTypes';
import type { SpecimenId } from '../../constants/specimens';
import { createSpecimenRulePatch } from './specimenRandomizer';
import { createGlobalVisualPatch } from './visualRandomizer';
import { ageGradientStartsOnColor, isCoronaBoilingRecipe } from './coronaLook';
import type { VisualFamilyGenerationPlan } from './visualFamilyRandomizer';
import type { TonalVisualPlan } from '../../visual/tonalGradientGenerator';

// Global rolls read only the Focus, the curated-rule preference, and locks;
// section selectors steer their own shuffles. A Regions roll also takes the
// pairing it rolls (regionPairings.ts), and a Specimens roll the specimen it
// chose (specimenRandomizer.ts), whose rule and seed it rolls.
export function createRandomInstrumentPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
  focus: InstrumentRandomizerFocus,
  preferCuratedRules: boolean,
  seedLockBehavior: SeedLockBehavior,
  visualRandomizerOverride: VisualRandomizerOverride,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
  tonalPlan?: TonalVisualPlan,
  regionPairing: RegionPairingId = 'corona',
  specimenId?: SpecimenId,
): Partial<InstrumentState> {
  const roles = getRegionRuleRoles(focus, regionPairing);
  const patch: Partial<InstrumentState> = {};
  let workingState = state;
  const applySectionPatch = (sectionPatch: Partial<InstrumentState>) => {
    Object.assign(patch, sectionPatch);
    workingState = { ...workingState, ...sectionPatch };
  };

  applySectionPatch(createRollRegionsPatch(state, focus));

  // A specimen brings its own rule; Specimens never rolls a rule of its own
  // (its rolls always carry a specimen, specimenRandomizer.ts).
  if (focus === 'specimens') {
    if (!locks.rule && specimenId !== undefined) {
      applySectionPatch(createSpecimenRulePatch(workingState, specimenId));
    }
  } else if (!locks.rule) {
    applySectionPatch(createFocusRulePatch(workingState, {
      focus: roles.inside,
      preferCuratedRules,
      randomizeNeighborhood: !locks.ruleNeighborhood,
      blendAllowed: focus !== 'regions'
        || canBlendRegionInside(workingState, locks, regionPairing, visualFamilyPlan),
      // A Rivers lava preset always grows lava.
      blendForced: focus === 'regions'
        && regionPairing === 'rivers'
        && isRiversLavaPreset(visualFamilyPlan?.preset),
    }));
  }

  if (workingState.ruleSplit.enabled && !locks.regionBRule) {
    applySectionPatch(roles.outside === 'opposite'
      ? createOppositeRegionBRulePatch(workingState)
      : createFocusRegionBRulePatch(workingState, {
          focus: roles.outside,
          preferCuratedRules,
          excludedPresetIds: focus === 'regions'
            ? getRegionBExcludedPresetIds(regionPairing, workingState)
            : [],
        }));
  }

  if (workingState.ruleSplit.enabled && !locks.regionLayout) {
    applySectionPatch(focus === 'regions'
      ? createRegionPairingLayoutPatch(workingState, regionPairing)
      : createRandomRegionLayoutPatch(workingState, focus));
  }

  applySectionPatch(createGlobalSeedPatch(
    workingState,
    locks,
    focus,
    seedLockBehavior,
    specimenId,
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

  // The ramp waits for the visual, which settles whether Age loops.
  if (!locks.seed) {
    applySectionPatch(createSeedAgeStampRampPatch(workingState, locks, focus));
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

// A Regions pairing's inside blend needs its look: Corona's boiling sun (below)
// and Rivers' lava, which rolls only with a lava recipe this roll picked.
// Other pairings have no inside blend.
function canBlendRegionInside(
  state: InstrumentState,
  locks: RandomizerLocks,
  pairing: RegionPairingId,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
) {
  switch (pairing) {
    case 'corona':
      return canBoilCoronaSun(state, locks, visualFamilyPlan);
    case 'rivers': {
      const lavaRecipes: readonly string[] =
        RANDOMIZER_CONFIG['2d'].regionPairing.rivers.lavaRecipes;

      return !locks.visual
        && visualFamilyPlan !== undefined
        && lavaRecipes.includes(visualFamilyPlan.strategy);
    }
    default:
      return false;
  }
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
  specimenId?: SpecimenId,
): Partial<InstrumentState> {
  return locks.seed
    ? createLockedSeedPatch(state, seedLockBehavior)
    : createFocusSeedPatch(state, locks, focus, specimenId);
}
