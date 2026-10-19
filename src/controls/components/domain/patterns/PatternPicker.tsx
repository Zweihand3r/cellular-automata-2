import { useState } from 'react';
import type { PatternId } from '../../../../constants/patterns/patternDefinitions';
import { getPatternDefinition } from '../../../../simulation/patterns/patternCatalog';
import { usePatternCatalogueStore } from '../../../../state/usePatternCatalogueStore';
import { useUserPatternStore } from '../../../../state/useUserPatternStore';
import { Picker } from '../../ui/select/Picker';
import { PatternCollectionToggle } from './PatternCollectionToggle';
import { PatternRulePolicySwitch } from './PatternRulePolicySwitch';
import {
  getFavoritePatternDefinitions,
  getRecentPatternDefinitions,
  resolvePatternCollection,
  type PatternCollection,
} from './patternCollections';
import './PatternPicker.css';

export function PatternPicker({
  onSelect,
  onRulePolicyChange,
  patternId,
  rulePolicyLabel,
}: {
  onSelect: (patternId: PatternId) => void;
  onRulePolicyChange?: Parameters<typeof PatternRulePolicySwitch>[0]['onPolicyChange'];
  patternId: PatternId;
  rulePolicyLabel?: string;
}) {
  useUserPatternStore((state) => state.entries);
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
  const selectedPattern = getPatternDefinition(patternId);
  const patterns = collection === 'favorites'
    ? favoritePatterns
    : recentPatterns;

  const selectPattern = (nextPatternId: PatternId) => {
    recordRecentPattern(nextPatternId);
    onSelect(nextPatternId);
  };

  return (
    <Picker<PatternId>
      ariaLabel="Choose pattern"
      controls={(
        <div className="pattern-picker-controls">
          <div className="pattern-picker-rule-policy">
            <PatternRulePolicySwitch
              label={rulePolicyLabel}
              onPolicyChange={onRulePolicyChange}
            />
          </div>
          <PatternCollectionToggle
            collection={collection}
            compact
            hasFavorites={hasFavorites}
            hasRecent={hasRecent}
            onChange={setRequestedCollection}
          />
        </div>
      )}
      emptyMessage={`No ${collection === 'favorites' ? 'favorite' : 'recent'} patterns.`}
      options={patterns.map((pattern) => ({
        label: pattern.name,
        value: pattern.id,
      }))}
      title={selectedPattern.name}
      triggerLabel={selectedPattern.name}
      value={patternId}
      variant="summary"
      onChange={selectPattern}
    />
  );
}
