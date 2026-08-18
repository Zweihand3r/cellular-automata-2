import { ListFilter } from 'lucide-react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  PATTERN_CATEGORIES,
  PATTERN_DEFINITIONS,
  PATTERN_TAGS,
  type PatternCatalogueDefinition,
  type PatternCategory,
  type PatternTag,
} from '../../../../constants/patterns/patternDefinitions';
import { usePatternCatalogueStore } from '../../../../state/usePatternCatalogueStore';
import { useAnchoredPopover } from '../../../hooks/useAnchoredPopover';
import { Button } from '../../ui/Button';
import {
  ButtonGroup,
  ButtonGroupToggle,
} from '../../ui/ButtonGroup';
import { PopoverSurface } from '../../ui/PopoverSurface';
import { Toggle } from '../../ui/Toggle';
import { countActivePatternFilters } from './patternCatalogueFilters';
import {
  formatPatternCategory,
  formatPatternTag,
} from './patternPresentation';
import './PatternCatalogueFilterPopover.css';

const catalogueDefinitions: readonly PatternCatalogueDefinition[] =
  PATTERN_DEFINITIONS;
const categoryCounts = countPatternValues<PatternCategory>(
  catalogueDefinitions.map((definition) => definition.category),
);
const tagCounts = countPatternValues<PatternTag>(
  catalogueDefinitions.flatMap((definition) => definition.tags ?? []),
);
const availableCategories = PATTERN_CATEGORIES.filter(
  (category) => (categoryCounts.get(category) ?? 0) > 0,
);
const availableTags = PATTERN_TAGS.filter(
  (tag) => (tagCounts.get(tag) ?? 0) > 0,
);

