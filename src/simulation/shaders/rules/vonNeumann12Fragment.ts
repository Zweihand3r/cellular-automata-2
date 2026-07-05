import { createRuleStepFragmentShader, type RuleStepNeighbor } from './ruleStepCore';

const VON_NEUMANN12_NEIGHBORS: RuleStepNeighbor[] = [
  { id: 'A', offset: 'vec2( 0.0, -2.0)' },
  { id: 'B', offset: 'vec2(-1.0, -1.0)' },
  { id: 'C', offset: 'vec2( 0.0, -1.0)' },
  { id: 'D', offset: 'vec2( 1.0, -1.0)' },
  { id: 'E', offset: 'vec2(-2.0,  0.0)' },
  { id: 'F', offset: 'vec2(-1.0,  0.0)' },
  { id: 'G', offset: 'vec2( 1.0,  0.0)' },
  { id: 'H', offset: 'vec2( 2.0,  0.0)' },
  { id: 'I', offset: 'vec2(-1.0,  1.0)' },
  { id: 'J', offset: 'vec2( 0.0,  1.0)' },
  { id: 'K', offset: 'vec2( 1.0,  1.0)' },
  { id: 'L', offset: 'vec2( 0.0,  2.0)' },
];

export const vonNeumann12RuleStepFragmentShader =
  createRuleStepFragmentShader(VON_NEUMANN12_NEIGHBORS, 12);
