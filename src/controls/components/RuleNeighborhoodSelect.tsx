import {
  RULE_NEIGHBORHOODS,
  type RuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { resetRuleArchetypeToAny } from '../../state/useRandomizerStore';
import { LockToggle } from './LockToggle';

export function RuleNeighborhoodSelect() {
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const setRuleNeighborhood = useInstrumentStore((state) => state.setRuleNeighborhood);

  return (
    <label className="rule-neighborhood-row">
      <span className="visual-lock-label">
        <span>Neighborhood</span>
        <LockToggle target="ruleNeighborhood" />
      </span>
      <select
        className="visual-select rule-neighborhood-select"
        value={ruleNeighborhood}
        onChange={(event) => {
          const nextRuleNeighborhood = event.currentTarget.value as RuleNeighborhoodId;

          setRuleNeighborhood(nextRuleNeighborhood);

          if (nextRuleNeighborhood !== ruleNeighborhood) {
            resetRuleArchetypeToAny();
          }
        }}
      >
        {RULE_NEIGHBORHOODS.map((neighborhood) => (
          <option key={neighborhood.id} value={neighborhood.id}>
            {neighborhood.label}
          </option>
        ))}
      </select>
    </label>
  );
}
