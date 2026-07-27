import {
  getVolumeMaxNeighborCount,
  VOLUME_NEIGHBORHOOD_OPTIONS,
} from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import { CollapsibleSection } from '../components/layout/CollapsibleSection';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { ControlSummary } from '../components/layout/ControlSummary';
import { Select } from '../components/ui/Select';
import { Toggle } from '../components/ui/Toggle';
import { VolumeRulePresetSelect } from './VolumeRulePresetSelect';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';
import { VolumeRuleRandomizerControls } from './VolumeRuleRandomizerControls';

export function VolumeRuleSection() {
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const survival = useVolumeInstrumentStore((state) => state.survival);
  const setNeighborhoodId = useVolumeInstrumentStore(
    (state) => state.setNeighborhoodId,
  );
  const toggleBirthCount = useVolumeInstrumentStore(
    (state) => state.toggleBirthCount,
  );
  const toggleSurvivalCount = useVolumeInstrumentStore(
    (state) => state.toggleSurvivalCount,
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
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);
  const neighborCounts = Array.from(
    { length: maxNeighborCount + 1 },
    (_, count) => count,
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
      title="Rule"
    >
      <ControlFieldRow
        label={(
          <VolumeControlLockLabel
            label="Neighborhood"
            target="ruleNeighborhood"
          />
        )}
      >
        <Select
          ariaLabel="Volume rule neighborhood"
          options={VOLUME_NEIGHBORHOOD_OPTIONS}
          value={neighborhoodId}
          onChange={setNeighborhoodId}
        />
      </ControlFieldRow>

      <ControlSummary
        detail={`${formatRule(birth, survival)} · ${
          neighborhoodId === 'moore-26'
            ? '26 surrounding voxels'
            : '6 face-sharing voxels'
        }`}
        title={<VolumeRulePresetSelect />}
      />

      <VolumeRuleRandomizerControls />

      <VolumeRuleCountRow
        activeCounts={birth}
        label="Birth"
        neighborCounts={neighborCounts}
        onToggleCount={toggleBirthCount}
      />
      <VolumeRuleCountRow
        activeCounts={survival}
        label="Survival"
        neighborCounts={neighborCounts}
        onToggleCount={toggleSurvivalCount}
      />
    </CollapsibleSection>
  );
}

function VolumeRuleCountRow({
  activeCounts,
  label,
  neighborCounts,
  onToggleCount,
}: {
  activeCounts: number[];
  label: string;
  neighborCounts: number[];
  onToggleCount: (count: number) => void;
}) {
  return (
    <div className="volume-rule-count-row">
      <span>{label}</span>
      <div
        aria-label={`${label} neighbor counts`}
        className="volume-rule-count-grid"
        role="group"
        style={{
          gridTemplateColumns:
            `repeat(${Math.min(neighborCounts.length, 9)}, minmax(0, 1fr))`,
        }}
      >
        {neighborCounts.map((count) => (
          <Toggle
            key={count}
            className="volume-count-toggle"
            pressed={activeCounts.includes(count)}
            onToggle={() => onToggleCount(count)}
          >
            {count}
          </Toggle>
        ))}
      </div>
    </div>
  );
}

function formatRule(birth: number[], survival: number[]) {
  return `B${birth.join(',')}/S${survival.join(',')}`;
}
