import { ListFilter, Search, Tags } from 'lucide-react';
import { useState } from 'react';
import type { PatternId } from '../../constants/patterns/patternDefinitions';
import { getPatternDefinition } from '../../simulation/patterns/patternCatalog';
import {
  applyCurrentSeedWithPatternRulePolicy,
  applyFixedSeedPatternWithRulePolicy,
} from '../../state/patternSeedActions';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { usePatternCatalogueStore } from '../../state/usePatternCatalogueStore';
import { PatternCatalogueList } from '../components/domain/patterns/PatternCatalogueList';
import { PatternRulePolicySwitch } from '../components/domain/patterns/PatternRulePolicySwitch';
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
  const [query, setQuery] = useState('');
  const fixedSeedPatternId = useInstrumentStore(
    (state) => state.fixedSeedPattern.patternId,
  );
  const seedModeId = useInstrumentStore((state) => state.seedModeId);
  const selectFixedSeedPatternPreview = useInstrumentStore(
    (state) => state.selectFixedSeedPatternPreview,
  );
  const recordRecentPattern = usePatternCatalogueStore(
    (state) => state.recordRecentPattern,
  );
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'pattern-catalogue',
  });
  const isSeedDesignerContext = role === 'seed-designer';
  const selectedPatternName = getPatternDefinition(fixedSeedPatternId).name;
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
                  onChange={(event) => setQuery(event.currentTarget.value)}
                />
              </label>
              <Button
                aria-label="Filter patterns"
                icon={<ListFilter aria-hidden="true" />}
                title="Filter patterns"
              />
              <Button
                aria-label="Filter patterns by tag"
                icon={<Tags aria-hidden="true" />}
                title="Filter patterns by tag"
              />
            </div>
          </div>
        </PanelScreenInset>

        <div ref={contentRef} className="pattern-catalogue-list-scroll">
          <PanelScreenInset>
            <PatternCatalogueList
              query={query}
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
