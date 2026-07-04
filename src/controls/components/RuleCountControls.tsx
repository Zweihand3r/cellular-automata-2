import {
  neighborCounts,
  type Moore8NeighborCount,
} from '../../simulation/rules/moore8Rule';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { Toggle } from './Toggle';
import './RuleCountControls.css';

export function RuleCountControls() {
  const rule = useInstrumentStore((state) => state.rule);
  const toggleBirthCount = useInstrumentStore((state) => state.toggleBirthCount);
  const toggleSurvivalCount = useInstrumentStore((state) => state.toggleSurvivalCount);

  return (
    <>
      <RuleCountRow
        activeCounts={rule.birth}
        label="Birth"
        onToggleCount={toggleBirthCount}
      />
      <RuleCountRow
        activeCounts={rule.survival}
        label="Survival"
        onToggleCount={toggleSurvivalCount}
      />
    </>
  );
}

type RuleCountRowProps = {
  label: string;
  activeCounts: Moore8NeighborCount[];
  onToggleCount: (count: Moore8NeighborCount) => void;
};

function RuleCountRow({ label, activeCounts, onToggleCount }: RuleCountRowProps) {
  return (
    <div className="rule-count-row">
      <span>{label}</span>
      <div className="rule-count-grid">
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
