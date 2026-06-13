import {
  neighborCounts,
  type NeighborCount,
} from '../../simulation/rules/lifeLikeRule';
import { useInstrumentStore } from '../../state/useInstrumentStore';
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
  activeCounts: NeighborCount[];
  onToggleCount: (count: NeighborCount) => void;
};

function RuleCountRow({ label, activeCounts, onToggleCount }: RuleCountRowProps) {
  return (
    <div className="rule-count-row">
      <span>{label}</span>
      <div className="rule-count-grid">
        {neighborCounts.map((count) => {
          const isActive = activeCounts.includes(count);

          return (
            <button
              key={count}
              type="button"
              className={`count-toggle ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onToggleCount(count)}
            >
              {count}
            </button>
          );
        })}
      </div>
    </div>
  );
}
