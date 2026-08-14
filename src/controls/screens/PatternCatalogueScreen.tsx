import { ListFilter, Search, Tags } from 'lucide-react';
import { useState } from 'react';
import { PatternCatalogueList } from '../components/domain/patterns/PatternCatalogueList';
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
import { ToolbarSelect } from '../components/ui/ToolbarSelect';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './PatternCatalogueScreen.css';

type PatternCatalogueScreenProps = {
  onBack: () => void;
};

export function PatternCatalogueScreen({
  onBack,
}: PatternCatalogueScreenProps) {
  const [role, setRole] = useState<PatternCatalogueRole>('browse');
  const [query, setQuery] = useState('');
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'pattern-catalogue',
  });

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <ToolbarSelect
            ariaLabel="Temporary catalogue role"
            maxWidth={112}
            options={PATTERN_CATALOGUE_ROLE_OPTIONS}
            value={role}
            onChange={(value) => setRole(value as PatternCatalogueRole)}
          />
        )}
        title="Pattern Catalogue"
        onBack={onBack}
      />

      <PanelScreenContent className="pattern-catalogue-content">
        <PanelScreenInset>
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
        </PanelScreenInset>

        <div ref={contentRef} className="pattern-catalogue-list-scroll">
          <PanelScreenInset>
            <PatternCatalogueList query={query} role={role} />
          </PanelScreenInset>
        </div>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
