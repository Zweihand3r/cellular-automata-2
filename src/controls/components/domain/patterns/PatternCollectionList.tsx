import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import type { PatternId } from '../../../../constants/patterns/patternDefinitions';
import { getDecodedPattern } from '../../../../simulation/patterns/patternCatalog';
import { usePatternCatalogueStore } from '../../../../state/usePatternCatalogueStore';
import { Button } from '../../ui/Button';
import { CompactActionList } from '../../ui/CompactActionList';
import { PatternCollectionToggle } from './PatternCollectionToggle';
import {
  getFavoritePatternDefinitions,
  getRecentPatternDefinitions,
  resolvePatternCollection,
  type PatternCollection,
} from './patternCollections';
import './PatternCollectionList.css';

export function PatternCollectionList({
  onBrowse,
  onSelect,
  selectedPatternId,
  showBrowse = true,
}: {
  onBrowse: () => void;
  onSelect: (patternId: PatternId) => void;
  selectedPatternId?: PatternId;
  showBrowse?: boolean;
}) {
  const [requestedCollection, setRequestedCollection] =
    useState<PatternCollection>('favorites');
  const favoritePatternIds = usePatternCatalogueStore(
    (state) => state.favoritePatternIds,
  );
  const recentPatternIds = usePatternCatalogueStore(
    (state) => state.recentPatternIds,
  );
  const recordRecentPattern = usePatternCatalogueStore(
    (state) => state.recordRecentPattern,
  );
  const favoritePatterns = getFavoritePatternDefinitions(favoritePatternIds);
  const recentPatterns = getRecentPatternDefinitions(recentPatternIds);
  const hasFavorites = favoritePatterns.length > 0;
  const hasRecent = recentPatterns.length > 0;
  const collection = resolvePatternCollection(
    requestedCollection,
    hasFavorites,
    hasRecent,
  );
  const patterns = collection === 'favorites'
    ? favoritePatterns
    : recentPatterns;

  const selectPattern = (patternId: PatternId) => {
    recordRecentPattern(patternId);
    onSelect(patternId);
  };

  return (
    <div className="pattern-collection-list">
      <PatternCollectionToggle
        collection={collection}
        hasFavorites={hasFavorites}
        hasRecent={hasRecent}
        onChange={setRequestedCollection}
      />

      {patterns.length > 0 ? (
        <CompactActionList
          ariaLabel={`${collection === 'favorites' ? 'Favorite' : 'Recent'} patterns`}
          items={patterns.map((pattern) => {
            const decoded = getDecodedPattern(pattern);

            return {
              detail: `${decoded.width} × ${decoded.height}`,
              id: pattern.id,
              label: pattern.name,
              onSelect: () => selectPattern(pattern.id),
              ...(selectedPatternId === undefined
                ? {}
                : { selected: pattern.id === selectedPatternId }),
            };
          })}
        />
      ) : (
        <p className="pattern-collection-list-empty">
          No {collection === 'favorites' ? 'favorite' : 'recent'} patterns yet.
        </p>
      )}

      {showBrowse && (
        <Button
          fullWidth
          icon={<BookOpen aria-hidden="true" size={14} strokeWidth={2.4} />}
          onClick={onBrowse}
        >
          Browse Catalogue
        </Button>
      )}
    </div>
  );
}
