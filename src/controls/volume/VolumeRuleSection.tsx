import { Settings2 } from 'lucide-react';
import { getVolumeNeighborhood } from '../../constants/volumeDefaults';
import { formatRuleNotation } from '../../simulation/rules/ruleNotation';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Button } from '../components/ui/Button';
import { VolumeRuleCountControls } from './VolumeRuleCountControls';
import { VolumeRuleNeighborhoodSelect } from './VolumeRuleNeighborhoodSelect';
import { VolumeRulePresetSelect } from './VolumeRulePresetSelect';
import { VolumeRuleRandomizerControls } from './VolumeRuleRandomizerControls';
import { VolumeRuleStateCountControl } from './VolumeRuleStateCountControl';

export function VolumeRuleSection({
  onRuleConfigOpen,
}: {
  onRuleConfigOpen: () => void;
}) {
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const stateCount = useVolumeInstrumentStore((state) => state.stateCount);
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
  const neighborhood = getVolumeNeighborhood(neighborhoodId);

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
        detail={formatRuleNotation(
          { birth, stateCount, survival },
          {
            maxNeighborCount: neighborhood.maxNeighborCount,
            neighborhoodLabel: neighborhood.notationLabel,
          },
        )}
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
      <VolumeRuleStateCountControl />
    </CollapsibleSection>
  );
}
