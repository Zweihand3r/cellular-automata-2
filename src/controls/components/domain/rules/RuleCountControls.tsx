import {
  getNeighborCounts,
  type RuleNeighborCount,
} from '../../../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { Toggle } from '../../ui/Toggle';
import './RuleCountControls.css';

export function RuleCountControls() {
  const rule = useInstrumentStore((state) => state.rule);
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const toggleBirthCount = useInstrumentStore((state) => state.toggleBirthCount);
  const toggleSurvivalCount = useInstrumentStore((state) => state.toggleSurvivalCount);
  const neighborCounts = getNeighborCounts(ruleNeighborhood);

  return (
    <>
      <RuleCountRow
        activeCounts={rule.birth}
        label="Birth"
        neighborCounts={neighborCounts}
        onToggleCount={toggleBirthCount}
      />
      <RuleCountRow
        activeCounts={rule.survival}
        label="Survival"
        neighborCounts={neighborCounts}
        onToggleCount={toggleSurvivalCount}
      />
    </>
  );
}

type RuleCountRowProps = {
  label: string;
  activeCounts: RuleNeighborCount[];
  neighborCounts: RuleNeighborCount[];
  onToggleCount: (count: RuleNeighborCount) => void;
};

function RuleCountRow({
  label,
  activeCounts,
  neighborCounts,
  onToggleCount,
}: RuleCountRowProps) {
  return (
    <div className="rule-count-row">
      <span>{label}</span>
      <div
        className="rule-count-grid"
        style={{
          gridTemplateColumns:
            `repeat(${Math.min(neighborCounts.length, 9)}, minmax(0, 1fr))`,
        }}
      >
        {neighborCounts.map((count) => {
          const isActive = activeCounts.includes(count);

          return (
            <Toggle
              key={count}
              className="count-toggle"
              pressed={isActive}
              onToggle={() => onToggleCount(count)}
            >
              {count}
            </Toggle>
          );
        })}
      </div>
    </div>
  );
}
