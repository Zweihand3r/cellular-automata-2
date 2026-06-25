import { formatRule, matchesRule } from '../../simulation/rules/lifeLikeRule';
import { RULE_PRESETS } from '../../constants/rulePresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { GridSection } from '../sections/GridSection';
import { DrawSection } from '../sections/DrawSection';
import { LineagesSection } from '../sections/LineagesSection';
import { PlanetSection } from '../sections/PlanetSection';
import { RuleSection } from '../sections/RuleSection';
import { SeedSection } from '../sections/SeedSection';
import { SettingsSection } from '../sections/SettingsSection';
import { TransportSection } from '../sections/TransportSection';
import { VisualSection } from '../sections/VisualSection';
import './HomeScreen.css';

export type HomeScreenProps = {
  onBrushDesignerOpen: () => void;
  onControlsOpen: () => void;
  onRulePresetsOpen: () => void;
  onSeedDesignerOpen: () => void;
  onVisualCustomizationOpen: () => void;
};

export function HomeScreen({
  onBrushDesignerOpen,
  onControlsOpen,
  onRulePresetsOpen,
  onSeedDesignerOpen,
  onVisualCustomizationOpen,
}: HomeScreenProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const matchingPreset = RULE_PRESETS.find((preset) => matchesRule(rule, preset));
  const ruleName = matchingPreset?.name ?? rule.name;
  const ruleLabel = `${ruleName} ${formatRule(rule)}`;
  const ruleSummary = formatRule(rule)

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

        {displayMode === 'planet' ? <PlanetSection /> : <GridSection />}

        {displayMode === 'flat' && (
          <DrawSection
            onBrushDesignerOpen={onBrushDesignerOpen}
          />
        )}

        {displayMode === 'flat' && <LineagesSection />}

        <SeedSection
          onSeedDesignerOpen={onSeedDesignerOpen}
        />

        <VisualSection
          onVisualCustomizationOpen={onVisualCustomizationOpen}
        />

        <RuleSection
          onRulePresetsOpen={onRulePresetsOpen}
          ruleName={ruleName}
          ruleSummary={ruleSummary}
        />

        <SettingsSection
          onControlsOpen={onControlsOpen}
        />
      </div>
    </div>
  );
}
