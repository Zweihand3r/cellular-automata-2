import {
  PATTERN_DEFINITIONS,
  type PatternId,
} from '../../../../constants/patterns/patternDefinitions';
import { getPatternDefinition } from '../../../../simulation/patterns/patternCatalog';

export type PatternCollection = 'favorites' | 'recent';

export function resolvePatternCollection(
  requestedCollection: PatternCollection,
  hasFavorites: boolean,
  hasRecent: boolean,
): PatternCollection {
  if (!hasFavorites && !hasRecent) {
    return requestedCollection;
  }

  if (requestedCollection === 'favorites' && hasFavorites) {
    return requestedCollection;
  }

  if (requestedCollection === 'recent' && hasRecent) {
    return requestedCollection;
  }

  return hasFavorites ? 'favorites' : 'recent';
}

export function getFavoritePatternDefinitions(
  favoritePatternIds: readonly PatternId[],
) {
  const favoriteIds = new Set(favoritePatternIds);

  return PATTERN_DEFINITIONS.filter((definition) => (
    favoriteIds.has(definition.id)
  ));
}

export function getRecentPatternDefinitions(
  recentPatternIds: readonly PatternId[],
) {
  return recentPatternIds.map(getPatternDefinition);
}
