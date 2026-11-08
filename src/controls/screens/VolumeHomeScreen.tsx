import { SettingsSection } from '../sections/SettingsSection';
import { ExportSection } from '../sections/ExportSection';
import { VolumeGridSection } from '../volume/VolumeGridSection';
import { VolumeCameraSection } from '../volume/VolumeCameraSection';
import { VolumeLineageSection } from '../volume/VolumeLineageSection';
import { VolumeRuleSection } from '../volume/VolumeRuleSection';
import { VolumeRandomizerSection } from '../volume/VolumeRandomizerSection';
import { VolumeSceneSection } from '../volume/VolumeSceneSection';
import { VolumeSeedSection } from '../volume/VolumeSeedSection';
import '../volume/VolumeSections.css';
import { VolumeSimulationSection } from '../volume/VolumeSimulationSection';
import { VolumeVisualSection } from '../volume/VolumeVisualSection';
import { SnapshotsSection } from '../sections/SnapshotsSection';
export type VolumeHomeScreenSectionsProps = {
  onControlsOpen: () => void;
  onRandomizerOpen: () => void;
  onRuleConfigOpen: () => void;
  onSeedDesignerOpen: () => void;
  onSnapshotsOpen: () => void;
  onVisualCustomizationOpen: () => void;
};

export function VolumeHomeScreenSections({
  onControlsOpen,
  onRandomizerOpen,
  onRuleConfigOpen,
  onSeedDesignerOpen,
  onSnapshotsOpen,
  onVisualCustomizationOpen,
}: VolumeHomeScreenSectionsProps) {
  return (
    <>
        <VolumeSimulationSection />
        <VolumeRandomizerSection
          onRandomizerOpen={onRandomizerOpen}
        />
        <VolumeGridSection />
        <VolumeSceneSection />
        <VolumeCameraSection />
        <VolumeRuleSection onRuleConfigOpen={onRuleConfigOpen} />
        <VolumeSeedSection
          onSeedDesignerOpen={onSeedDesignerOpen}
        />
        <VolumeVisualSection
          onVisualCustomizationOpen={onVisualCustomizationOpen}
        />
        <VolumeLineageSection />
        <SnapshotsSection onSnapshotsOpen={onSnapshotsOpen} />
        <ExportSection />
        <SettingsSection onControlsOpen={onControlsOpen} />
    </>
  );
}
