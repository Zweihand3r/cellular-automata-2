import { Binary } from 'lucide-react';
import {
  neighborCounts,
  type NeighborCount,
} from '../../simulation/rules/lifeLikeRule';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { SectionHeading } from '../components/SectionHeading';

export type RuleSectionProps = {
  ruleLabel: string;
  onRulePresetsOpen: () => void;
};

export function RuleSection({
  ruleLabel,
  onRulePresetsOpen,
}: RuleSectionProps) {
  const rule = useInstrumentStore((state) => state.rule);
  const toggleBirthCount = useInstrumentStore((state) => state.toggleBirthCount);
  const toggleSurvivalCount = useInstrumentStore((state) => state.toggleSurvivalCount);

  return (
    <div className="control-group">
      <SectionHeading icon={Binary}>Rule</SectionHeading>
      <div className="rule-summary">
        <span>{ruleLabel}</span>
        <button type="button" className="secondary-action" onClick={onRulePresetsOpen}>
          Presets
        </button>
      </div>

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
    </div>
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
