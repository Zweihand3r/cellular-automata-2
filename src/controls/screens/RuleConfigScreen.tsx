import { useState } from 'react';
import {
  CollapsibleSection,
  CollapsibleSectionStack,
} from '../components/layout/CollapsibleSection';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import { RuleCountControls } from '../components/domain/rules/RuleCountControls';
import { RuleCountStickyPanel } from '../components/domain/rules/RuleCountStickyPanel';
import { ExtendedRulePresetList } from '../components/domain/rules/ExtendedRulePresetList';
import { RuleNeighborhoodSelect } from '../components/domain/rules/RuleNeighborhoodSelect';
import { RuleNeighborhoodMask } from '../components/domain/rules/RuleNeighborhoodMask';
import { RulePresetList } from '../components/domain/rules/RulePresetList';
import { RulePresetSourceSelect } from '../components/domain/rules/RulePresetSourceSelect';
import type { RulePresetCatalogSource } from '../components/domain/rules/ruleControlOptions';
import { RuleRandomizerControls } from '../components/domain/rules/RuleRandomizerControls';
import { RuleStateCountControl } from '../components/domain/rules/RuleStateCountControl';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import {
  PanelScreen,
  PanelScreenContent,
  PanelScreenInset,
} from '../components/layout/PanelScreen';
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
  const [presetSource, setPresetSource] =
    useState<RulePresetCatalogSource>('current');

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={[
          <RandomizerLockToolbarButton key="rule-lock" target="rule" />,
          <CollapseSectionsButton
            key="collapse"
            sectionIds={[
              'rule-config-presets',
              'rule-config-extended-rules',
            ]}
          />,
        ]}
        title="Rule configuration"
        titleClassName="rule-config-title"
        onBack={onBack}
      />

      <PanelScreenContent
        className="rule-config-content"
        ref={contentRef}
      >
        <PanelScreenInset>
          <RuleNeighborhoodMask />
        </PanelScreenInset>

        <PanelScreenInset>
          <RuleNeighborhoodSelect />
        </PanelScreenInset>

        <PanelScreenInset>
          <RuleRandomizerControls />
        </PanelScreenInset>

        <RuleCountStickyPanel scrollRoot={scrollElement}>
          <RuleCountControls />
          <RuleStateCountControl />
        </RuleCountStickyPanel>

        <CollapsibleSectionStack>
          <CollapsibleSection
            className="rule-config-presets-section"
            controls={[{
              id: 'rule-preset-source',
              content: (
                <RulePresetSourceSelect
                  source={presetSource}
                  onChange={setPresetSource}
                />
              ),
            }]}
            sectionId="rule-config-presets"
            title="Presets"
          >
            <RulePresetList source={presetSource} />
          </CollapsibleSection>

          <CollapsibleSection
            className="rule-config-presets-section"
            sectionId="rule-config-extended-rules"
            title="Extended rules"
          >
            <ExtendedRulePresetList />
          </CollapsibleSection>
        </CollapsibleSectionStack>
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
