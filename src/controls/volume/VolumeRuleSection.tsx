import { Settings2 } from 'lucide-react';
import {
  getVolumeNeighborhood,
  VOLUME_NEIGHBORHOOD_OPTIONS,
} from '../../constants/volumeDefaults';
import {
  findMatchingVolumeRulePreset,
  getVolumeRulePresets,
} from '../../constants/volumeRulePresets';
import { formatRuleNotation } from '../../simulation/rules/ruleNotation';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlSummary } from '../components/layout/ControlSummary';
import { NavigationButton } from '../components/ui/NavigationButton';
import { ToolbarSelect } from '../components/ui/select/ToolbarSelect';
import { VolumeRuleCountControls } from './VolumeRuleCountControls';
import { VolumeRuleNeighborhoodSelect } from './VolumeRuleNeighborhoodSelect';
import { VolumeRulePresetSelect } from './VolumeRulePresetSelect';
import { VolumeRuleRandomizerControls } from './VolumeRuleRandomizerControls';
import { VolumeRuleStateCountControl } from './VolumeRuleStateCountControl';
import {
  CUSTOM_VOLUME_RULE_PRESET_VALUE,
  getVolumeRulePresetOptions,
  VOLUME_NEIGHBORHOOD_SHORT_LABELS,
} from './volumeRuleControlOptions';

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
  const selectRulePreset = useVolumeInstrumentStore(
    (state) => state.selectRulePreset,
  );
  const setNeighborhoodId = useVolumeInstrumentStore(
    (state) => state.setNeighborhoodId,
  );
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
  const presets = getVolumeRulePresets(neighborhoodId);
  const matchingPreset = findMatchingVolumeRulePreset(
    neighborhoodId,
    birth,
    stateCount,
    survival,
  );

  return (
    <CollapsibleSection
      controls={[
        {
          id: 'volume-rule-preset',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Volume rule preset"
              searchLabel="Search rule presets"
              searchPlaceholder="Name or B/S/C"
              maxWidth={62}
              options={getVolumeRulePresetOptions(neighborhoodId)}
              triggerLabel={matchingPreset?.name ?? 'Custom'}
              value={matchingPreset?.id ?? CUSTOM_VOLUME_RULE_PRESET_VALUE}
              onChange={(presetId) => {
                const preset = presets.find(
                  (candidate) => candidate.id === presetId,
                );

                if (preset) {
                  selectRulePreset(preset);
                }
              }}
            />
          ),
        },
        {
          id: 'volume-rule-neighborhood',
          visibility: 'collapsed',
          content: (
            <ToolbarSelect
              ariaLabel="Volume rule neighborhood"
              maxWidth="none"
              options={VOLUME_NEIGHBORHOOD_OPTIONS}
              triggerLabel={VOLUME_NEIGHBORHOOD_SHORT_LABELS[neighborhoodId]}
              value={neighborhoodId}
              onChange={setNeighborhoodId}
            />
          ),
        },
      ]}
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
        <NavigationButton
          icon={<Settings2 size={16} strokeWidth={2.25} />}
          onClick={onRuleConfigOpen}
        >
          Configure
        </NavigationButton>
      </ControlSummary>

      <VolumeRuleRandomizerControls />
      <VolumeRuleCountControls />
      <VolumeRuleStateCountControl />
    </CollapsibleSection>
  );
}
