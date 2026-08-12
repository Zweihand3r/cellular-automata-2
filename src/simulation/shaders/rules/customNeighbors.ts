import { MOORE24_RULE_NEIGHBORHOOD_OFFSETS } from '../../rules/ruleNeighborhood';
import type { RuleStepNeighbor } from './ruleStepCore';

export const CUSTOM_NEIGHBORS: readonly RuleStepNeighbor[] =
  MOORE24_RULE_NEIGHBORHOOD_OFFSETS.map(([x, y], index) => ({
    id: String.fromCharCode('A'.charCodeAt(0) + index),
    offset: `vec2(${formatOffset(x)}, ${formatOffset(y)})`,
  }));

function formatOffset(value: number) {
  return `${value.toFixed(1)}`;
}
