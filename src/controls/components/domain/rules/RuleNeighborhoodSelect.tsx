import { ControlLockLabel } from '../randomizer/ControlLockLabel';
import { Select } from '../../ui/select/Select';
import { useRuleNeighborhoodControl } from './useRuleNeighborhoodControl';
import './RuleNeighborhoodSelect.css';

export function RuleNeighborhoodSelect() {
  const {
    neighborhoodOptions,
    ruleNeighborhood,
    ruleNeighborhoodLabel,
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
          options={neighborhoodOptions}
          triggerLabel={ruleNeighborhoodLabel}
          onChange={selectNeighborhood}
        />
      </div>
    </div>
  );
}
