import { ControlLockLabel } from '../randomizer/ControlLockLabel';
import { Select } from '../../ui/Select';
import { RULE_NEIGHBORHOOD_OPTIONS } from './ruleControlOptions';
import { useRuleNeighborhoodControl } from './useRuleNeighborhoodControl';
import './RuleNeighborhoodSelect.css';

export function RuleNeighborhoodSelect() {
  const {
    ruleNeighborhood,
    selectNeighborhood,
  } = useRuleNeighborhoodControl();

  return (
    <div className="rule-neighborhood-field">
      <div className="rule-neighborhood-control-row">
        <ControlLockLabel
          label="Neighborhood"
          target="ruleNeighborhood"
        />
        <Select
          ariaLabel="Rule neighborhood"
          className="rule-neighborhood-select"
          value={ruleNeighborhood}
          options={RULE_NEIGHBORHOOD_OPTIONS}
          onChange={selectNeighborhood}
        />
      </div>
    </div>
  );
}
