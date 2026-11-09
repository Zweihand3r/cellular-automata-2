import { Dices, RotateCcw, Settings2, Shuffle } from 'lucide-react';
import {
  useRandomizerStore,
} from '../../../../state/useRandomizerStore';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/select/Select';
import {
  RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS,
  type RandomizerFocusOption,
} from './randomizerControlOptions';
import './RandomizerActionBar.css';

export type RandomizerActionBarProps = {
  onConfigure?: () => void;
  showResetActions?: boolean;
};

export type RandomizerActionBarViewProps<TFocus extends string> = {
  focusOptions: readonly RandomizerFocusOption<TFocus>[];
  onConfigure?: () => void;
  onInstrumentFocusChange: (focus: TFocus) => void;
  onRandomize: () => void;
  onRandomizeAll: () => void;
  onResetStrategies: () => void;
  onResetLocks: () => void;
  selectedInstrumentFocus: TFocus;
  showResetActions?: boolean;
};

export function RandomizerActionBar({
  onConfigure,
  showResetActions = true,
}: RandomizerActionBarProps) {
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const resetRandomizerStrategies = useRandomizerStore(
    (state) => state.resetRandomizerStrategies,
  );
  const resetRandomizerLocks = useRandomizerStore(
    (state) => state.resetRandomizerLocks,
  );
  const selectedInstrumentFocus = useRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );

  return (
    <RandomizerActionBarView
      focusOptions={RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS}
      onConfigure={onConfigure}
      onInstrumentFocusChange={(nextFocus) =>
        setRandomizerStrategy('instrument', nextFocus)}
      onRandomize={randomizeInstrument}
      onRandomizeAll={randomizeAllInstrument}
      onResetStrategies={resetRandomizerStrategies}
      onResetLocks={resetRandomizerLocks}
      selectedInstrumentFocus={selectedInstrumentFocus}
      showResetActions={showResetActions}
    />
  );
}

export function RandomizerActionBarView<TFocus extends string>({
  focusOptions,
  onConfigure,
  onInstrumentFocusChange,
  onRandomize,
  onRandomizeAll,
  onResetStrategies,
  onResetLocks,
  selectedInstrumentFocus,
  showResetActions = true,
}: RandomizerActionBarViewProps<TFocus>) {
  return (
    <div className="randomizer-action-bar">
      <div className="randomizer-instrument-row">
        <span>Instrument</span>
        <div className="randomizer-instrument-controls">
          <Select
            ariaLabel="Instrument randomizer focus"
            className="randomizer-focus-select"
            value={selectedInstrumentFocus}
            options={focusOptions}
            onChange={onInstrumentFocusChange}
          />
          {onConfigure && (
            <Button
              icon={<Settings2 size={14} strokeWidth={2.4} />}
              onClick={onConfigure}
            >
              Configure
            </Button>
          )}
        </div>
      </div>

      <div className="randomizer-action-row">
        <Button
          icon={<Dices size={14} strokeWidth={2.4} />}
          onClick={onRandomizeAll}
        >
          Randomize All
        </Button>
        <Button
          icon={<Shuffle size={14} strokeWidth={2.4} />}
          onClick={onRandomize}
        >
          Randomize
        </Button>
      </div>

      {showResetActions && (
        <div className="randomizer-action-row">
          <Button
            icon={<RotateCcw size={14} strokeWidth={2.4} />}
            onClick={onResetLocks}
          >
            Reset Locks
          </Button>
          <Button
            icon={<RotateCcw size={14} strokeWidth={2.4} />}
            onClick={onResetStrategies}
          >
            Reset Choices
          </Button>
        </div>
      )}
    </div>
  );
}