export function PatternCatalogueFilterPopover() {
  const categoryFilter = usePatternCatalogueStore(
    (state) => state.categoryFilter,
  );
  const clearPatternFilters = usePatternCatalogueStore(
    (state) => state.clearPatternFilters,
  );
  const collectionFilter = usePatternCatalogueStore(
    (state) => state.collectionFilter,
  );
  const favoritePatternIds = usePatternCatalogueStore(
    (state) => state.favoritePatternIds,
  );
  const recentPatternIds = usePatternCatalogueStore(
    (state) => state.recentPatternIds,
  );
  const ruleFilter = usePatternCatalogueStore(
    (state) => state.ruleFilter,
  );
  const selectedTagFilters = usePatternCatalogueStore(
    (state) => state.selectedTagFilters,
  );
  const setCategoryFilter = usePatternCatalogueStore(
    (state) => state.setCategoryFilter,
  );
  const setCollectionFilter = usePatternCatalogueStore(
    (state) => state.setCollectionFilter,
  );
  const setRuleFilter = usePatternCatalogueStore(
    (state) => state.setRuleFilter,
  );
  const setStateFilter = usePatternCatalogueStore(
    (state) => state.setStateFilter,
  );
  const stateFilter = usePatternCatalogueStore(
    (state) => state.stateFilter,
  );
  const toggleTagFilter = usePatternCatalogueStore(
    (state) => state.toggleTagFilter,
  );
  const {
    closePopover,
    isOpen,
    openPopover,
    popoverRef,
    position,
    triggerRef,
  } = useAnchoredPopover();
  const activeFilterCount = countActivePatternFilters({
    category: categoryFilter,
    collection: collectionFilter,
    rule: ruleFilter,
    selectedTags: selectedTagFilters,
    states: stateFilter,
  });
  const triggerLabel = activeFilterCount === 0
    ? 'Filter patterns'
    : `Filter patterns, ${activeFilterCount} active`;

  return (
    <>
      <Button
        ref={triggerRef}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={triggerLabel}
        aria-pressed={activeFilterCount > 0}
        className={[
          'pattern-catalogue-filter-trigger',
          activeFilterCount > 0 ? 'is-active' : '',
        ].filter(Boolean).join(' ')}
        icon={(
          <>
            <ListFilter aria-hidden="true" />
            {activeFilterCount > 0 && (
              <span
                aria-hidden="true"
                className="pattern-catalogue-filter-count"
              >
                {activeFilterCount}
              </span>
            )}
          </>
        )}
        title={triggerLabel}
        onClick={(event) => {
          if (isOpen) {
            closePopover();
            return;
          }

          openPopover({ focusPopover: event.detail === 0 });
        }}
      />

      {isOpen && createPortal(
        <PopoverSurface
          ref={popoverRef}
          aria-label="Pattern filters"
          className="pattern-catalogue-filter-popover"
          role="dialog"
          style={position}
          tabIndex={-1}
        >
          <PatternFilterSection label="Collection">
            <ButtonGroup ariaLabel="Pattern collection filter" fullWidth>
              <ButtonGroupToggle
                pressed={collectionFilter === 'all'}
                onToggle={() => setCollectionFilter('all')}
              >
                All
              </ButtonGroupToggle>
              <ButtonGroupToggle
                disabled={favoritePatternIds.length === 0}
                pressed={collectionFilter === 'favorites'}
                onToggle={() => setCollectionFilter('favorites')}
              >
                Favorites
              </ButtonGroupToggle>
              <ButtonGroupToggle
                disabled={recentPatternIds.length === 0}
                pressed={collectionFilter === 'recent'}
                onToggle={() => setCollectionFilter('recent')}
              >
                Recent
              </ButtonGroupToggle>
            </ButtonGroup>
          </PatternFilterSection>

          <PatternFilterSection label="Category">
            <div
              aria-label="Pattern category filter"
              className="pattern-catalogue-filter-options"
              role="group"
            >
              <Toggle
                pressed={categoryFilter === 'all'}
                onToggle={() => setCategoryFilter('all')}
              >
                All
              </Toggle>
              {availableCategories.map((category) => (
                <TaxonomyFilterToggle
                  key={category}
                  count={categoryCounts.get(category) ?? 0}
                  label={formatPatternCategory(category)}
                  pressed={categoryFilter === category}
                  onToggle={() => setCategoryFilter(category)}
                />
              ))}
            </div>
          </PatternFilterSection>

          <PatternFilterSection label="Rule">
            <ButtonGroup ariaLabel="Pattern rule filter" fullWidth>
              <ButtonGroupToggle
                pressed={ruleFilter === 'any'}
                onToggle={() => setRuleFilter('any')}
              >
                Any
              </ButtonGroupToggle>
              <ButtonGroupToggle
                pressed={ruleFilter === 'current'}
                onToggle={() => setRuleFilter('current')}
              >
                Current rule
              </ButtonGroupToggle>
            </ButtonGroup>
          </PatternFilterSection>

          <PatternFilterSection label="States">
            <ButtonGroup ariaLabel="Pattern state filter" fullWidth>
              <ButtonGroupToggle
                pressed={stateFilter === 'any'}
                onToggle={() => setStateFilter('any')}
              >
                Any
              </ButtonGroupToggle>
              <ButtonGroupToggle
                pressed={stateFilter === 'binary'}
                onToggle={() => setStateFilter('binary')}
              >
                Binary
              </ButtonGroupToggle>
              <ButtonGroupToggle
                pressed={stateFilter === 'multistate'}
                onToggle={() => setStateFilter('multistate')}
              >
                Multistate
              </ButtonGroupToggle>
            </ButtonGroup>
          </PatternFilterSection>

          {availableTags.length > 0 && (
            <PatternFilterSection label="Tags">
              <div
                aria-label="Pattern tag filters"
                className="pattern-catalogue-filter-options"
                role="group"
              >
                {availableTags.map((tag) => (
                  <TaxonomyFilterToggle
                    key={tag}
                    count={tagCounts.get(tag) ?? 0}
                    label={formatPatternTag(tag)}
                    pressed={selectedTagFilters.includes(tag)}
                    onToggle={() => toggleTagFilter(tag)}
                  />
                ))}
              </div>
            </PatternFilterSection>
          )}

          {activeFilterCount > 0 && (
            <Button fullWidth onClick={clearPatternFilters}>
              Clear filters
            </Button>
          )}
        </PopoverSurface>,
        document.body,
      )}
    </>
  );
}

function PatternFilterSection({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <section className="pattern-catalogue-filter-section">
      <h3>{label}</h3>
      {children}
    </section>
  );
}

function TaxonomyFilterToggle({
  count,
  label,
  onToggle,
  pressed,
}: {
  count: number;
  label: string;
  onToggle: () => void;
  pressed: boolean;
}) {
  return (
    <Toggle
      aria-label={`${label}, ${count} patterns`}
      className="pattern-catalogue-taxonomy-filter"
      pressed={pressed}
      onToggle={onToggle}
    >
      <span>{label}</span>
      <span className="pattern-catalogue-taxonomy-count">{count}</span>
    </Toggle>
  );
}

function countPatternValues<TValue extends PatternCategory | PatternTag>(
  values: readonly TValue[],
) {
  const counts = new Map<TValue, number>();

  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return counts;
}
