type RuleBirthConditions = {
  birth: readonly number[];
};

export function hasZeroNeighborBirth(rule: RuleBirthConditions) {
  return rule.birth.includes(0);
}

type SplitRuleBirthConditions = {
  rule: RuleBirthConditions;
  ruleSplit: {
    enabled: boolean;
    secondaryRule: RuleBirthConditions;
  };
};

/** B0 in the main rule, or in the secondary rule while a split is active. */
export function hasSplitZeroNeighborBirth({ rule, ruleSplit }: SplitRuleBirthConditions) {
  return hasZeroNeighborBirth(rule)
    || (ruleSplit.enabled && hasZeroNeighborBirth(ruleSplit.secondaryRule));
}
