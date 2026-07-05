import { createRuleStepFragmentShader, type RuleStepNeighbor } from './ruleStepCore';

const MOORE24_NEIGHBORS: RuleStepNeighbor[] = [
  { id: 'A', offset: 'vec2(-2.0, -2.0)' },
  { id: 'B', offset: 'vec2(-1.0, -2.0)' },
  { id: 'C', offset: 'vec2( 0.0, -2.0)' },
  { id: 'D', offset: 'vec2( 1.0, -2.0)' },
  { id: 'E', offset: 'vec2( 2.0, -2.0)' },
  { id: 'F', offset: 'vec2(-2.0, -1.0)' },
  { id: 'G', offset: 'vec2(-1.0, -1.0)' },
  { id: 'H', offset: 'vec2( 0.0, -1.0)' },
  { id: 'I', offset: 'vec2( 1.0, -1.0)' },
  { id: 'J', offset: 'vec2( 2.0, -1.0)' },
  { id: 'K', offset: 'vec2(-2.0,  0.0)' },
  { id: 'L', offset: 'vec2(-1.0,  0.0)' },
  { id: 'M', offset: 'vec2( 1.0,  0.0)' },
  { id: 'N', offset: 'vec2( 2.0,  0.0)' },
  { id: 'O', offset: 'vec2(-2.0,  1.0)' },
  { id: 'P', offset: 'vec2(-1.0,  1.0)' },
  { id: 'Q', offset: 'vec2( 0.0,  1.0)' },
  { id: 'R', offset: 'vec2( 1.0,  1.0)' },
  { id: 'S', offset: 'vec2( 2.0,  1.0)' },
  { id: 'T', offset: 'vec2(-2.0,  2.0)' },
  { id: 'U', offset: 'vec2(-1.0,  2.0)' },
  { id: 'V', offset: 'vec2( 0.0,  2.0)' },
  { id: 'W', offset: 'vec2( 1.0,  2.0)' },
  { id: 'X', offset: 'vec2( 2.0,  2.0)' },
];

export const moore24RuleStepFragmentShader =
  createRuleStepFragmentShader(MOORE24_NEIGHBORS, 24);
