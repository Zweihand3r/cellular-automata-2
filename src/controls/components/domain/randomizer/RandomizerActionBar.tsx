import { Dices, RotateCcw, Settings2, Shuffle } from 'lucide-react';
import {
  useRandomizerStore,
} from '../../../../state/useRandomizerStore';
import { Button } from '../../ui/Button';
import { Select } from '../../ui/Select';
import {
  RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS,
  type RandomizerInstrumentFocus,
} from './randomizerControlOptions';
import './RandomizerActionBar.css';

export type RandomizerActionBarProps = {
  onConfigure?: () => void;
  showResetActions?: boolean;
};

export type RandomizerActionBarViewProps = {
  onConfigure?: () => void;
  onInstrumentFocusChange: (
    focus: RandomizerInstrumentFocus,
  ) => void;
  onRandomize: () => void;
  onRandomizeAll: () => void;
  onResetSelections: () => void;
  onResetLocks: () => void;
  selectedInstrumentFocus: RandomizerInstrumentFocus;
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
  const resetRandomizerSelections = useRandomizerStore(
    (state) => state.resetRandomizerSelections,
  );
  const resetRandomizerLocks = useRandomizerStore(
    (state) => state.resetRandomizerLocks,
  );
  const selectedInstrumentArchetype = useRandomizerStore(
    (state) => state.archetypes.instrument,
  );
  const setRandomizerArchetype = useRandomizerStore(
    (state) => state.setRandomizerArchetype,
  );

  return (
    <RandomizerActionBarView
      onConfigure={onConfigure}
      onInstrumentFocusChange={(nextArchetype) =>
        setRandomizerArchetype('instrument', nextArchetype)}
      onRandomize={randomizeInstrument}
      onRandomizeAll={randomizeAllInstrument}
      onResetSelections={resetRandomizerSelections}
      onResetLocks={resetRandomizerLocks}
      selectedInstrumentFocus={selectedInstrumentArchetype}
      showResetActions={showResetActions}
    />
  );
}

export function RandomizerActionBarView({
  onConfigure,
  onInstrumentFocusChange,
  onRandomize,
  onRandomizeAll,
  onResetSelections,
  onResetLocks,
  selectedInstrumentFocus,
  showResetActions = true,
}: RandomizerActionBarViewProps) {
  return (
    <div className="randomizer-action-bar">
      <div className="randomizer-instrument-row">
        <span>Instrument</span>
        <div className="randomizer-instrument-controls">
          <Select
            ariaLabel="Instrument randomizer focus"
            className="randomizer-focus-select"
            value={selectedInstrumentFocus}
            options={RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS}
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
            onClick={onResetSelections}
          >
            Reset Choices
          </Button>
        </div>
      )}
    </div>
  );
}
