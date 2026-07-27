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
    <RuleRandomizerControlsView
      ariaLabel="Rule randomizer archetype"
      options={archetypeOptions}
      value={selectedValue}
      onChange={(nextArchetype) =>
        setRandomizerArchetype(
          'rule',
          nextArchetype as RuleArchetypeSelection,
        )}
      onRandomize={randomizeRuleForCurrentNeighborhood}
    />
  );
}

export function RuleRandomizerControlsView({
  ariaLabel,
  options,
  value,
  onChange,
  onRandomize,
}: {
  ariaLabel: string;
  options: readonly { id: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  onRandomize: () => void;
}) {
  return (
    <div className="rule-randomizer-row">
      <span>Randomize</span>
      <div className="rule-randomizer-controls">
        <Select
          ariaLabel={ariaLabel}
          className="rule-archetype-select"
          value={value}
          options={[
            { value: 'any', label: 'Any' },
            ...options.map((option) => ({
              value: option.id,
              label: option.label,
            })),
          ]}
          onChange={(nextValue) => onChange(String(nextValue))}
        />
        <Button
          aria-label="Randomize rule"
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}
