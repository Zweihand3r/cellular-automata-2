import { Shuffle } from 'lucide-react';
import {
  getTwoDimensionalRuleCatalogEntries,
} from '../../../../constants/rulePresets';
import {
  RULE_RANDOMIZER_MODE_OPTIONS,
  type RuleRandomizerMode,
} from '../../../../simulation/rules/ruleRandomizerContract';
import {
  useRandomizerStore,
} from '../../../../state/useRandomizerStore';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/Select';
import './RuleRandomizerControls.css';

export function RuleRandomizerControls() {
  const neighborhoodId = useInstrumentStore(
    (state) => state.ruleNeighborhood,
  );
  const mode = useRandomizerStore((state) => state.strategies.rule);
  const randomizeRuleForCurrentNeighborhood = useRandomizerStore(
    (state) => state.randomizeRuleForCurrentNeighborhood,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const requiresCatalog = mode === 'curated' || mode === 'variations';
  const hasCatalog = getTwoDimensionalRuleCatalogEntries(
    neighborhoodId,
  ).length > 0;
  const isRandomizeDisabled = requiresCatalog && !hasCatalog;

  return (
    <RuleRandomizerControlsView
      ariaLabel="Rule randomizer mode"
      mode={mode}
      isRandomizeDisabled={isRandomizeDisabled}
      onModeChange={(nextMode) =>
        setRandomizerStrategy('rule', nextMode)}
      onRandomize={randomizeRuleForCurrentNeighborhood}
      randomizeTitle={isRandomizeDisabled
        ? 'No curated presets are available for this neighborhood yet'
        : undefined}
    />
  );
}

export function RuleRandomizerControlsView({
  ariaLabel,
  isRandomizeDisabled = false,
  mode,
  onModeChange,
  onRandomize,
  randomizeTitle,
}: {
  ariaLabel: string;
  isRandomizeDisabled?: boolean;
  mode: RuleRandomizerMode;
  onModeChange: (mode: RuleRandomizerMode) => void;
  onRandomize: () => void;
  randomizeTitle?: string;
}) {
  return (
    <div className="rule-randomizer-row">
      <span>Mode</span>
      <div className="rule-randomizer-controls">
        <Select
          ariaLabel={ariaLabel}
          className="rule-mode-select"
          value={mode}
          options={RULE_RANDOMIZER_MODE_OPTIONS.map((option) => ({
            value: option.id,
            label: option.label,
          }))}
          onChange={onModeChange}
        />
        <Button
          aria-label="Randomize rule"
          disabled={isRandomizeDisabled}
          icon={<Shuffle size={18} strokeWidth={2.25} />}
          title={randomizeTitle}
          onClick={onRandomize}
        />
      </div>
    </div>
  );
}
