import { formatRule, matchesRule } from '../../simulation/rules/moore8Rule';
import { MOORE8_RULE_PRESETS } from '../../constants/rulePresets';
import { type ShadingMode } from '../../constants/visualPresets';
import { getSeedPattern } from '../../simulation/seeding/seedPatterns';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { GridSection } from '../sections/GridSection';
import { DrawSection } from '../sections/DrawSection';
import { LineagesSection } from '../sections/LineagesSection';
import { PlanetSection } from '../sections/PlanetSection';
import { RandomizerSection } from '../sections/RandomizerSection';
import { RuleSection } from '../sections/RuleSection';
import { SeedSection } from '../sections/SeedSection';
import { SettingsSection } from '../sections/SettingsSection';
import { SimulationSection } from '../sections/SimulationSection';
import { SnapshotsSection } from '../sections/SnapshotsSection';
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
  const seedPatternId = useInstrumentStore((state) => state.seedPatternId);
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const matchingPreset = MOORE8_RULE_PRESETS.find((preset) => matchesRule(rule, preset));
  const ruleName = matchingPreset?.name ?? rule.name;
  const headerRuleLabel = matchingPreset?.name ?? formatRule(rule);
  const seedLabel = getSeedPattern(seedPatternId).name;
  const shadingLabel = formatShadingMode(shadingMode);
  const ruleSummary = formatRule(rule);
  const homeStatusLabel = `${headerRuleLabel} • ${seedLabel} • ${shadingLabel}`;

  return (
    <div className="panel-screen home-panel-screen">
      <div className="panel-screen-header">
        <div className="home-status-line" aria-label={homeStatusLabel} title={homeStatusLabel}>
          <span className="home-status-rule">{headerRuleLabel}</span>
          <span className="home-status-separator" aria-hidden="true">•</span>
          <span className="home-status-fixed">{seedLabel}</span>
          <span className="home-status-separator" aria-hidden="true">•</span>
          <span className="home-status-fixed">{shadingLabel}</span>
        </div>
      </div>

      <div className="panel-screen-content">
        <SimulationSection />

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

function formatShadingMode(shadingMode: ShadingMode) {
  const labels: Record<ShadingMode, string> = {
    age: 'Age',
    decay: 'Decay',
    lifecycle: 'Lifecycle',
    mono: 'Mono',
  };

  return labels[shadingMode];
}
