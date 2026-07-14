import {
  RULE_NEIGHBORHOODS,
  type RuleNeighborhoodId,
} from '../../simulation/rules/ruleNeighborhood';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import {
  resetRuleArchetypeToAny,
  useRandomizerStore,
} from '../../state/useRandomizerStore';
import { LockToggle } from './LockToggle';
import { Select } from './Select';
import './RuleNeighborhoodSelect.css';

export function RuleNeighborhoodSelect() {
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const setRuleNeighborhood = useInstrumentStore((state) => state.setRuleNeighborhood);
  const selectedInstrumentArchetype = useRandomizerStore(
    (state) => state.archetypes.instrument,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const isPinnedByInstrumentArchetype = selectedInstrumentArchetype !== 'any';
  const enableNeighborhoodSelect = () => {
    setRandomizerArchetype('instrument', 'any');
  };

  return (
    <div className="rule-neighborhood-field">
      <div className="rule-neighborhood-control-row">
        <span className="visual-lock-label">
          <span>Neighborhood</span>
          <LockToggle target="ruleNeighborhood" />
        </span>
        <Select
          ariaLabel="Rule neighborhood"
          className="rule-neighborhood-select"
          value={ruleNeighborhood}
          disabled={isPinnedByInstrumentArchetype}
          options={RULE_NEIGHBORHOODS.map((neighborhood) => ({
            value: neighborhood.id,
            label: neighborhood.label,
          }))}
          onChange={(nextNeighborhood) => {
            const nextRuleNeighborhood = nextNeighborhood as RuleNeighborhoodId;

            setRuleNeighborhood(nextRuleNeighborhood);

            if (nextRuleNeighborhood !== ruleNeighborhood) {
              resetRuleArchetypeToAny();
            }
          }}
        />
      </div>
      {isPinnedByInstrumentArchetype ? (
        <div className="rule-neighborhood-hint-row">
          <span className="rule-neighborhood-pin-hint">
            Pinned by instrument archetype
            <span
              role="button"
              tabIndex={0}
              className="rule-neighborhood-pin-action"
              onClick={enableNeighborhoodSelect}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  enableNeighborhoodSelect();
                }
              }}
            >
              Enable
            </span>
          </span>
        </div>
      ) : null}
    </div>
  );
}
