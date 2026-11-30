import type { PatternId } from '../../constants/patterns/patternDefinitions';
import { getPatternDefinition } from '../../simulation/patterns/patternCatalog';
import {
  getPatternDocumentedRule,
  matchesPatternDocumentedRule,
} from '../../simulation/patterns/patternRules';
import { createCustomMoore8Rule } from '../../simulation/rules/moore8Rule';
import {
  createRuleNeighborhoodMask,
  getRuleNeighborhoodId,
  type RuleNeighborCount,
} from '../../simulation/rules/ruleNeighborhood';
import type { RuleSlice } from './instrumentTypes';

type RuleUpdateState = Pick<
  RuleSlice,
  'previousCustomRuleNeighborhoodMask' | 'rule' | 'ruleNeighborhoodMask'
>;

// The rule, neighbourhood, and preset a pattern documents, as a rule-state
// update; null when the active rule already matches. Shared by the pattern
// rule policy (ruleSlice.ts) and the Specimens focus, which runs each
// specimen on its own rule.
export function createPatternDocumentedRuleUpdate(
  state: RuleUpdateState,
  patternId: PatternId,
): Partial<RuleSlice> | null {
  const definition = getPatternDefinition(patternId);

  if (matchesPatternDocumentedRule(
    definition,
    state.rule,
    state.ruleNeighborhoodMask,
  )) {
    return null;
  }

  const documentedRule = getPatternDocumentedRule(definition);
  const neighborhoodMask = createRuleNeighborhoodMask(
    documentedRule.neighborhoodOffsets,
  );
  const rule = documentedRule.presetSource
    ? {
        birth: [...documentedRule.birth] as RuleNeighborCount[],
        id: documentedRule.presetSource.id,
        name: documentedRule.name,
        stateCount: documentedRule.stateCount,
        survival: [...documentedRule.survival] as RuleNeighborCount[],
      }
    : createCustomMoore8Rule(
        [...documentedRule.birth] as RuleNeighborCount[],
        [...documentedRule.survival] as RuleNeighborCount[],
        documentedRule.stateCount,
      );

  return {
    ...createNeighborhoodMaskUpdate(state, neighborhoodMask),
    rule,
    rulePresetSource: documentedRule.presetSource
      ? { ...documentedRule.presetSource }
      : null,
  };
}

// Leaving a custom mask remembers it, so the Neighborhood select can return
// to it.
export function createNeighborhoodMaskUpdate(
  state: Pick<
    RuleSlice,
    'previousCustomRuleNeighborhoodMask' | 'ruleNeighborhoodMask'
  >,
  nextMask: RuleSlice['ruleNeighborhoodMask'],
) {
  const currentNeighborhoodId = getRuleNeighborhoodId(
    state.ruleNeighborhoodMask,
  );
  const nextNeighborhoodId = getRuleNeighborhoodId(nextMask);

  return {
    previousCustomRuleNeighborhoodMask:
      nextNeighborhoodId === 'custom'
        ? createRuleNeighborhoodMask(nextMask.offsets)
        : currentNeighborhoodId === 'custom'
          ? createRuleNeighborhoodMask(state.ruleNeighborhoodMask.offsets)
          : state.previousCustomRuleNeighborhoodMask,
    ruleNeighborhoodMask: nextMask,
  };
}
