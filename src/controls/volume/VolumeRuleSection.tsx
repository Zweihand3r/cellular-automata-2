import { Settings2 } from 'lucide-react';
import { formatVolumeRule } from '../../simulation/volume/rules/volumeRule';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Button } from '../components/ui/Button';
import { VolumeRuleCountControls } from './VolumeRuleCountControls';
import { VolumeRuleNeighborhoodSelect } from './VolumeRuleNeighborhoodSelect';
import { VolumeRulePresetSelect } from './VolumeRulePresetSelect';
import { VolumeRuleRandomizerControls } from './VolumeRuleRandomizerControls';

export function VolumeRuleSection({
  onRuleConfigOpen,
}: {
  onRuleConfigOpen: () => void;
}) {
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const survival = useVolumeInstrumentStore((state) => state.survival);
  const isRandomizerLocked = useVolumeRandomizerStore(
    (state) => state.locks.rule,
  );
  const randomizeRuleSection = useVolumeRandomizerStore(
    (state) => state.randomizeRuleSection,
  );
  const toggleRandomizerLock = useVolumeRandomizerStore(
    (state) => state.toggleRandomizerLock,
  );

  return (
    <CollapsibleSection
      lock={{
        isLocked: isRandomizerLocked,
        label: 'Rule randomizer',
        onToggle: () => toggleRandomizerLock('rule'),
      }}
      randomize={{
        label: 'Randomize rule',
        onClick: randomizeRuleSection,
      }}
      sectionId="volume-rule"
      titleContextAction={{
        label: 'Open volume rule configuration',
        onClick: onRuleConfigOpen,
      }}
      title="Rule"
    >
      <VolumeRuleNeighborhoodSelect />

      <ControlSummary
        detail={`${formatVolumeRule(birth, survival)} · ${
          neighborhoodId === 'moore-26'
            ? '26 surrounding voxels'
            : '6 face-sharing voxels'
        }`}
        title={<VolumeRulePresetSelect />}
      >
        <Button
          icon={<Settings2 size={16} strokeWidth={2.25} />}
          onClick={onRuleConfigOpen}
        >
          Configure
        </Button>
      </ControlSummary>

      <VolumeRuleRandomizerControls />
      <VolumeRuleCountControls />
    </CollapsibleSection>
  );
}
