import { Binary } from 'lucide-react';
import { useInstrumentStore } from '../../state/useInstrumentStore';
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
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const isMoore8 = ruleNeighborhood === 'moore8';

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

        {isMoore8 && <RuleRandomizerControls />}

        <RuleCountControls />

        {isMoore8 && (
          <CollapsibleSection
            className="rule-config-presets-section"
            icon={Binary}
            sectionId="rule-config-presets"
            title="Presets"
          >
            <RulePresetList />
          </CollapsibleSection>
        )}
      </div>
    </div>
  );
}
