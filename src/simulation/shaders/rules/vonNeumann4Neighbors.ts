import type { RuleStepNeighbor } from './ruleStepCore';

export const VON_NEUMANN4_NEIGHBORS: readonly RuleStepNeighbor[] = [
  { id: 'B', offset: 'vec2( 0.0, -1.0)' },
  { id: 'D', offset: 'vec2(-1.0,  0.0)' },
  { id: 'E', offset: 'vec2( 1.0,  0.0)' },
  { id: 'G', offset: 'vec2( 0.0,  1.0)' },
];
