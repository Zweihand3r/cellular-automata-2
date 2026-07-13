import { Binary } from 'lucide-react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { RuleCountControls } from '../components/RuleCountControls';
import { RuleNeighborhoodSelect } from '../components/RuleNeighborhoodSelect';
import { RulePresetList } from '../components/RulePresetList';
import { RuleRandomizerControls } from '../components/RuleRandomizerControls';
import { ScreenBackButton } from '../components/ScreenBackButton';
import { useClosedPanelScrollMemory } from '../hooks/useClosedPanelScrollMemory';
import { useOverlayScrollbar } from '../hooks/useOverlayScrollbar';
import './RuleConfigScreen.css';

type RuleConfigScreenProps = {
  onBack: () => void;
};

export function RuleConfigScreen({ onBack }: RuleConfigScreenProps) {
  const scrollMemoryRef = useClosedPanelScrollMemory('rule-config');
  const { scrollbar, setScrollElement: contentRef } =
    useOverlayScrollbar<HTMLDivElement>(scrollMemoryRef);

  return (
    <div className="panel-screen rule-config-screen overlay-scrollbar-host">
      <div className="panel-screen-header rule-config-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title rule-config-title">
            <span>Rule Configuration</span>
          </div>
        </div>
      </div>

      <div
        className="panel-screen-content rule-config-content"
        ref={contentRef}
      >
        <RuleNeighborhoodSelect />

        <RuleRandomizerControls />

        <div className="rule-config-sticky-counts">
          <RuleCountControls />
        </div>

        <CollapsibleSection
          className="rule-config-presets-section"
          icon={Binary}
          sectionId="rule-config-presets"
          title="Moore 8 Presets"
        >
          <RulePresetList />
        </CollapsibleSection>
      </div>
      {scrollbar}
    </div>
  );
}
