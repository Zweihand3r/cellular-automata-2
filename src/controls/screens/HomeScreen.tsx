import {
  getActiveRuleNeighborCount,
  getRuleNeighborhood,
  getRuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import { formatRuleNotation } from '../../simulation/rules/ruleNotation';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { BrushSection } from '../sections/BrushSection';
import { SelectionSection } from '../sections/SelectionSection';
import { ExportSection } from '../sections/ExportSection';
import { GridSection } from '../sections/GridSection';
import { LineagesSection } from '../sections/LineagesSection';
import { PlanetSection } from '../sections/PlanetSection';
import { PatternsSection } from '../sections/PatternsSection';
import { RandomizerSection } from '../sections/RandomizerSection';
import { RuleSection } from '../sections/RuleSection';
import { RegionsSection } from '../sections/RegionsSection';
import { SeedSection } from '../sections/SeedSection';
import { SettingsSection } from '../sections/SettingsSection';
import { SimulationSection } from '../sections/SimulationSection';
import { SnapshotsSection } from '../sections/SnapshotsSection';
import { VisualSection } from '../sections/VisualSection';
import { SceneSection } from '../sections/SceneSection';
import { CameraSection } from '../sections/CameraSection';
export type HomeScreenSectionsProps = {
  onBrushDesignerOpen: () => void;
  onBrushPatternCatalogueOpen: () => void;
  onControlsOpen: () => void;
  onRandomizerOpen: () => void;
  onPatternCatalogueOpen: () => void;
  onSeedPatternCatalogueOpen: () => void;
  onRuleConfigOpen: () => void;
  onSeedDesignerOpen: () => void;
  onSnapshotsOpen: () => void;
  onVisualCustomizationOpen: () => void;
};

export function HomeScreenSections({
  onBrushDesignerOpen,
  onBrushPatternCatalogueOpen,
  onControlsOpen,
  onRandomizerOpen,
  onPatternCatalogueOpen,
  onSeedPatternCatalogueOpen,
  onRuleConfigOpen,
  onSeedDesignerOpen,
  onSnapshotsOpen,
  onVisualCustomizationOpen,
}: HomeScreenSectionsProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const displayMode = useInstrumentStore((state) => state.displayMode);
  const ruleNeighborhood = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const neighborhood = getRuleNeighborhood(ruleNeighborhood);
  const notationMaxNeighborCount = Math.max(
    getActiveRuleNeighborCount(ruleNeighborhoodMask),
    ...rule.birth,
    ...rule.survival,
  );
  const ruleSummary = formatRuleNotation(rule, {
    maxNeighborCount: notationMaxNeighborCount,
    neighborhoodLabel: neighborhood.notationLabel,
  });

  return (
    <>
        <SimulationSection />

        <RandomizerSection onRandomizerOpen={onRandomizerOpen} />

        {displayMode === 'planet' ? <PlanetSection /> : <GridSection />}

        {displayMode === 'landscape' && (
          <>
            <SceneSection />
            <CameraSection />
          </>
        )}

        <RuleSection
          onRuleConfigOpen={onRuleConfigOpen}
          ruleSummary={ruleSummary}
        />

        <SeedSection
          onPatternCatalogueOpen={onSeedPatternCatalogueOpen}
          onSeedDesignerOpen={onSeedDesignerOpen}
        />

        <VisualSection
          onVisualCustomizationOpen={onVisualCustomizationOpen}
        />

        <RegionsSection onRuleConfigOpen={onRuleConfigOpen} />

        <LineagesSection />

        {displayMode === 'flat' && (
          <>
            <BrushSection
              onBrushDesignerOpen={onBrushDesignerOpen}
              onPatternCatalogueOpen={onBrushPatternCatalogueOpen}
            />
            <SelectionSection />
          </>
        )}

        <PatternsSection onPatternCatalogueOpen={onPatternCatalogueOpen} />

        <SnapshotsSection onSnapshotsOpen={onSnapshotsOpen} />

        <ExportSection />

        <SettingsSection
          onControlsOpen={onControlsOpen}
        />
    </>
  );
}
