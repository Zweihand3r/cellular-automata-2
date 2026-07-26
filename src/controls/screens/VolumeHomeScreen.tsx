import type { ReactNode, RefCallback, UIEventHandler } from 'react';
import type { ControlSectionId } from '../../state/useUiStore';
import { CollapseSectionsButton } from '../components/CollapseSectionsButton';
import { PanelScreen, PanelScreenContent } from '../components/PanelScreen';
import { PanelScreenHeader } from '../components/PanelScreenHeader';
import { SettingsSection } from '../sections/SettingsSection';
import { VolumePrototypeSection } from '../volume/VolumePrototypeSection';
import './VolumeHomeScreen.css';

const volumeHomeSectionIds: ControlSectionId[] = [
  'volume',
  'settings',
];

type VolumeHomeScreenProps = {
  scrollbar: ReactNode;
  scrollRef: RefCallback<HTMLDivElement>;
  onContentScroll: UIEventHandler<HTMLDivElement>;
  onControlsOpen: () => void;
};

export function VolumeHomeScreen({
  scrollbar,
  scrollRef,
  onContentScroll,
  onControlsOpen,
}: VolumeHomeScreenProps) {
  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton sectionIds={volumeHomeSectionIds} />
        )}
        subtitle="Isolated skeleton"
        title="3D Controls"
      />

      <PanelScreenContent
        className="volume-home-panel-content"
        ref={scrollRef}
        onScroll={onContentScroll}
      >
        <VolumePrototypeSection />
        <SettingsSection onControlsOpen={onControlsOpen} />
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
