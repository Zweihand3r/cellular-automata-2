import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  findMatchingRuleCatalogEntry,
  RULE_CATALOG,
  type RuleTrait,
} from '../../constants/rulePresets';
import type { Moore8Rule } from '../../simulation/rules/moore8Rule';
import {
  createRandomNeighborhoodRule,
  createRandomRuleForNeighborCount,
} from '../../simulation/rules/neighborhoodRuleRandomizer';
import {
  createRulePresetSource,
  type OuterTotalisticRule,
  type RuleCatalogEntry,
} from '../../simulation/rules/ruleCatalog';
import {
  createRuleSplitTransition,
} from '../../simulation/rules/ruleSplit';
import {
  ensureCustomOuterTotalisticRule,
} from '../../simulation/rules/ruleCustomization';
import {
  createCuratedRuleRandomizerResult,
  createProceduralRuleRandomizerResult,
  createVariationRuleRandomizerResult,
  resolveRuleRandomizerSource,
  selectCuratedRulePreset,
  selectRuleRandomizerNeighborhood,
  selectRuleStateFamily,
  type RandomSource,
  type RuleRandomizerMode,
  type RuleRandomizerResult,
} from '../../simulation/rules/ruleRandomizerContract';
import {
  RULE_NEIGHBORHOODS,
  createRuleNeighborhoodMask,
  createRuleNeighborhoodPresetMask,
  getActiveRuleNeighborCount,
  getRuleNeighborhood,
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
  type RuleNeighborCount,
  type RuleNeighborhoodId,
  type StandardRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import {
  createRandomRuleStateCount,
} from '../../simulation/rules/ruleStateCountRandomizer';
import { pickWeightedKey } from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type { InstrumentRandomizerFocus } from './randomizerStrategyTypes';

type RuleRandomizationOptions = {
  randomizeNeighborhood: boolean;
  focus?: InstrumentRandomizerFocus;
};

const REGION_B_DISTINCT_RULE_ATTEMPTS = 4;

// Curated and Variation anchors each focus may use; null keeps the whole catalogue.
const FOCUS_CURATED_RULE_TRAITS: Readonly<
  Record<InstrumentRandomizerFocus, readonly RuleTrait[] | null>
> = {
  random: null,
  structured: null,
  bloom: ['blooming'],
};

export function createRandomRulePatch(
  state: InstrumentState,
  mode: RuleRandomizerMode,
  options: RuleRandomizationOptions,
): Partial<InstrumentState> {
  const result = createRuleRandomizerResult(
    state,
    mode,
    options,
  );

  if (result === undefined) {
    return {};
  }

  const nextNeighborhoodId = result.domain.neighborhoodId;
  const currentNeighborhoodId = getRuleNeighborhoodId(
    state.ruleNeighborhoodMask,
  );

  if (!isStandardRuleNeighborhoodId(nextNeighborhoodId)) {
    return {
      rule: createInstrumentRule(result),
      rulePresetSource: null,
    };
  }

  return {
    rule: createInstrumentRule(result),
    rulePresetSource: createRandomRulePresetSource(result),
    previousCustomRuleNeighborhoodMask:
      currentNeighborhoodId === 'custom'
        ? createRuleNeighborhoodMask(state.ruleNeighborhoodMask.offsets)
        : state.previousCustomRuleNeighborhoodMask,
    ruleNeighborhoodMask: createRuleNeighborhoodPresetMask(
      nextNeighborhoodId,
    ),
  };
}

export function createRandomRegionBRulePatch(
  state: InstrumentState,
  mode: RuleRandomizerMode,
  options: Pick<RuleRandomizationOptions, 'focus'> = {},
  random: RandomSource = Math.random,
): Partial<InstrumentState> {
  let result = createRuleRandomizerResult(
    state,
    mode,
    {
      randomizeNeighborhood: false,
      ...options,
    },
    random,
  );

  for (
    let attempt = 1;
    result !== undefined
      && rulesHaveSameTransition(result.rule, state.rule)
      && attempt < REGION_B_DISTINCT_RULE_ATTEMPTS;
    attempt += 1
  ) {
    result = createRuleRandomizerResult(
      state,
      mode,
      {
        randomizeNeighborhood: false,
        ...options,
      },
      random,
    );
  }

  if (result === undefined) {
    return {};
  }

  return {
    ruleSplit: {
      ...state.ruleSplit,
      secondaryRule: createRuleSplitTransition(createInstrumentRule(result)),
      secondaryRulePresetSource: createRandomRulePresetSource(result),
    },
  };
}

export function createRuleRandomizerResult(
  state: InstrumentState,
  mode: RuleRandomizerMode,
  options: RuleRandomizationOptions,
  random: RandomSource = Math.random,
): RuleRandomizerResult<'2d', RuleNeighborhoodId> | undefined {
  const currentNeighborhoodId = getRuleNeighborhoodId(
    state.ruleNeighborhoodMask,
  );

  if (!options.randomizeNeighborhood && currentNeighborhoodId === 'custom') {
    return createCustomNeighborhoodRuleRandomizerResult(
      state,
      options,
      random,
    );
  }

  const neighborhoodIds = options.randomizeNeighborhood
    ? RULE_NEIGHBORHOODS.map((neighborhood) => neighborhood.id)
    : currentNeighborhoodId === 'custom'
      ? []
      : [currentNeighborhoodId];
  const focus = options.focus ?? 'random';
  const source = resolveRuleRandomizerSource(mode, '2d', random);

  if (source === 'curated' || source === 'variation') {
    const anchor = selectCuratedRulePreset(
      getFocusRuleCatalog(focus),
      {
        instrumentId: '2d',
        neighborhoodIds,
        neighborhoodWeights: RANDOMIZER_CONFIG['2d'].rule.neighborhoodWeights,
      },
      random,
    );

    if (anchor !== undefined) {
      return source === 'curated'
        ? createCuratedRuleRandomizerResult(anchor)
        : createVariationRuleRandomizerResult(
            ensureCustomRuleForNeighborhood(
              createRuleVariation(anchor, random),
              anchor.neighborhoodId,
              anchor.maxNeighborCount,
            ),
            anchor,
          );
    }

    if (mode !== 'mixed') {
      return undefined;
    }
  }

  const neighborhoodId = selectRuleRandomizerNeighborhood(
    {
      neighborhoodIds,
      neighborhoodWeights: RANDOMIZER_CONFIG['2d'].rule.neighborhoodWeights,
    },
    random,
  );
  const stateFamily = selectRuleStateFamily(
    { instrumentId: '2d' },
    random,
  );

  if (neighborhoodId === undefined || stateFamily === undefined) {
    return undefined;
  }

  const neighborhood = getRuleNeighborhood(neighborhoodId);
  const generatedRule = createRandomNeighborhoodRule(
    neighborhoodId,
    selectFocusRuleProfile(focus, random),
  );

  return createProceduralRuleRandomizerResult(
    ensureCustomRuleForNeighborhood({
      birth: generatedRule.birth,
      stateCount: createRandomRuleStateCount(stateFamily, '2d', random),
      survival: generatedRule.survival,
    }, neighborhoodId, neighborhood.maxNeighborCount),
    {
      instrumentId: '2d',
      maxNeighborCount: neighborhood.maxNeighborCount,
      neighborhoodId,
    },
  );
}

function getFocusRuleCatalog(focus: InstrumentRandomizerFocus) {
  const traits = FOCUS_CURATED_RULE_TRAITS[focus];

  if (traits === null) {
    return RULE_CATALOG;
  }

  const focusTraits = new Set<string>(traits);

  return RULE_CATALOG.filter((entry) =>
    entry.traits?.some((trait) => focusTraits.has(trait)) ?? false);
}

function selectFocusRuleProfile(
  focus: InstrumentRandomizerFocus,
  random: RandomSource,
) {
  return pickWeightedKey(
    RANDOMIZER_CONFIG['2d'].rule.proceduralProfileWeights[focus],
    undefined,
    random,
  );
}

function ensureCustomRuleForNeighborhood(
  rule: OuterTotalisticRule,
  neighborhoodId: StandardRuleNeighborhoodId,
  maxNeighborCount: number,
) {
  return ensureCustomOuterTotalisticRule(
    rule,
    maxNeighborCount,
    (candidate) => findMatchingRuleCatalogEntry(
      neighborhoodId,
      candidate,
    ) !== undefined,
  );
}

function createRuleVariation(
  anchor: RuleCatalogEntry<'2d', StandardRuleNeighborhoodId>,
  random: RandomSource,
): OuterTotalisticRule {
  const mutateBirth = random() < 0.55;

  return {
    birth: mutateBirth
      ? toggleNeighborCount(anchor.birth, 1, anchor.maxNeighborCount, true, random)
      : [...anchor.birth],
    stateCount: anchor.stateCount,
    survival: mutateBirth
      ? [...anchor.survival]
      : toggleNeighborCount(
          anchor.survival,
          0,
          anchor.maxNeighborCount,
          false,
          random,
        ),
  };
}

function createCustomNeighborhoodRuleRandomizerResult(
  state: InstrumentState,
  options: RuleRandomizationOptions,
  random: RandomSource,
): RuleRandomizerResult<'2d', 'custom'> {
  const maxNeighborCount = getActiveRuleNeighborCount(
    state.ruleNeighborhoodMask,
  );
  const stateFamily = selectRuleStateFamily({ instrumentId: '2d' }, random) ?? 'binary';
  const generatedRule = createRandomRuleForNeighborCount(
    maxNeighborCount,
    selectFocusRuleProfile(options.focus ?? 'random', random),
  );

  return createProceduralRuleRandomizerResult(
    {
      birth: generatedRule.birth,
      stateCount: createRandomRuleStateCount(stateFamily, '2d', random),
      survival: generatedRule.survival,
    },
    {
      instrumentId: '2d',
      maxNeighborCount,
      neighborhoodId: 'custom',
    },
  );
}

function toggleNeighborCount(
  counts: readonly number[],
  minimum: number,
  maximum: number,
  requireOne: boolean,
  random: RandomSource,
) {
  const activeCounts = new Set(counts);
  const addableCounts = rangeCounts(minimum, maximum).filter(
    (count) => !activeCounts.has(count),
  );
  const removableCounts = !requireOne || counts.length > 1
    ? [...counts]
    : [];
  const shouldRemove = removableCounts.length > 0
    && (addableCounts.length === 0 || random() < 0.5);
  const candidates = shouldRemove ? removableCounts : addableCounts;
  const selectedIndex = Math.min(
    candidates.length - 1,
    Math.max(0, Math.floor(random() * candidates.length)),
  );
  const selectedCount = candidates[selectedIndex];

  if (selectedCount === undefined) {
    return [...counts];
  }

  if (shouldRemove) {
    activeCounts.delete(selectedCount);
  } else {
    activeCounts.add(selectedCount);
  }

  return [...activeCounts].sort((left, right) => left - right);
}

function createInstrumentRule(
  result: RuleRandomizerResult<'2d', RuleNeighborhoodId>,
): Moore8Rule {
  return {
    birth: [...result.rule.birth] as RuleNeighborCount[],
    id: result.identity.id,
    name: result.identity.name,
    stateCount: result.rule.stateCount,
    survival: [...result.rule.survival] as RuleNeighborCount[],
  };
}

function createRandomRulePresetSource(
  result: RuleRandomizerResult<'2d', RuleNeighborhoodId>,
) {
  return result.origin.kind === 'curated'
    && isStandardRuleNeighborhoodId(result.domain.neighborhoodId)
    ? createRulePresetSource({
        id: result.origin.presetId,
        name: result.origin.presetName,
        neighborhoodId: result.domain.neighborhoodId,
      })
    : null;
}

function rulesHaveSameTransition(
  left: OuterTotalisticRule,
  right: OuterTotalisticRule,
) {
  return left.stateCount === right.stateCount
    && countSetsMatch(left.birth, right.birth)
    && countSetsMatch(left.survival, right.survival);
}

function countSetsMatch(left: readonly number[], right: readonly number[]) {
  const leftCounts = new Set(left);
  const rightCounts = new Set(right);

  return leftCounts.size === rightCounts.size
    && [...leftCounts].every((count) => rightCounts.has(count));
}

function rangeCounts(start: number, end: number) {
  return Array.from(
    { length: Math.max(0, end - start + 1) },
    (_, index) => start + index,
  );
}
