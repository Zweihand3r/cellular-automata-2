import {
  MOORE8_RULE_ARCHETYPES,
  type RuleArchetypeId,
} from '../../constants/rulePresets';
import {
  createCustomMoore8Rule,
  type Moore8Rule,
} from '../../simulation/rules/moore8Rule';
import {
  createRandomMoore8Rule,
  createRandomStructuredMoore8Rule,
} from '../../simulation/rules/moore8RuleRandomizer';
import {
  NATIVE_RULE_ARCHETYPES,
  createRandomNeighborhoodRule,
  type NativeRuleArchetypeId,
} from '../../simulation/rules/neighborhoodRuleRandomizer';
import {
  DEFAULT_RULE_NEIGHBORHOOD,
  RULE_NEIGHBORHOODS,
  type RuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import { choose } from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type {
  RandomizerArchetypes,
  RuleArchetypeSelection,
} from './randomizerTypes';

export function createRandomRulePatch(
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
    rule: preserveRuleStateCount(
      createRandomRuleForNeighborhood(ruleNeighborhood, targetArchetype),
      state.rule.stateCount,
    ),
    ruleNeighborhood,
  };
}

export function createStructuredRulePatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  return {
    ruleNeighborhood: DEFAULT_RULE_NEIGHBORHOOD,
    rule: preserveRuleStateCount(
      createRandomStructuredMoore8Rule(),
      state.rule.stateCount,
    ),
  };
}

export function resolveRuleArchetype(archetypes: RandomizerArchetypes) {
  return archetypes.rule === 'any'
    ? undefined
    : archetypes.rule;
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

function resolveMoore8RuleArchetype(
  archetype: RuleArchetypeSelection | undefined,
) {
  return isMoore8RuleArchetype(archetype)
    ? archetype
    : undefined;
}

function resolveNativeRuleArchetypeHint(
  archetype: RuleArchetypeSelection | undefined,
): NativeRuleArchetypeId | undefined {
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

function pickRandomRuleNeighborhood() {
  return choose(RULE_NEIGHBORHOODS).id;
}

function preserveRuleStateCount(rule: Moore8Rule, stateCount: number) {
  if (rule.stateCount === stateCount) {
    return rule;
  }

  return createCustomMoore8Rule(
    [...rule.birth],
    [...rule.survival],
    stateCount,
  );
}
