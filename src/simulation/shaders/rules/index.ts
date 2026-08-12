import type {
  LineageEncoding,
  LineageRuleStrategy,
} from '../../lineageEncoding';
import type { RuleNeighborhoodId } from '../../rules/ruleNeighborhood';
import { CUSTOM_NEIGHBORS } from './customNeighbors';
import { MOORE24_NEIGHBORS } from './moore24Neighbors';
import { MOORE8_NEIGHBORS } from './moore8Neighbors';
import {
  createRuleStepFragmentShader,
  type RuleStepNeighbor,
} from './ruleStepCore';
import { VON_NEUMANN12_NEIGHBORS } from './vonNeumann12Neighbors';
import { VON_NEUMANN4_NEIGHBORS } from './vonNeumann4Neighbors';

const ruleStepFragmentShaderCache = new Map<string, string>();

export function getRuleStepFragmentShader({
  lineageEncoding,
  lineageRuleStrategy,
  neighborhoodId,
}: {
  lineageEncoding: LineageEncoding;
  lineageRuleStrategy: LineageRuleStrategy;
  neighborhoodId: RuleNeighborhoodId;
}) {
  const cacheKey = [
    neighborhoodId,
    lineageRuleStrategy,
    lineageEncoding,
  ].join('|');
  const cachedShader = ruleStepFragmentShaderCache.get(cacheKey);

  if (cachedShader) {
    return cachedShader;
  }

  const usesCustomNeighborhoodMask = neighborhoodId === 'custom';
  const neighbors = getRuleStepNeighbors(neighborhoodId);
  const shader = createRuleStepFragmentShader(
    neighbors,
    neighbors.length,
    lineageRuleStrategy,
    lineageEncoding,
    usesCustomNeighborhoodMask,
  );
  ruleStepFragmentShaderCache.set(cacheKey, shader);

  return shader;
}

function getRuleStepNeighbors(
  neighborhoodId: RuleNeighborhoodId,
): readonly RuleStepNeighbor[] {
  switch (neighborhoodId) {
    case 'custom':
      return CUSTOM_NEIGHBORS;
    case 'moore24':
      return MOORE24_NEIGHBORS;
    case 'von-neumann12':
      return VON_NEUMANN12_NEIGHBORS;
    case 'von-neumann4':
      return VON_NEUMANN4_NEIGHBORS;
    case 'moore8':
    default:
      return MOORE8_NEIGHBORS;
  }
}
