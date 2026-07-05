import { createRuleStepFragmentShader, type RuleStepNeighbor } from './ruleStepCore';

const MOORE8_NEIGHBORS: RuleStepNeighbor[] = [
  { id: 'A', offset: 'vec2(-1.0, -1.0)' },
  { id: 'B', offset: 'vec2( 0.0, -1.0)' },
  { id: 'C', offset: 'vec2( 1.0, -1.0)' },
  { id: 'D', offset: 'vec2(-1.0,  0.0)' },
  { id: 'E', offset: 'vec2( 1.0,  0.0)' },
  { id: 'F', offset: 'vec2(-1.0,  1.0)' },
  { id: 'G', offset: 'vec2( 0.0,  1.0)' },
  { id: 'H', offset: 'vec2( 1.0,  1.0)' },
];

export const moore8RuleStepFragmentShader =
  createRuleStepFragmentShader(MOORE8_NEIGHBORS, 8);
