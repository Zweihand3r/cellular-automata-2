import { Search, X } from 'lucide-react';
import { useMemo, useRef } from 'react';
import type { PatternId } from '../../constants/patterns/patternDefinitions';
import { getPatternDefinition } from '../../simulation/patterns/patternCatalog';
import type { FixedPatternSelection } from '../../simulation/patterns/fixedPattern';
import {
  applyCurrentSeedWithPatternRulePolicy,
  applyFixedSeedSelectionWithRulePolicy,
  applyFixedSeedPatternWithRulePolicy,
  selectFixedSeedSelectionPreview,
  setFixedSeedPatternWithRulePolicy,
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
import {
  TextInput,
  TextInputAction,
} from '../components/ui/TextInput';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './PatternCatalogueScreen.css';

type PatternCatalogueScreenProps = {
  onBack: () => void;
  onRoleChange: (role: PatternCatalogueRole) => void;
  onSeedDesignerOpen: () => void;
  role: PatternCatalogueRole;
};

export function PatternCatalogueScreen({
  onBack,
  onRoleChange,
  onSeedDesignerOpen,
  role,
}: PatternCatalogueScreenProps) {
  const fixedSeedPattern = useInstrumentStore((state) => state.fixedSeedPattern);
  const activeRule = useInstrumentStore((state) => state.rule);
  const activeNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const selectFixedSeedPatternPreview = useInstrumentStore(
    (state) => state.selectFixedSeedPatternPreview,
  );
  const setFixedSeedPatternPreview = useInstrumentStore(
    (state) => state.setFixedSeedPatternPreview,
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
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'pattern-catalogue',
  });
  const isSeedDesignerContext = role === 'seed-designer';
  const selectedPatternName = getPatternDefinition(
    fixedSeedPattern.patternId,
  ).name;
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
      if (seedModeId === 'fixed'
        && fixedSeedPattern.patternId === patternId) {
        applyCurrentSeedWithPatternRulePolicy();
      } else {
        applyFixedSeedPatternWithRulePolicy(patternId);
      }
      return;
    }

    if (role === 'seed-designer') {
      recordRecentPattern(patternId);
      if (seedModeId !== 'fixed'
        || fixedSeedPattern.patternId !== patternId) {
        selectFixedSeedPatternPreview(patternId);
      }
    }
  };
  const handleSearchClear = () => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  };
  const handlePatternApply = (selection: FixedPatternSelection) => {
    if (role !== 'seed') {
      return;
    }

    recordRecentPattern(selection.patternId);
    if (seedModeId === 'fixed'
      && matchesFixedPatternSelection(fixedSeedPattern, selection)) {
      applyCurrentSeedWithPatternRulePolicy();
      return;
    }

    applyFixedSeedSelectionWithRulePolicy(selection);
  };
  const handlePatternSeed = (selection: FixedPatternSelection) => {
    recordRecentPattern(selection.patternId);
    applyFixedSeedSelectionWithRulePolicy(selection);
  };
  const handlePatternOpenSeedDesigner = (
    selection: FixedPatternSelection,
  ) => {
    recordRecentPattern(selection.patternId);

    if (seedModeId !== 'fixed'
      || !matchesFixedPatternSelection(fixedSeedPattern, selection)) {
      selectFixedSeedSelectionPreview(selection);
    }

    onSeedDesignerOpen();
  };
  const handlePatternTransform = (selection: FixedPatternSelection) => {
    if (role === 'seed') {
      recordRecentPattern(selection.patternId);

      if (seedModeId !== 'fixed'
        || fixedSeedPattern.patternId !== selection.patternId) {
        applyFixedSeedSelectionWithRulePolicy(selection);
        return;
      }

      setFixedSeedPatternWithRulePolicy({
        ...fixedSeedPattern,
        transform: selection.transform,
      });
      return;
    }

    if (role === 'seed-designer') {
      recordRecentPattern(selection.patternId);

      if (seedModeId !== 'fixed'
        || fixedSeedPattern.patternId !== selection.patternId) {
        selectFixedSeedSelectionPreview(selection);
        return;
      }

      setFixedSeedPatternPreview({
        ...fixedSeedPattern,
        transform: selection.transform,
      });
    }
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
              <TextInput
                ref={searchInputRef}
                type="search"
                aria-label="Search patterns"
                icon={<Search />}
                inlineAction={query ? (
                  <TextInputAction
                    aria-label="Clear search"
                    icon={<X />}
                    onClick={handleSearchClear}
                  />
                ) : undefined}
                placeholder="Search patterns"
                value={query}
                onChange={(event) => setSearchQuery(event.currentTarget.value)}
              />
              <PatternCatalogueFilterPopover />
            </div>
          </div>
        </PanelScreenInset>

        <div ref={contentRef} className="pattern-catalogue-list-scroll">
          <PanelScreenInset>
            <PatternCatalogueList
              definitions={filteredDefinitions}
              role={role}
              selectedPatternId={role === 'seed' || isSeedDesignerContext
                ? fixedSeedPattern.patternId
                : undefined}
              onPatternApply={handlePatternApply}
              onPatternOpenSeedDesigner={handlePatternOpenSeedDesigner}
              onPatternSeed={handlePatternSeed}
              onPatternSelect={handlePatternSelect}
              onPatternTransform={handlePatternTransform}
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

function matchesFixedPatternSelection(
  current: FixedPatternSelection,
  candidate: FixedPatternSelection,
) {
  return current.patternId === candidate.patternId
    && current.transform.reflected === candidate.transform.reflected
    && current.transform.rotation === candidate.transform.rotation;
}
