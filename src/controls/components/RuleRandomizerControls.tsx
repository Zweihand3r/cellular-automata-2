import { Shuffle } from 'lucide-react';
import { MOORE8_RULE_ARCHETYPES } from '../../constants/rulePresets';
import {
  useRandomizerStore,
  type RuleArchetypeSelection,
} from '../../state/useRandomizerStore';
import { Button } from './Button';
import './RuleRandomizerControls.css';

export function RuleRandomizerControls() {
  const selectedRuleArchetype = useRandomizerStore(
    (state) => state.archetypes.rule,
  );
  const randomizeRuleSection = useRandomizerStore((state) => state.randomizeRuleSection);
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );

  return (
    <div className="rule-randomizer-row">
      <span>Randomize</span>
      <div className="rule-randomizer-controls">
        <select
          aria-label="Rule randomizer archetype"
          className="visual-select rule-archetype-select"
          value={selectedRuleArchetype}
          onChange={(event) =>
            setRandomizerArchetype(
              'rule',
              event.currentTarget.value as RuleArchetypeSelection,
            )}
        >
          <option value="any">Any</option>
          {MOORE8_RULE_ARCHETYPES.map((archetype) => (
            <option key={archetype.id} value={archetype.id}>
              {archetype.label}
            </option>
          ))}
        </select>
        <Button
          aria-label="Randomize rule"
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={randomizeRuleSection}
        />
      </div>
    </div>
  );
}
