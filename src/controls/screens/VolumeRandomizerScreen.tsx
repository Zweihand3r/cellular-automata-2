import type {
  ControlSectionId,
} from '../../state/useUiStore';
import {
  CollapseSectionsButton,
} from '../components/layout/CollapseSectionsButton';
import {
  CollapsibleSection,
} from '../components/layout/CollapsibleSection';
import {
  PanelScreen,
  PanelScreenContent,
} from '../components/layout/PanelScreen';
import {
  PanelScreenHeader,
} from '../components/layout/PanelScreenHeader';
import {
  VolumeInstrumentPresetList,
} from '../volume/VolumeInstrumentPresetList';
import {
  VolumeRandomizerActionBar,
} from '../volume/VolumeRandomizerActionBar';
import {
  usePanelScreenScroll,
} from '../hooks/usePanelScreenScroll';
import {
  VolumeRandomizerLineagesSection,
} from './volumeRandomizer/VolumeRandomizerLineagesSection';
import {
  VolumeRandomizerRuleSection,
} from './volumeRandomizer/VolumeRandomizerRuleSection';
import {
  VolumeRandomizerSeedSection,
} from './volumeRandomizer/VolumeRandomizerSeedSection';
import {
  VolumeRandomizerVisualSection,
} from './volumeRandomizer/VolumeRandomizerVisualSection';
import {
  VolumeRandomizerVolumeSection,
} from './volumeRandomizer/VolumeRandomizerVolumeSection';
import './VolumeRandomizerScreen.css';

const volumeRandomizerSectionIds: ControlSectionId[] = [
  'volume-randomizer-presets',
  'volume-randomizer-volume',
  'volume-randomizer-rule',
  'volume-randomizer-seed',
  'volume-randomizer-lineages',
  'volume-randomizer-visual',
];

export function VolumeRandomizerScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  const { contentRef, scrollbar } = usePanelScreenScroll({
    screen: 'randomizer',
  });

  return (
    <PanelScreen>
      <PanelScreenHeader
        actions={(
          <CollapseSectionsButton
            sectionIds={volumeRandomizerSectionIds}
          />
        )}
        title="3D Randomizer"
        onBack={onBack}
      />

      <PanelScreenContent
        className="volume-randomizer-screen-content"
        ref={contentRef}
      >
        <VolumeRandomizerActionBar />
        <CollapsibleSection
          sectionId="volume-randomizer-presets"
          title="Instrument Presets"
        >
          <VolumeInstrumentPresetList />
        </CollapsibleSection>
        <VolumeRandomizerVolumeSection />
        <VolumeRandomizerRuleSection />
        <VolumeRandomizerSeedSection />
        <VolumeRandomizerLineagesSection />
        <VolumeRandomizerVisualSection />
      </PanelScreenContent>
      {scrollbar}
    </PanelScreen>
  );
}
