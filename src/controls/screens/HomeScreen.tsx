import { formatRule, matchesRule } from '../../simulation/rules/moore8Rule';
import { getRuleNeighborhood } from '../../simulation/rules/ruleNeighborhood';
import { MOORE8_RULE_PRESETS } from '../../constants/rulePresets';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { GridSection } from '../sections/GridSection';
import { DrawSection } from '../sections/DrawSection';
import { LineagesSection } from '../sections/LineagesSection';
import { PlanetSection } from '../sections/PlanetSection';
import { RandomizerSection } from '../sections/RandomizerSection';
import { RuleSection } from '../sections/RuleSection';
import { SeedSection } from '../sections/SeedSection';
import { SettingsSection } from '../sections/SettingsSection';
import { SnapshotsSection } from '../sections/SnapshotsSection';
import { TransportSection } from '../sections/TransportSection';
import { VisualSection } from '../sections/VisualSection';
import './HomeScreen.css';

export type HomeScreenProps = {
  onBrushDesignerOpen: () => void;
  onControlsOpen: () => void;
  onRandomizerOpen: () => void;
  onRuleConfigOpen: () => void;
  onSeedDesignerOpen: () => void;
  onSnapshotsOpen: () => void;
  onVisualCustomizationOpen: () => void;
};

export function HomeScreen({
  onBrushDesignerOpen,
  onControlsOpen,
  onRandomizerOpen,
  onRuleConfigOpen,
  onSeedDesignerOpen,
  onSnapshotsOpen,
  onVisualCustomizationOpen,
}: HomeScreenProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const matchingPreset = MOORE8_RULE_PRESETS.find((preset) => matchesRule(rule, preset));
  const ruleName = matchingPreset?.name ?? rule.name;
  const ruleNeighborhoodLabel = getRuleNeighborhood(ruleNeighborhood).label;
  const ruleLabel = `${ruleName} ${formatRule(rule)} / ${ruleNeighborhoodLabel}`;
  const ruleSummary = `${formatRule(rule)} / ${ruleNeighborhoodLabel}`;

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

        <RandomizerSection onRandomizerOpen={onRandomizerOpen} />

        <RuleSection
          onRuleConfigOpen={onRuleConfigOpen}
          ruleName={ruleName}
          ruleSummary={ruleSummary}
        />

        {displayMode === 'flat' && <LineagesSection />}

        <VisualSection
          onVisualCustomizationOpen={onVisualCustomizationOpen}
        />

        {displayMode === 'flat' && (
          <DrawSection
            onBrushDesignerOpen={onBrushDesignerOpen}
          />
        )}

        <SeedSection
          onSeedDesignerOpen={onSeedDesignerOpen}
        />

        {displayMode === 'planet' ? <PlanetSection /> : <GridSection />}

        <SnapshotsSection onSnapshotsOpen={onSnapshotsOpen} />

        <SettingsSection
          onControlsOpen={onControlsOpen}
        />
      </div>
    </div>
  );
}
