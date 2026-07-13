import { Binary } from 'lucide-react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import { RuleCountControls } from '../components/RuleCountControls';
import { RuleNeighborhoodSelect } from '../components/RuleNeighborhoodSelect';
import { RulePresetList } from '../components/RulePresetList';
import { RuleRandomizerControls } from '../components/RuleRandomizerControls';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { RandomizerLockToolbarButton } from '../components/RandomizerLockToolbarButton';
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
      <PanelScreenHeader
        actions={[
          <RandomizerLockToolbarButton key="rule-lock" target="rule" />,
          <CollapseSectionsButton key="collapse" sectionIds={['rule-config-presets']} />,
        ]}
        className="rule-config-header"
        title="Rule Configuration"
        titleClassName="rule-config-title"
        onBack={onBack}
      />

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
