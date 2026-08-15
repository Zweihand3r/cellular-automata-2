import {
  PATTERN_DEFINITIONS,
  type PatternCatalogueDefinition,
  type PatternDefinition,
  type PatternId,
} from '../../constants/patterns/patternDefinitions';
import {
  decodePatternRle,
  type DecodedPattern,
} from './decodePatternRle';

export const DEFAULT_PATTERN_ID: PatternId = 'life-b3s23-glider';

const definitionsById = new Map<string, PatternCatalogueDefinition>();
const decodedPatterns = new Map<string, DecodedPattern>();

for (const definition of PATTERN_DEFINITIONS) {
  if (definitionsById.has(definition.id)) {
    throw new Error(`Duplicate pattern definition: ${definition.id}.`);
  }

  definitionsById.set(definition.id, definition);
}

export function isPatternId(value: unknown): value is PatternId {
  return typeof value === 'string' && definitionsById.has(value);
}

export function getPatternDefinition(patternId: PatternId | string) {
  const definition = definitionsById.get(patternId);

  if (!definition) {
    throw new Error(`Unknown pattern definition: ${patternId}.`);
  }

  return definition;
}

export function getDecodedPattern(
  pattern: PatternDefinition | PatternId,
) {
  const definition = typeof pattern === 'string'
    ? getPatternDefinition(pattern)
    : pattern;
  const cached = decodedPatterns.get(definition.id);

  if (cached) {
    return cached;
  }

  const decoded = decodePatternRle(definition.rle);
  decodedPatterns.set(definition.id, decoded);
  return decoded;
}

export function patternHasRefractoryStates(
  pattern: PatternDefinition | PatternId,
) {
  return getDecodedPattern(pattern).maxSourceState > 1;
}
