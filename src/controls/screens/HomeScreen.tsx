import { MOORE8_RULE_PRESETS } from '../../constants/rulePresets';
import { matchesRule } from '../../simulation/rules/moore8Rule';
import { getRuleNeighborhood } from '../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../simulation/rules/ruleNotation';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { DrawSection } from '../sections/DrawSection';
import { GridSection } from '../sections/GridSection';
import { LineagesSection } from '../sections/LineagesSection';
import { PlanetSection } from '../sections/PlanetSection';
import { RandomizerSection } from '../sections/RandomizerSection';
import { RuleSection } from '../sections/RuleSection';
import { SeedSection } from '../sections/SeedSection';
import { SettingsSection } from '../sections/SettingsSection';
import { SimulationSection } from '../sections/SimulationSection';
import { SnapshotsSection } from '../sections/SnapshotsSection';
import { VisualSection } from '../sections/VisualSection';
export type HomeScreenSectionsProps = {
  onBrushDesignerOpen: () => void;
  onControlsOpen: () => void;
  onRandomizerOpen: () => void;
  onRuleConfigOpen: () => void;
  onSeedDesignerOpen: () => void;
  onSnapshotsOpen: () => void;
  onVisualCustomizationOpen: () => void;
};

export function HomeScreenSections({
  onBrushDesignerOpen,
  onControlsOpen,
  onRandomizerOpen,
  onRuleConfigOpen,
  onSeedDesignerOpen,
  onSnapshotsOpen,
  onVisualCustomizationOpen,
}: HomeScreenSectionsProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const matchingPreset = MOORE8_RULE_PRESETS.find((preset) => matchesRule(rule, preset));
  const ruleName = matchingPreset?.name ?? rule.name;
  const neighborhood = getRuleNeighborhood(ruleNeighborhood);
  const ruleSummary = formatRuleNotation(rule, {
    maxNeighborCount: neighborhood.maxNeighborCount,
    neighborhoodLabel: neighborhood.notationLabel,
  });

  return (
    <>
        <SimulationSection />

        <RandomizerSection onRandomizerOpen={onRandomizerOpen} />

        {displayMode === 'planet' ? <PlanetSection /> : <GridSection />}

        <RuleSection
          onRuleConfigOpen={onRuleConfigOpen}
          ruleName={ruleName}
          ruleSummary={ruleSummary}
        />

        <SeedSection
          onSeedDesignerOpen={onSeedDesignerOpen}
        />

        <VisualSection
          onVisualCustomizationOpen={onVisualCustomizationOpen}
        />

        {displayMode === 'flat' && <LineagesSection />}

        {displayMode === 'flat' && (
          <DrawSection
            onBrushDesignerOpen={onBrushDesignerOpen}
          />
        )}

        <SnapshotsSection onSnapshotsOpen={onSnapshotsOpen} />

        <SettingsSection
          onControlsOpen={onControlsOpen}
        />
    </>
  );
}
