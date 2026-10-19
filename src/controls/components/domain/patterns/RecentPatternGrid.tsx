import type { PatternId } from '../../../../constants/patterns/patternDefinitions';
import { usePatternCatalogueStore } from '../../../../state/usePatternCatalogueStore';
import { useUserPatternStore } from '../../../../state/useUserPatternStore';
import { Button } from '../../ui/Button';
import { getRecentPatternDefinitions } from './patternCollections';
import './RecentPatternGrid.css';

const MAX_GRID_PATTERNS = 12;

export function RecentPatternGrid({
  onSelect,
}: {
  onSelect: (patternId: PatternId) => void;
}) {
  useUserPatternStore((state) => state.entries);
  const recentPatternIds = usePatternCatalogueStore(
    (state) => state.recentPatternIds,
  );
  const recordRecentPattern = usePatternCatalogueStore(
    (state) => state.recordRecentPattern,
  );
  const patterns = getRecentPatternDefinitions(recentPatternIds)
    .slice(0, MAX_GRID_PATTERNS);

  if (patterns.length === 0) {
    return null;
  }

  const selectPattern = (patternId: PatternId) => {
    recordRecentPattern(patternId);
    onSelect(patternId);
  };

  return (
    <div className="recent-pattern-shortcuts">
      <span className="recent-pattern-shortcuts-label">Recent</span>
      <div
        aria-label="Recent pattern shortcuts"
        className="recent-pattern-grid"
        role="group"
      >
        {patterns.map((pattern) => (
          <Button
            key={pattern.id}
            fullWidth
            className="recent-pattern-grid-item"
            title={pattern.name}
            onClick={() => selectPattern(pattern.id)}
          >
            <span>{pattern.name}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}
