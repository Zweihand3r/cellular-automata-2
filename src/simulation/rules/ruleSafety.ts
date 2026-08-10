type RuleBirthConditions = {
  birth: readonly number[];
};

export function hasZeroNeighborBirth(rule: RuleBirthConditions) {
  return rule.birth.includes(0);
}
