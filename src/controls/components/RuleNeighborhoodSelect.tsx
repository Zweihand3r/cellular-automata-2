import {
  RULE_NEIGHBORHOODS,
  type RuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../state/useInstrumentStore';

export function RuleNeighborhoodSelect() {
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const setRuleNeighborhood = useInstrumentStore((state) => state.setRuleNeighborhood);

  return (
    <label className="rule-neighborhood-row">
      <span>Neighborhood</span>
      <select
        className="visual-select rule-neighborhood-select"
        value={ruleNeighborhood}
        onChange={(event) =>
          setRuleNeighborhood(event.currentTarget.value as RuleNeighborhoodId)
        }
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
