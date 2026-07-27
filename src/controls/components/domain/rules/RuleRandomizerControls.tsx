import { Shuffle } from 'lucide-react';
import { MOORE8_RULE_ARCHETYPES } from '../../../../constants/rulePresets';
import { NATIVE_RULE_ARCHETYPES } from '../../../../simulation/rules/neighborhoodRuleRandomizer';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import {
  useRandomizerStore,
  type RuleArchetypeSelection,
} from '../../../../state/useRandomizerStore';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/Select';
import './RuleRandomizerControls.css';

export function RuleRandomizerControls() {
  const ruleNeighborhood = useInstrumentStore((state) => state.ruleNeighborhood);
  const selectedRuleArchetype = useRandomizerStore(
    (state) => state.archetypes.rule,
  );
  const randomizeRuleForCurrentNeighborhood = useRandomizerStore(
    (state) => state.randomizeRuleForCurrentNeighborhood,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );
  const archetypeOptions = ruleNeighborhood === 'moore8'
    ? MOORE8_RULE_ARCHETYPES
    : NATIVE_RULE_ARCHETYPES;
  const selectedValue = selectedRuleArchetype === 'any' ||
    archetypeOptions.some((archetype) => archetype.id === selectedRuleArchetype)
    ? selectedRuleArchetype
    : 'any';

  return (
    <div className="rule-randomizer-row">
      <span>Randomize</span>
      <div className="rule-randomizer-controls">
        <Select
          ariaLabel="Rule randomizer archetype"
          className="rule-archetype-select"
          value={selectedValue}
          options={[
            { value: 'any', label: 'Any' },
            ...archetypeOptions.map((archetype) => ({
              value: archetype.id,
              label: archetype.label,
            })),
          ]}
          onChange={(nextArchetype) =>
            setRandomizerArchetype(
              'rule',
              nextArchetype as RuleArchetypeSelection,
            )}
        />
        <Button
          aria-label="Randomize rule"
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={randomizeRuleForCurrentNeighborhood}
        />
      </div>
    </div>
  );
}
