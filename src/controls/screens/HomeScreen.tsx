import { formatRule, matchesRule } from '../../simulation/rules/lifeLikeRule';
import { RULE_PRESETS } from '../../constants/rulePresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { GridSection } from '../sections/GridSection';
import { RuleSection } from '../sections/RuleSection';
import { TransportSection } from '../sections/TransportSection';
import { VisualSection } from '../sections/VisualSection';
import './HomeScreen.css';

export type HomeScreenProps = {
  onClose: () => void;
  onRulePresetsOpen: () => void;
};

export function HomeScreen({ onClose, onRulePresetsOpen }: HomeScreenProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const matchingPreset = RULE_PRESETS.find((preset) => matchesRule(rule, preset));
  const ruleName = matchingPreset?.name ?? rule.name;
  const ruleLabel = `${ruleName} ${formatRule(rule)}`;

  return (
    <>
      <div className="control-panel-title">
        <span>Living Canvas</span>
        <span className="control-panel-meta">{ruleLabel}</span>
      </div>

      <button type="button" className="panel-close" aria-label="Close controls" onClick={onClose} />

      <TransportSection />

      <GridSection />

      <VisualSection />

      <RuleSection
        onRulePresetsOpen={onRulePresetsOpen}
        ruleLabel={ruleLabel}
      />
    </>
  );
}
