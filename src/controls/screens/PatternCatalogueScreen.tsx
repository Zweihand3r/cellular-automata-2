import { Search, X } from 'lucide-react';
import { useMemo, useRef } from 'react';
import { PATTERN_DEFINITIONS, type PatternId } from '../../constants/patterns/patternDefinitions';
import { getPatternDefinition } from '../../simulation/patterns/patternCatalog';
import type { FixedPatternSelection } from '../../simulation/patterns/fixedPattern';
import {
  applyCurrentBrushPatternRulePolicy,
  applyCurrentSeedWithPatternRulePolicy,
  applyFixedSeedSelectionWithRulePolicy,
  applyFixedSeedPatternWithRulePolicy,
  selectFixedBrushPatternWithRulePolicy,
  selectFixedSeedSelectionPreview,
  setFixedBrushPatternWithRulePolicy,
  setFixedSeedPatternWithRulePolicy,
} from '../../state/patternSeedActions';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { usePatternCatalogueStore } from '../../state/usePatternCatalogueStore';
import { useUserPatternStore } from '../../state/useUserPatternStore';
import { UserPatternCapturePopover } from '../components/domain/patterns/UserPatternCapturePopover';
import { UserPatternLibraryStatus } from '../components/domain/patterns/UserPatternLibraryStatus';
import { CollapsibleSection, CollapsibleSectionStack } from '../components/layout/CollapsibleSection';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import { PatternCatalogueList } from '../components/domain/patterns/PatternCatalogueList';
import { PatternCatalogueFilterPopover } from '../components/domain/patterns/PatternCatalogueFilterPopover';
import { PatternRulePolicySwitch } from '../components/domain/patterns/PatternRulePolicySwitch';
import { filterPatternDefinitions } from '../components/domain/patterns/patternCatalogueFilters';
import type { PatternCatalogueRole } from '../components/domain/patterns/patternCatalogueRoles';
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
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './PatternCatalogueScreen.css';

type PatternCatalogueScreenProps = {
  onBack: () => void;
  onSeedDesignerOpen: () => void;
  role: PatternCatalogueRole;
};

