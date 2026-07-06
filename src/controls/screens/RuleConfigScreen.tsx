import { Binary } from 'lucide-react';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { RuleCountControls } from '../components/RuleCountControls';
import { RuleNeighborhoodSelect } from '../components/RuleNeighborhoodSelect';
import { RulePresetList } from '../components/RulePresetList';
import { RuleRandomizerControls } from '../components/RuleRandomizerControls';
import { ScreenBackButton } from '../components/ScreenBackButton';
import './RuleConfigScreen.css';

type RuleConfigScreenProps = {
  onBack: () => void;
};

export function RuleConfigScreen({ onBack }: RuleConfigScreenProps) {
  return (
    <div className="panel-screen rule-config-screen">
      <div className="panel-screen-header rule-config-header">
        <div className="panel-screen-heading">
          <ScreenBackButton onBack={onBack} />
          <div className="panel-screen-title rule-config-title">
            <span>Rule Configuration</span>
          </div>
        </div>
      </div>

      <div className="panel-screen-content rule-config-content">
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
    </div>
  );
}
