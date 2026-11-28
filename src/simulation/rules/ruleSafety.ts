import {
  getActiveRuleNeighborCount,
  type RuleNeighborhoodMask,
} from './ruleNeighborhood';

type RuleBirthConditions = {
  birth: readonly number[];
};

type RuleTransitionConditions = RuleBirthConditions & {
  survival: readonly number[];
};

// Any B0 rule. Randomizer curation keeps these presets out of default pools;
// safety warnings use the flashing check below instead.
export function hasZeroNeighborBirth(rule: RuleBirthConditions) {
  return rule.birth.includes(0);
}

// B0 flashes when the field cannot hold: every empty cell is born, and the
// full field then dies unless the rule also survives at the full neighbour
// count. With that survival (every opposite rule has it, ruleOpposite.ts)
// the field fills once and holds, so only B0 without it warns and pauses.
export function hasFlashingZeroNeighborBirth(
  rule: RuleTransitionConditions,
  maxNeighborCount: number,
) {
  return rule.birth.includes(0) && !rule.survival.includes(maxNeighborCount);
}

type SplitRuleTransitionConditions = {
  rule: RuleTransitionConditions;
  ruleNeighborhoodMask: RuleNeighborhoodMask;
  ruleSplit: {
    enabled: boolean;
    secondaryRule: RuleTransitionConditions;
  };
};

/** Flashing B0 in the main rule, or in the secondary rule while a split is active. */
export function hasSplitFlashingZeroNeighborBirth({
  rule,
  ruleNeighborhoodMask,
  ruleSplit,
}: SplitRuleTransitionConditions) {
  const maxNeighborCount = getActiveRuleNeighborCount(ruleNeighborhoodMask);

  return hasFlashingZeroNeighborBirth(rule, maxNeighborCount)
    || (
      ruleSplit.enabled
      && hasFlashingZeroNeighborBirth(ruleSplit.secondaryRule, maxNeighborCount)
    );
}