export function PatternCatalogueScreen({
  onBack,
  onSeedDesignerOpen,
  role,
}: PatternCatalogueScreenProps) {
  const userEntries = useUserPatternStore((state) => state.entries);
  const flatView = useInstrumentStore((state) => state.displayMode === 'flat');
  const fixedSeedPattern = useInstrumentStore((state) => state.fixedSeedPattern);
  const fixedBrushPattern = useInstrumentStore((state) => state.fixedBrushPattern);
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
  const setFixedBrushPattern = useInstrumentStore(
    (state) => state.setFixedBrushPattern,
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
  const isBrushDesignerContext = role === 'brush-designer';
  const isDesignerContext = isSeedDesignerContext || isBrushDesignerContext;
  const activePattern = role === 'brush' || role === 'brush-designer'
    ? fixedBrushPattern
    : fixedSeedPattern;
  const selectedPatternName = getPatternDefinition(
    activePattern.patternId,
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
  }, activeRule, activeNeighborhoodMask, [
    ...PATTERN_DEFINITIONS, ...userEntries.map((entry) => entry.metadata.definition),
  ]), [
    userEntries,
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
  const handlePatternSelect = async (patternId: PatternId) => {
    if (role === 'seed') {
      recordRecentPattern(patternId);
      if (seedModeId === 'fixed'
        && fixedSeedPattern.patternId === patternId) {
        await applyCurrentSeedWithPatternRulePolicy();
      } else {
        await applyFixedSeedPatternWithRulePolicy(patternId);
      }
      return;
    }

    if (role === 'seed-designer') {
      recordRecentPattern(patternId);
      if (seedModeId !== 'fixed'
        || fixedSeedPattern.patternId !== patternId) {
        await selectFixedSeedPatternPreview(patternId);
      }
      return;
    }

    if (role === 'brush' || role === 'brush-designer') {
      recordRecentPattern(patternId);
      await selectFixedBrushPatternWithRulePolicy(patternId);
    }
  };
  const handleSearchClear = () => {
    setSearchQuery('');
    searchInputRef.current?.focus();
  };
  const handlePatternApply = async (selection: FixedPatternSelection) => {
    if (role !== 'seed') {
      return;
    }

    recordRecentPattern(selection.patternId);
    if (seedModeId === 'fixed'
      && matchesFixedPatternSelection(fixedSeedPattern, selection)) {
      await applyCurrentSeedWithPatternRulePolicy();
      return;
    }

    await applyFixedSeedSelectionWithRulePolicy(selection);
  };
  const handlePatternSeed = async (selection: FixedPatternSelection) => {
    recordRecentPattern(selection.patternId);
    await applyFixedSeedSelectionWithRulePolicy(selection);
  };
  const handlePatternBrush = async (selection: FixedPatternSelection) => {
    recordRecentPattern(selection.patternId);
    await setFixedBrushPatternWithRulePolicy(selection);
  };
  const handlePatternOpenSeedDesigner = async (
    selection: FixedPatternSelection,
  ) => {
    recordRecentPattern(selection.patternId);

    if (seedModeId !== 'fixed'
      || !matchesFixedPatternSelection(fixedSeedPattern, selection)) {
      await selectFixedSeedSelectionPreview(selection);
    }

    const currentState = useInstrumentStore.getState();

    if (
      currentState.seedModeId === 'fixed'
      && matchesFixedPatternSelection(
        currentState.fixedSeedPattern,
        selection,
      )
    ) {
      onSeedDesignerOpen();
    }
  };
  const handlePatternTransform = async (selection: FixedPatternSelection) => {
    if (role === 'seed') {
      recordRecentPattern(selection.patternId);

      if (seedModeId !== 'fixed'
        || fixedSeedPattern.patternId !== selection.patternId) {
        await applyFixedSeedSelectionWithRulePolicy(selection);
        return;
      }

      await setFixedSeedPatternWithRulePolicy({
        ...fixedSeedPattern,
        transform: selection.transform,
      });
      return;
    }

    if (role === 'seed-designer') {
      recordRecentPattern(selection.patternId);

      if (seedModeId !== 'fixed'
        || fixedSeedPattern.patternId !== selection.patternId) {
        await selectFixedSeedSelectionPreview(selection);
        return;
      }

      await setFixedSeedPatternPreview({
        ...fixedSeedPattern,
        transform: selection.transform,
      });
      return;
    }

    if (role === 'brush' || role === 'brush-designer') {
      recordRecentPattern(selection.patternId);

      if (fixedBrushPattern.patternId !== selection.patternId) {
        await setFixedBrushPatternWithRulePolicy(selection);
        return;
      }

      await setFixedBrushPattern(selection);
    }
  };

  return (
    <PanelScreen>
      <PanelScreenHeader
        title={isDesignerContext ? 'Choose Pattern' : 'Pattern Catalogue'}
        actions={<CollapseSectionsButton sectionIds={['patterns-user', 'patterns-built-in']} />}
        onBack={onBack}
      />

      <PanelScreenContent
        className={`pattern-catalogue-content ${
          isDesignerContext ? 'has-selection-action' : ''
        }`}
      >
        <PanelScreenInset>
          <div className="pattern-catalogue-top-controls">
            <PatternRulePolicySwitch
              label={role === 'brush' || role === 'brush-designer'
                ? 'Apply pattern rule on selection'
                : undefined}
              onPolicyChange={(policy) => {
                if (
                  policy === 'documented'
                  && (role === 'brush' || role === 'brush-designer')
                ) {
                  applyCurrentBrushPatternRulePolicy();
                }
              }}
            />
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
          <CollapsibleSectionStack>
            {(['user', 'built-in'] as const).map((source) => (
              <CollapsibleSection
                key={source}
                sectionId={source === 'user' ? 'patterns-user' : 'patterns-built-in'}
                title={source === 'user' ? 'My patterns' : 'Built-in patterns'}
                controls={source === 'user' && flatView ? [{
                  id: 'add-pattern-from-selection',
                  content: <UserPatternCapturePopover />,
                }] : undefined}
              >
                {source === 'user' && <UserPatternLibraryStatus />}
                <PatternCatalogueList
                  definitions={filteredDefinitions.filter((definition) => (definition.rights === 'user') === (source === 'user'))}
                  role={role}
                  selectedPatternId={role !== 'browse' ? activePattern.patternId : undefined}
                  onPatternApply={handlePatternApply}
                  onPatternBrush={flatView ? handlePatternBrush : undefined}
                  onPatternOpenSeedDesigner={handlePatternOpenSeedDesigner}
                  onPatternSeed={handlePatternSeed}
                  onPatternSelect={handlePatternSelect}
                  onPatternTransform={handlePatternTransform}
                />
              </CollapsibleSection>
            ))}
          </CollapsibleSectionStack>
        </div>

        {isDesignerContext && (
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
                Return to {isBrushDesignerContext ? 'Brush Designer' : 'Designer'}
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
