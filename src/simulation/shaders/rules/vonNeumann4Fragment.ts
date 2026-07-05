import { createRuleStepFragmentShader, type RuleStepNeighbor } from './ruleStepCore';

const VON_NEUMANN4_NEIGHBORS: RuleStepNeighbor[] = [
  { id: 'B', offset: 'vec2( 0.0, -1.0)' },
  { id: 'D', offset: 'vec2(-1.0,  0.0)' },
  { id: 'E', offset: 'vec2( 1.0,  0.0)' },
  { id: 'G', offset: 'vec2( 0.0,  1.0)' },
];

export const vonNeumann4RuleStepFragmentShader =
  createRuleStepFragmentShader(VON_NEUMANN4_NEIGHBORS, 4);
