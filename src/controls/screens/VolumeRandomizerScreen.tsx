import type {
  ControlSectionId,
} from '../../state/useUiStore';
import { RandomizerScreenScaffold } from '../components/domain/randomizer/RandomizerScreenScaffold';
import {
  VolumeRandomizerActionBar,
} from '../volume/VolumeRandomizerActionBar';
import {
  VolumeRandomizerRuleSection,
} from './volumeRandomizer/VolumeRandomizerRuleSection';
import {
  VolumeRandomizerSeedSection,
} from './volumeRandomizer/VolumeRandomizerSeedSection';
import {
  VolumeRandomizerVisualSection,
} from './volumeRandomizer/VolumeRandomizerVisualSection';

const volumeRandomizerSectionIds: ControlSectionId[] = [
  'volume-randomizer-rule',
  'volume-randomizer-seed',
  'volume-randomizer-visual',
];

export function VolumeRandomizerScreen({
  onBack,
}: {
  onBack: () => void;
}) {
  return (
    <RandomizerScreenScaffold
      actionBar={<VolumeRandomizerActionBar />}
      onBack={onBack}
      sectionIds={volumeRandomizerSectionIds}
    >
      <VolumeRandomizerRuleSection />
      <VolumeRandomizerSeedSection />
      <VolumeRandomizerVisualSection />
    </RandomizerScreenScaffold>
  );
}
