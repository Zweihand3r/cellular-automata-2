import type { PatternDefinition } from '../../../../constants/patterns/patternDefinitions';
import {
  decodePatternRle,
  type DecodedPattern,
} from '../../../../simulation/patterns/decodePatternRle';

const decodedPatterns = new Map<string, DecodedPattern>();

export function getDecodedPattern(definition: PatternDefinition) {
  const cached = decodedPatterns.get(definition.id);

  if (cached) {
    return cached;
  }

  const pattern = decodePatternRle(definition.rle);
  decodedPatterns.set(definition.id, pattern);
  return pattern;
}
