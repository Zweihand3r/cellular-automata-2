import { getVolumeMaxNeighborCount } from '../../constants/volumeDefaults';
import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { Toggle } from '../components/ui/Toggle';

export function VolumeRuleCountControls() {
  const birth = useVolumeInstrumentStore((state) => state.birth);
  const neighborhoodId = useVolumeInstrumentStore(
    (state) => state.neighborhoodId,
  );
  const survival = useVolumeInstrumentStore((state) => state.survival);
  const toggleBirthCount = useVolumeInstrumentStore(
    (state) => state.toggleBirthCount,
  );
  const toggleSurvivalCount = useVolumeInstrumentStore(
    (state) => state.toggleSurvivalCount,
  );
  const maxNeighborCount = getVolumeMaxNeighborCount(neighborhoodId);
  const neighborCounts = Array.from(
    { length: maxNeighborCount + 1 },
    (_, count) => count,
  );

  return (
    <>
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
    </>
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
