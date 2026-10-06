import type {
  LineageEncoding,
  LineageRuleStrategy,
} from '../../lineageEncoding';
import type { RuleNeighborhoodId } from '../../rules/ruleNeighborhood';
import type { RuleSplitSelectorShaderKind } from '../ruleSplitSelector';
import {
  createRuleStepFragmentShader,
  type RuleStepNeighbor,
} from './ruleStepCore';
import {
  CUSTOM_RULE_STEP_NEIGHBORS,
  STANDARD_RULE_STEP_NEIGHBORS,
} from './ruleStepNeighbors';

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

export function getSplitRuleStepFragmentShader({
  lineageEncoding,
  lineageRuleStrategy,
  neighborhoodId,
  regionSelectorKind,
}: {
  lineageEncoding: LineageEncoding;
  lineageRuleStrategy: LineageRuleStrategy;
  neighborhoodId: RuleNeighborhoodId;
  regionSelectorKind: RuleSplitSelectorShaderKind;
}) {
  const cacheKey = [
    'split',
    regionSelectorKind,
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
    regionSelectorKind,
  );
  ruleStepFragmentShaderCache.set(cacheKey, shader);

  return shader;
}

function getRuleStepNeighbors(
  neighborhoodId: RuleNeighborhoodId,
): readonly RuleStepNeighbor[] {
  return neighborhoodId === 'custom'
    ? CUSTOM_RULE_STEP_NEIGHBORS
    : STANDARD_RULE_STEP_NEIGHBORS[neighborhoodId];
}
