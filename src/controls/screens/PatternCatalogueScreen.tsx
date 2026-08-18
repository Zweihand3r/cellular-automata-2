import { Search } from 'lucide-react';
import { useMemo } from 'react';
import type { PatternId } from '../../constants/patterns/patternDefinitions';
import { getPatternDefinition } from '../../simulation/patterns/patternCatalog';
import {
  applyCurrentSeedWithPatternRulePolicy,
  applyFixedSeedPatternWithRulePolicy,
} from '../../state/patternSeedActions';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { usePatternCatalogueStore } from '../../state/usePatternCatalogueStore';
import { PatternCatalogueList } from '../components/domain/patterns/PatternCatalogueList';
import { PatternCatalogueFilterPopover } from '../components/domain/patterns/PatternCatalogueFilterPopover';
import { PatternRulePolicySwitch } from '../components/domain/patterns/PatternRulePolicySwitch';
import { filterPatternDefinitions } from '../components/domain/patterns/patternCatalogueFilters';
import {
  PATTERN_CATALOGUE_ROLE_OPTIONS,
  type PatternCatalogueRole,
} from '../components/domain/patterns/patternCatalogueRoles';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { Button } from '../components/ui/Button';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './PatternCatalogueScreen.css';

type PatternCatalogueScreenProps = {
  onBack: () => void;
  onRoleChange: (role: PatternCatalogueRole) => void;
  role: PatternCatalogueRole;
};

export function PatternCatalogueScreen({
  onBack,
  onRoleChange,
  role,
}: PatternCatalogueScreenProps) {
  const fixedSeedPatternId = useInstrumentStore(
    (state) => state.fixedSeedPattern.patternId,
  );
  const activeRule = useInstrumentStore((state) => state.rule);
  const activeNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const selectFixedSeedPatternPreview = useInstrumentStore(
    (state) => state.selectFixedSeedPatternPreview,
  );
  const recordRecentPattern = usePatternCatalogueStore(
    (state) => state.recordRecentPattern,
  );
  const categoryFilter = usePatternCatalogueStore(
    (state) => state.categoryFilter,
  );
  const collectionFilter = usePatternCatalogueStore(
    (state) => state.collectionFilter,
  );
  const favoritePatternIds = usePatternCatalogueStore(
    (state) => state.favoritePatternIds,
  );
  const query = usePatternCatalogueStore((state) => state.searchQuery);
  const recentPatternIds = usePatternCatalogueStore(
    (state) => state.recentPatternIds,
  );
  const ruleFilter = usePatternCatalogueStore((state) => state.ruleFilter);
  const selectedTagFilters = usePatternCatalogueStore(
    (state) => state.selectedTagFilters,
  );
  const setSearchQuery = usePatternCatalogueStore(
    (state) => state.setSearchQuery,
  );
  const stateFilter = usePatternCatalogueStore((state) => state.stateFilter);
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'pattern-catalogue',
  });
  const isSeedDesignerContext = role === 'seed-designer';
  const selectedPatternName = getPatternDefinition(fixedSeedPatternId).name;
  const filteredDefinitions = useMemo(() => filterPatternDefinitions({
    category: categoryFilter,
    collection: collectionFilter,
    favoritePatternIds,
    query,
    recentPatternIds,
    rule: ruleFilter,
    selectedTags: selectedTagFilters,
    states: stateFilter,
  }, activeRule, activeNeighborhoodMask), [
    activeNeighborhoodMask,
    activeRule,
    categoryFilter,
    collectionFilter,
    favoritePatternIds,
    query,
    recentPatternIds,
    ruleFilter,
    selectedTagFilters,
    stateFilter,
  ]);
  const handlePatternSelect = (patternId: PatternId) => {
    if (role === 'seed') {
      recordRecentPattern(patternId);
      applyFixedSeedPatternWithRulePolicy(patternId);
      return;
    }

    if (role === 'seed-designer') {
      recordRecentPattern(patternId);
      selectFixedSeedPatternPreview(patternId);
    }
  };
  const handlePatternApply = (patternId: PatternId) => {
    if (role !== 'seed') {
      return;
    }

    recordRecentPattern(patternId);
    if (seedModeId === 'fixed' && fixedSeedPatternId === patternId) {
      applyCurrentSeedWithPatternRulePolicy();
      return;
    }

    applyFixedSeedPatternWithRulePolicy(patternId);
  };

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <ToolbarSelect
            ariaLabel="Temporary catalogue role"
            maxWidth={112}
            options={PATTERN_CATALOGUE_ROLE_OPTIONS}
            value={role}
            onChange={(value) => {
              const nextRole = value as PatternCatalogueRole;
              onRoleChange(nextRole);
            }}
          />
        )}
        title={isSeedDesignerContext ? 'Choose Pattern' : 'Pattern Catalogue'}
        onBack={onBack}
      />

      <PanelScreenContent
        className={`pattern-catalogue-content ${
          isSeedDesignerContext ? 'has-selection-action' : ''
        }`}
      >
        <PanelScreenInset>
          <div className="pattern-catalogue-top-controls">
            <PatternRulePolicySwitch />
            <div className="pattern-catalogue-discovery-row">
              <label className="pattern-catalogue-search">
                <Search aria-hidden="true" size={14} />
                <span className="pattern-catalogue-sr-only">Search patterns</span>
                <input
                  type="search"
                  value={query}
                  placeholder="Search patterns"
                  onChange={(event) => setSearchQuery(event.currentTarget.value)}
                />
              </label>
              <PatternCatalogueFilterPopover />
            </div>
          </div>
        </PanelScreenInset>

        <div ref={contentRef} className="pattern-catalogue-list-scroll">
          <PanelScreenInset>
            <PatternCatalogueList
              definitions={filteredDefinitions}
              role={role}
              selectedPatternId={isSeedDesignerContext
                ? fixedSeedPatternId
                : undefined}
              onPatternApply={handlePatternApply}
              onPatternSelect={handlePatternSelect}
            />
          </PanelScreenInset>
        </div>

        {isSeedDesignerContext && (
          <div className="pattern-catalogue-selection-footer">
            <PanelScreenInset className="pattern-catalogue-selection-footer-inner">
              <div
                aria-live="polite"
                className="pattern-catalogue-selection-summary"
              >
                <span>Selected pattern</span>
                <strong title={selectedPatternName}>
                  {selectedPatternName}
                </strong>
              </div>
              <Button onClick={onBack}>
                Return to Designer
              </Button>
            </PanelScreenInset>
          </div>
        )}
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
