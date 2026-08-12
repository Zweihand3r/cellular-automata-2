import {
  RULE_NEIGHBORHOODS,
  RULE_NEIGHBORHOOD_OFFSETS,
  type RuleNeighborhoodOffset,
  type StandardRuleNeighborhoodId,
} from '../../rules/ruleNeighborhood';
import type { RuleStepNeighbor } from './ruleStepCore';

export const STANDARD_RULE_STEP_NEIGHBORS = Object.fromEntries(
  RULE_NEIGHBORHOODS.map((neighborhood) => [
    neighborhood.id,
    createRuleStepNeighbors(RULE_NEIGHBORHOOD_OFFSETS[neighborhood.id]),
  ]),
) as Record<StandardRuleNeighborhoodId, readonly RuleStepNeighbor[]>;

export const CUSTOM_RULE_STEP_NEIGHBORS =
  STANDARD_RULE_STEP_NEIGHBORS.moore24;

function createRuleStepNeighbors(
  offsets: readonly RuleNeighborhoodOffset[],
): readonly RuleStepNeighbor[] {
  return offsets.map(([x, y], index) => ({
    id: String(index),
    offset: `vec2(${formatOffset(x)}, ${formatOffset(y)})`,
  }));
}

function formatOffset(value: number) {
  return value.toFixed(1);
}
