import { Dices, RotateCcw, Settings2, Shuffle } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  useRandomizerStore,
} from '../../../../state/useRandomizerStore';
import { ControlSummaryDetail } from '../../layout/ControlSummary';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/select/Select';
import { Switch } from '../../ui/Switch';
import {
  createFocusSelectItems,
  RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS,
  type RandomizerFocusOption,
} from './randomizerControlOptions';
import { UnsupportedFocusNote } from './UnsupportedFocusNote';
import { useLastUsedFocusSummary } from './useLastUsedFocusSummary';
import './RandomizerActionBar.css';

export type RandomizerActionBarProps = {
  onConfigure?: () => void;
  showResetLocks?: boolean;
};

export type RandomizerActionBarViewProps<TFocus extends string> = {
  // Shown under the Focus row when rolls cannot follow the Focus.
  focusNote?: ReactNode;
  // Shown under the Focus label: the focus the last Randomize used.
  focusSummary?: ReactNode;
  focusOptions: readonly RandomizerFocusOption<TFocus>[];
  onConfigure?: () => void;
  onForceRandomize: () => void;
  onInstrumentFocusChange: (focus: TFocus) => void;
  onPreferCuratedRulesChange: (preferCuratedRules: boolean) => void;
  onRandomize: () => void;
  onResetLocks: () => void;
  preferCuratedRules: boolean;
  selectedInstrumentFocus: TFocus;
  showResetLocks?: boolean;
};

export function RandomizerActionBar({
  onConfigure,
  showResetLocks = true,
}: RandomizerActionBarProps) {
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const preferCuratedRules = useRandomizerStore(
    (state) => state.preferCuratedRules,
  );
  const resetRandomizerLocks = useRandomizerStore(
    (state) => state.resetRandomizerLocks,
  );
  const selectedInstrumentFocus = useRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const setPreferCuratedRules = useRandomizerStore(
    (state) => state.setPreferCuratedRules,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const focusSummary = useLastUsedFocusSummary();

  return (
    <RandomizerActionBarView
      focusNote={<UnsupportedFocusNote />}
      focusSummary={focusSummary}
      focusOptions={RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS}
      onConfigure={onConfigure}
      onForceRandomize={randomizeAllInstrument}
      onInstrumentFocusChange={(nextFocus) =>
        setRandomizerStrategy('instrument', nextFocus)}
      onPreferCuratedRulesChange={setPreferCuratedRules}
      onRandomize={randomizeInstrument}
      onResetLocks={resetRandomizerLocks}
      preferCuratedRules={preferCuratedRules}
      selectedInstrumentFocus={selectedInstrumentFocus}
      showResetLocks={showResetLocks}
    />
  );
}

// The Focus row matches the other select + shuffle rows. Force Randomize is the
// same roll with every lock treated as off; the locks themselves are kept.
export function RandomizerActionBarView<TFocus extends string>({
  focusNote,
  focusOptions,
  focusSummary,
  onConfigure,
  onForceRandomize,
  onInstrumentFocusChange,
  onPreferCuratedRulesChange,
  onRandomize,
  onResetLocks,
  preferCuratedRules,
  selectedInstrumentFocus,
  showResetLocks = true,
}: RandomizerActionBarViewProps<TFocus>) {
  return (
    <div className="randomizer-action-bar">
      <div className="randomizer-focus-row">
        <span className="randomizer-focus-label">
          <span>Focus</span>
          {focusSummary !== undefined && (
            <ControlSummaryDetail>{focusSummary}</ControlSummaryDetail>
          )}
        </span>
        <div className="randomizer-focus-controls">
          <Select
            ariaLabel="Randomizer focus"
            className="randomizer-focus-select"
            value={selectedInstrumentFocus}
            options={createFocusSelectItems(focusOptions)}
            onChange={onInstrumentFocusChange}
          />
          <Button
            aria-label="Randomize"
            icon={<Shuffle size={18} strokeWidth={2.25} />}
            onClick={onRandomize}
          />
        </div>
      </div>
      {focusNote}

      <Switch
        checked={preferCuratedRules}
        label="Prefer curated rules"
        onChange={onPreferCuratedRulesChange}
      />

      <div className="randomizer-action-row">
        <Button
          icon={<Dices size={14} strokeWidth={2.4} />}
          title="Randomize, ignoring locks"
          onClick={onForceRandomize}
        >
          Force Randomize
        </Button>
        {onConfigure && (
          <Button
            icon={<Settings2 size={14} strokeWidth={2.4} />}
            onClick={onConfigure}
          >
            Configure Locks
          </Button>
        )}
        {showResetLocks && (
          <Button
            icon={<RotateCcw size={14} strokeWidth={2.4} />}
            onClick={onResetLocks}
          >
            Reset Locks
          </Button>
        )}
      </div>
    </div>
  );
}
