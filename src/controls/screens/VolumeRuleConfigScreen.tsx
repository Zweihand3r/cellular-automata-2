import {
  MOORE26_VOLUME_RULE_PRESETS,
  VON_NEUMANN6_VOLUME_RULE_PRESETS,
} from '../../constants/volumeRulePresets';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import { RuleCountStickyPanel } from '../components/domain/rules/RuleCountStickyPanel';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { usePanelScreenScroll } from '../hooks/usePanelScreenScroll';
import { VolumeRandomizerLockToolbarButton } from '../volume/VolumeRandomizerLockToolbarButton';
import { VolumeRuleCountControls } from '../volume/VolumeRuleCountControls';
import { VolumeRuleNeighborhoodSelect } from '../volume/VolumeRuleNeighborhoodSelect';
import { VolumeRulePresetList } from '../volume/VolumeRulePresetList';
import { VolumeRuleRandomizerControls } from '../volume/VolumeRuleRandomizerControls';
import { VolumeRuleStateCountControl } from '../volume/VolumeRuleStateCountControl';
import './RuleConfigScreen.css';

const presetSectionIds = [
  'volume-rule-config-moore-presets',
  'volume-rule-config-von-neumann-presets',
] as const;

export function VolumeRuleConfigScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  const { contentRef, scrollbar, scrollElement } = usePanelScreenScroll({
    screen: 'rule-config',
  });

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={[
          <VolumeRandomizerLockToolbarButton
            key="rule-lock"
            target="rule"
          />,
          <CollapseSectionsButton
            key="collapse"
            sectionIds={[...presetSectionIds]}
          />,
        ]}
        title="3D Rule Configuration"
        titleClassName="rule-config-title"
        onBack={onBack}
      />

      <PanelScreenContent
        className="rule-config-content volume-rule-config-content"
        ref={contentRef}
      >
        <PanelScreenInset>
          <VolumeRuleNeighborhoodSelect />
        </PanelScreenInset>

        <PanelScreenInset>
          <VolumeRuleRandomizerControls />
        </PanelScreenInset>

        <RuleCountStickyPanel scrollRoot={scrollElement}>
          <VolumeRuleCountControls />
          <VolumeRuleStateCountControl />
        </RuleCountStickyPanel>

        <CollapsibleSectionStack>
          <CollapsibleSection
            className="rule-config-presets-section"
            sectionId="volume-rule-config-moore-presets"
            title="Moore 26 Presets"
          >
            <VolumeRulePresetList
              ariaLabel="Moore 26 rule presets"
              presets={MOORE26_VOLUME_RULE_PRESETS}
            />
          </CollapsibleSection>

          <CollapsibleSection
            className="rule-config-presets-section"
            sectionId="volume-rule-config-von-neumann-presets"
            title="Von Neumann 6 Presets"
          >
            <VolumeRulePresetList
              ariaLabel="Von Neumann 6 rule presets"
              presets={VON_NEUMANN6_VOLUME_RULE_PRESETS}
            />
          </CollapsibleSection>
        </CollapsibleSectionStack>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
