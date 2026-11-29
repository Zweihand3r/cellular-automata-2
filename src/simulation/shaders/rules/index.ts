import type {
  LineageEncoding,
  LineageRuleStrategy,
} from '../../lineageEncoding';
import type { RuleNeighborhoodId } from '../../rules/ruleNeighborhood';
import {
  createRuleStepFragmentShader,
  type RuleStepNeighbor,
  type RuleStepRegionSelectorKind,
} from './ruleStepCore';
import {
  CUSTOM_RULE_STEP_NEIGHBORS,
  STANDARD_RULE_STEP_NEIGHBORS,
} from './ruleStepNeighbors';

const ruleStepFragmentShaderCache = new Map<string, string>();

/** Split rules pass their layout's selector kind; ordinary rules stay split-free. */
export function getRuleStepFragmentShader({
  lineageEncoding,
  lineageRuleStrategy,
  neighborhoodId,
  regionSelectorKind = 'none',
}: {
  lineageEncoding: LineageEncoding;
  lineageRuleStrategy: LineageRuleStrategy;
  neighborhoodId: RuleNeighborhoodId;
  regionSelectorKind?: RuleStepRegionSelectorKind;
}) {
  const cacheKey = [
    regionSelectorKind,
    neighborhoodId,
    lineageRuleStrategy,
    lineageEncoding,
  ].join('|');
  const cachedShader = ruleStepFragmentShaderCache.get(cacheKey);

  if (cachedShader) {
    return cachedShader;
  }

  const shader = createRuleStepFragmentShader(
    getRuleStepNeighbors(neighborhoodId),
    lineageRuleStrategy,
    lineageEncoding,
    neighborhoodId === 'custom',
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
