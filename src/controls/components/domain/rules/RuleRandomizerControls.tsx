import { Shuffle } from 'lucide-react';
import { getRuleCatalogEntries } from '../../../../constants/rulePresets';
import {
  getRuleNeighborhoodId,
  isStandardRuleNeighborhoodId,
} from '../../../../simulation/rules/ruleNeighborhood';
import {
  RULE_RANDOMIZER_MODE_OPTIONS,
  type RuleRandomizerMode,
} from '../../../../simulation/rules/ruleRandomizerContract';
import {
  useRandomizerStore,
} from '../../../../state/useRandomizerStore';
import { useInstrumentStore } from '../../../../state/useInstrumentStore';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/select/Select';
import './RuleRandomizerControls.css';

export function RuleRandomizerControls() {
  const ruleNeighborhoodMask = useInstrumentStore(
    (state) => state.ruleNeighborhoodMask,
  );
  const mode = useRandomizerStore((state) => state.strategies.rule);
  const randomizeRuleForCurrentNeighborhood = useRandomizerStore(
    (state) => state.randomizeRuleForCurrentNeighborhood,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const neighborhoodId = getRuleNeighborhoodId(ruleNeighborhoodMask);
  const isCustomNeighborhood = neighborhoodId === 'custom';
  const effectiveMode = isCustomNeighborhood ? 'procedural' : mode;
  const requiresCatalog = effectiveMode === 'curated'
    || effectiveMode === 'variations';
  const hasCatalog = isStandardRuleNeighborhoodId(neighborhoodId)
    && getRuleCatalogEntries(neighborhoodId).length > 0;
  const isRandomizeDisabled = requiresCatalog && !hasCatalog;

  return (
    <RuleRandomizerControlsView
      ariaLabel="Randomize rule from"
      mode={effectiveMode}
      modeDisabled={isCustomNeighborhood}
      isRandomizeDisabled={isRandomizeDisabled}
      onModeChange={(nextMode) =>
        setRandomizerStrategy('rule', nextMode)}
      onRandomize={randomizeRuleForCurrentNeighborhood}
      randomizeTitle={isRandomizeDisabled
        ? 'No curated presets are available for this neighborhood yet'
        : isCustomNeighborhood
          ? 'Custom masks use procedural rule generation'
          : undefined}
    />
  );
}

export function RuleRandomizerControlsView({
  ariaLabel,
  isRandomizeDisabled = false,
  mode,
  modeDisabled = false,
  onModeChange,
  onRandomize,
  randomizeTitle,
}: {
  ariaLabel: string;
  isRandomizeDisabled?: boolean;
  mode: RuleRandomizerMode;
  modeDisabled?: boolean;
  onModeChange: (mode: RuleRandomizerMode) => void;
  onRandomize: () => void;
  randomizeTitle?: string;
}) {
  return (
    <div className="rule-randomizer-row">
      <span>Randomize</span>
      <div className="rule-randomizer-controls">
        <Select
          ariaLabel={ariaLabel}
          className="rule-mode-select"
          disabled={modeDisabled}
          title={modeDisabled
            ? 'Custom masks use procedural rule generation'
            : undefined}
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
