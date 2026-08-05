import { ControlLockLabel } from '../randomizer/ControlLockLabel';
import { Select } from '../../ui/Select';
import { RULE_NEIGHBORHOOD_OPTIONS } from './ruleControlOptions';
import { useRuleNeighborhoodControl } from './useRuleNeighborhoodControl';
import './RuleNeighborhoodSelect.css';

export function RuleNeighborhoodSelect() {
  const {
    enableNeighborhoodSelect,
    isPinnedByInstrumentArchetype,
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
          disabled={isPinnedByInstrumentArchetype}
          options={RULE_NEIGHBORHOOD_OPTIONS}
          onChange={selectNeighborhood}
        />
      </div>
      {isPinnedByInstrumentArchetype ? (
        <div className="rule-neighborhood-hint-row">
          <span className="rule-neighborhood-pin-hint">
            Pinned by instrument archetype
            <button
              type="button"
              className="rule-neighborhood-pin-action"
              onClick={enableNeighborhoodSelect}
            >
              Enable
            </button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
