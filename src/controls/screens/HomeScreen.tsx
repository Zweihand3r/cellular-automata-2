import { formatRule, matchesRule } from '../../simulation/rules/lifeLikeRule';
import { RULE_PRESETS } from '../../constants/rulePresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { GridSection } from '../sections/GridSection';
import { RuleSection } from '../sections/RuleSection';
import { SettingsSection } from '../sections/SettingsSection';
import { TransportSection } from '../sections/TransportSection';
import { VisualSection } from '../sections/VisualSection';
import './HomeScreen.css';

export type HomeScreenProps = {
  onAgePresetsOpen: () => void;
  onDecayPresetsOpen: () => void;
  onRulePresetsOpen: () => void;
};

export function HomeScreen({
  onAgePresetsOpen,
  onDecayPresetsOpen,
  onRulePresetsOpen,
}: HomeScreenProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const matchingPreset = RULE_PRESETS.find((preset) => matchesRule(rule, preset));
  const ruleName = matchingPreset?.name ?? rule.name;
  const ruleLabel = `${ruleName} ${formatRule(rule)}`;

  return (
    <div className="panel-screen home-panel-screen">
      <div className="panel-screen-header">
        <div className="panel-screen-title">
          <span>Living Canvas</span>
          <span className="panel-screen-meta">{ruleLabel}</span>
        </div>
      </div>

      <div className="panel-screen-content">
        <TransportSection />

        <GridSection />

        <VisualSection
          onAgePresetsOpen={onAgePresetsOpen}
          onDecayPresetsOpen={onDecayPresetsOpen}
        />

        <RuleSection
          onRulePresetsOpen={onRulePresetsOpen}
          ruleLabel={ruleLabel}
        />

        <SettingsSection />
      </div>
    </div>
  );
}
