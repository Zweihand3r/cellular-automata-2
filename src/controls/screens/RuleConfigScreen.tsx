import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import { RuleCountControls } from '../components/domain/rules/RuleCountControls';
import { RuleCountStickyPanel } from '../components/domain/rules/RuleCountStickyPanel';
import { RuleNeighborhoodSelect } from '../components/domain/rules/RuleNeighborhoodSelect';
import { RulePresetList } from '../components/domain/rules/RulePresetList';
import { RuleRandomizerControls } from '../components/domain/rules/RuleRandomizerControls';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { PanelScreen, PanelScreenContent } from '../components/layout/PanelScreen';
import { RandomizerLockToolbarButton } from '../components/domain/randomizer/RandomizerLockToolbarButton';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import './RuleConfigScreen.css';

type RuleConfigScreenProps = {
  onBack: () => void;
};

export function RuleConfigScreen({ onBack }: RuleConfigScreenProps) {
  const { contentRef, scrollbar, scrollElement } = usePanelScreenScroll({
    screen: 'rule-config',
  });

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={[
          <RandomizerLockToolbarButton key="rule-lock" target="rule" />,
          <CollapseSectionsButton key="collapse" sectionIds={['rule-config-presets']} />,
        ]}
        title="Rule Configuration"
        titleClassName="rule-config-title"
        onBack={onBack}
      />

      <PanelScreenContent
        className="rule-config-content"
        ref={contentRef}
      >
        <RuleNeighborhoodSelect />

        <RuleRandomizerControls />

        <RuleCountStickyPanel scrollRoot={scrollElement}>
          <RuleCountControls />
        </RuleCountStickyPanel>

        <CollapsibleSection
          className="rule-config-presets-section"
          sectionId="rule-config-presets"
          title="Moore 8 Presets"
        >
          <RulePresetList />
        </CollapsibleSection>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
