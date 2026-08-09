import {
  findMatchingTwoDimensionalRuleCatalogEntry,
  TWO_DIMENSIONAL_RULE_CATALOG,
} from '../../constants/rulePresets';
import type { Moore8Rule } from '../../simulation/rules/moore8Rule';
import {
  createRandomNeighborhoodRule,
  createRandomStructuredNeighborhoodRule,
} from '../../simulation/rules/neighborhoodRuleRandomizer';
import type {
  OuterTotalisticRule,
  RuleCatalogEntry,
} from '../../simulation/rules/ruleCatalog';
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
  getRuleNeighborhood,
  type RuleNeighborCount,
  type RuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import {
  createRandomRuleStateCount,
} from '../../simulation/rules/ruleStateCountRandomizer';
import type { InstrumentState } from '../instrument/instrumentTypes';

type RuleRandomizationOptions = {
  randomizeNeighborhood: boolean;
  structured?: boolean;
};

export function createRandomRulePatch(
  state: InstrumentState,
  mode: RuleRandomizerMode,
  options: RuleRandomizationOptions,
): Partial<InstrumentState> {
  const result = createTwoDimensionalRuleRandomizerResult(
    state,
    mode,
    options,
  );

  if (result === undefined) {
    return {};
  }

  return {
    rule: createInstrumentRule(result),
    ruleNeighborhood: result.domain.neighborhoodId,
  };
}

export function createTwoDimensionalRuleRandomizerResult(
  state: InstrumentState,
  mode: RuleRandomizerMode,
  options: RuleRandomizationOptions,
  random: RandomSource = Math.random,
): RuleRandomizerResult<'2d', RuleNeighborhoodId> | undefined {
  const neighborhoodIds = options.randomizeNeighborhood
    ? RULE_NEIGHBORHOODS.map((neighborhood) => neighborhood.id)
    : [state.ruleNeighborhood];
  const source = resolveRuleRandomizerSource(mode, random);

  if (source === 'curated' || source === 'variation') {
    const anchor = selectCuratedRulePreset(
      TWO_DIMENSIONAL_RULE_CATALOG,
      {
        instrumentId: '2d',
        neighborhoodIds,
      },
      random,
    );

    if (anchor !== undefined) {
      return source === 'curated'
        ? createCuratedRuleRandomizerResult(anchor)
        : createVariationRuleRandomizerResult(
            ensureCustomRuleForNeighborhood(
              createTwoDimensionalRuleVariation(anchor, random),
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
    { neighborhoodIds },
    random,
  );
  const stateFamily = selectRuleStateFamily(
    {},
    random,
  );

  if (neighborhoodId === undefined || stateFamily === undefined) {
    return undefined;
  }

  const neighborhood = getRuleNeighborhood(neighborhoodId);
  const generatedRule = options.structured
    ? createRandomStructuredNeighborhoodRule(neighborhoodId)
    : createRandomNeighborhoodRule(neighborhoodId);

  return createProceduralRuleRandomizerResult(
    ensureCustomRuleForNeighborhood({
      birth: generatedRule.birth,
      stateCount: createRandomRuleStateCount(stateFamily, random),
      survival: generatedRule.survival,
    }, neighborhoodId, neighborhood.maxNeighborCount),
    {
      instrumentId: '2d',
      maxNeighborCount: neighborhood.maxNeighborCount,
      neighborhoodId,
    },
  );
}

function ensureCustomRuleForNeighborhood(
  rule: OuterTotalisticRule,
  neighborhoodId: RuleNeighborhoodId,
  maxNeighborCount: number,
) {
  return ensureCustomOuterTotalisticRule(
    rule,
    maxNeighborCount,
    (candidate) => findMatchingTwoDimensionalRuleCatalogEntry(
      neighborhoodId,
      candidate,
    ) !== undefined,
  );
}

function createTwoDimensionalRuleVariation(
  anchor: RuleCatalogEntry<'2d', RuleNeighborhoodId>,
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

function rangeCounts(start: number, end: number) {
  return Array.from(
    { length: Math.max(0, end - start + 1) },
    (_, index) => start + index,
  );
}
