import { ButtonGroup, ButtonGroupToggle } from '../../ui/ButtonGroup';
import type { PatternCollection } from './patternCollections';
import './PatternCollectionToggle.css';

export function PatternCollectionToggle({
  collection,
  compact = false,
  hasFavorites,
  hasRecent,
  onChange,
}: {
  collection: PatternCollection;
  compact?: boolean;
  hasFavorites: boolean;
  hasRecent: boolean;
  onChange: (collection: PatternCollection) => void;
}) {
  return (
    <ButtonGroup
      ariaLabel="Pattern collection"
      className={compact ? 'pattern-collection-toggle is-compact' : undefined}
      fullWidth
    >
      <ButtonGroupToggle
        disabled={!hasFavorites}
        pressed={collection === 'favorites'}
        onToggle={() => onChange('favorites')}
      >
        Favorites
      </ButtonGroupToggle>
      <ButtonGroupToggle
        disabled={!hasRecent}
        pressed={collection === 'recent'}
        onToggle={() => onChange('recent')}
      >
        Recent
      </ButtonGroupToggle>
    </ButtonGroup>
  );
}
