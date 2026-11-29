import { useInstrumentStore } from '../../state/useInstrumentStore';
import { BrushSection } from '../sections/BrushSection';
import { SelectionSection } from '../sections/SelectionSection';
import { ExportSection } from '../sections/ExportSection';
import { GridSection } from '../sections/GridSection';
import { LineagesSection } from '../sections/LineagesSection';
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
  onSceneEditorOpen: () => void;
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
  onSceneEditorOpen,
  onSeedDesignerOpen,
  onSnapshotsOpen,
  onVisualCustomizationOpen,
}: HomeScreenSectionsProps) {
  // Sections subscribe to their own state; anything more here re-renders every
  // section (they are not memoized) whenever it changes.
  const displayMode = useInstrumentStore((state) => state.displayMode);

  return (
    <>
        <SimulationSection />

        <RandomizerSection onRandomizerOpen={onRandomizerOpen} />

        <GridSection />

        {displayMode === 'spatial' && (
          <>
            <SceneSection onSceneEditorOpen={onSceneEditorOpen} />
            <CameraSection />
          </>
        )}

        <RuleSection onRuleConfigOpen={onRuleConfigOpen} />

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
