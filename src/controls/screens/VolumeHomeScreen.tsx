import { SettingsSection } from '../sections/SettingsSection';
import { VolumeGridSection } from '../volume/VolumeGridSection';
import { VolumeLineageSection } from '../volume/VolumeLineageSection';
import { VolumeRuleSection } from '../volume/VolumeRuleSection';
import { VolumeRandomizerSection } from '../volume/VolumeRandomizerSection';
import { VolumeSeedSection } from '../volume/VolumeSeedSection';
import '../volume/VolumeSections.css';
import { VolumeSimulationSection } from '../volume/VolumeSimulationSection';
import { VolumeVisualSection } from '../volume/VolumeVisualSection';
export type VolumeHomeScreenSectionsProps = {
  onControlsOpen: () => void;
  onRandomizerOpen: () => void;
};

export function VolumeHomeScreenSections({
  onControlsOpen,
  onRandomizerOpen,
}: VolumeHomeScreenSectionsProps) {
  return (
    <>
        <VolumeSimulationSection />
        <VolumeRandomizerSection
          onRandomizerOpen={onRandomizerOpen}
        />
        <VolumeGridSection />
        <VolumeRuleSection />
        <VolumeSeedSection />
        <VolumeLineageSection />
        <VolumeVisualSection />
        <SettingsSection onControlsOpen={onControlsOpen} />
    </>
  );
}
