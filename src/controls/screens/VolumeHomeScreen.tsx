import type { ReactNode, RefCallback, UIEventHandler } from 'react';
import type { ControlSectionId } from '../../state/useUiStore';
import { CollapseSectionsButton } from '../components/layout/CollapseSectionsButton';
import { PanelScreen, PanelScreenContent } from '../components/layout/PanelScreen';
import { PanelScreenHeader } from '../components/layout/PanelScreenHeader';
import { SettingsSection } from '../sections/SettingsSection';
import { VolumeGridSection } from '../volume/VolumeGridSection';
import { VolumeLineageSection } from '../volume/VolumeLineageSection';
import { VolumeRuleSection } from '../volume/VolumeRuleSection';
import { VolumeRandomizerSection } from '../volume/VolumeRandomizerSection';
import { VolumeSeedSection } from '../volume/VolumeSeedSection';
import '../volume/VolumeSections.css';
import { VolumeSimulationSection } from '../volume/VolumeSimulationSection';
import { VolumeVisualSection } from '../volume/VolumeVisualSection';
import './VolumeHomeScreen.css';

const volumeHomeSectionIds: ControlSectionId[] = [
  'volume-simulation',
  'volume-randomizer',
  'volume-grid',
  'volume-rule',
  'volume-seed',
  'volume-lineages',
  'volume-visual',
  'settings',
];

type VolumeHomeScreenProps = {
  scrollbar: ReactNode;
  scrollRef: RefCallback<HTMLDivElement>;
  onContentScroll: UIEventHandler<HTMLDivElement>;
  onControlsOpen: () => void;
  onRandomizerOpen: () => void;
};

export function VolumeHomeScreen({
  scrollbar,
  scrollRef,
  onContentScroll,
  onControlsOpen,
  onRandomizerOpen,
}: VolumeHomeScreenProps) {
  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton sectionIds={volumeHomeSectionIds} />
        )}
        subtitle="GPU volume instrument"
        title="3D Controls"
      />

      <PanelScreenContent
        className="volume-home-panel-content"
        ref={scrollRef}
        onScroll={onContentScroll}
      >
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
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
