import { Dices, RotateCcw, Settings2, Shuffle } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  useRandomizerStore,
} from '../../../../state/useRandomizerStore';
import { ControlSummaryDetail } from '../../layout/ControlSummary';
import { Button } from '../../ui/Button';
import { NavigationButton } from '../../ui/NavigationButton';
import { Select } from '../../ui/select/Select';
import { Switch } from '../../ui/Switch';
import {
  createFocusSelectItems,
  RANDOMIZER_INSTRUMENT_FOCUS_OPTIONS,
  type RandomizerFocusOption,
} from './randomizerControlOptions';
import { UnsupportedFocusNote } from './UnsupportedFocusNote';
// TEMPORARY: Specimen selector under Focus in the home panel, for testing
// specimens one at a time. Remove with the two lines marked below.
import { SpecimenRandomizerControls } from '../../../sections/SpecimenRandomizerControls';
import { useLastUsedFocusSummary } from './useLastUsedFocusSummary';
import { useSectionRollLabel } from './useSectionRollLabel';
import './RandomizerActionBar.css';

export type RandomizerActionBarProps = {
  onConfigure?: () => void;
  showResetLocks?: boolean;
  // The home panel's Rule, Seed, and Visual row; the Randomizer screen has
  // these on its section headers instead.
  showSectionRolls?: boolean;
};

// One button of the Rule, Seed, and Visual row: a shortcut for the
// Randomizer screen's section button, so it follows the Focus and its title
// names the focus it will use.
export type RandomizerSectionRoll = {
  label: string;
  title: string;
  onClick: () => void;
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
  sectionRolls?: readonly RandomizerSectionRoll[];
  selectedInstrumentFocus: TFocus;
  showResetLocks?: boolean;
};

export function RandomizerActionBar({
  onConfigure,
  showResetLocks = true,
  showSectionRolls = false,
}: RandomizerActionBarProps) {
  const randomizeAllInstrument = useRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useRandomizerStore((state) => state.randomizeInstrument);
  const randomizeRuleSectionInFocus = useRandomizerStore(
    (state) => state.randomizeRuleSectionInFocus,
  );
  const randomizeSeedSectionInFocus = useRandomizerStore(
    (state) => state.randomizeSeedSectionInFocus,
  );
  const randomizeVisualSectionInFocus = useRandomizerStore(
    (state) => state.randomizeVisualSectionInFocus,
  );
  const ruleKeepsNeighborhood = useRandomizerStore(
    (state) => state.locks.ruleNeighborhood,
  );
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
  const ruleRollLabel = useSectionRollLabel('Randomize rule', ruleKeepsNeighborhood, 'rule');
  const seedRollLabel = useSectionRollLabel('Randomize seed', true, 'seed');
  const visualRollLabel = useSectionRollLabel('Randomize visual', true, 'visual');

  return (
    <RandomizerActionBarView
      focusNote={(
        <>
          <UnsupportedFocusNote />
          {/* TEMPORARY: specimen testing selector (home panel only). */}
          {showSectionRolls && <SpecimenRandomizerControls />}
        </>
      )}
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
      sectionRolls={showSectionRolls
        ? [
            { label: 'Rule', title: ruleRollLabel, onClick: randomizeRuleSectionInFocus },
            { label: 'Seed', title: seedRollLabel, onClick: randomizeSeedSectionInFocus },
            { label: 'Visual', title: visualRollLabel, onClick: randomizeVisualSectionInFocus },
          ]
        : undefined}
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
  sectionRolls,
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

      {sectionRolls && (
        <div
          aria-label="Randomize one section"
          className="randomizer-section-roll-row"
          role="group"
        >
          {sectionRolls.map((roll) => (
            <Button
              key={roll.label}
              icon={<Shuffle size={14} strokeWidth={2.4} />}
              title={roll.title}
              onClick={roll.onClick}
            >
              {roll.label}
            </Button>
          ))}
        </div>
      )}

      <div className="randomizer-action-row">
        <Button
          icon={<Dices size={14} strokeWidth={2.4} />}
          title="Randomize, ignoring locks"
          onClick={onForceRandomize}
        >
          Force randomize
        </Button>
        {onConfigure && (
          <NavigationButton
            aria-label="Configure locks"
            icon={<Settings2 size={14} strokeWidth={2.4} />}
            onClick={onConfigure}
          >
            Configure
          </NavigationButton>
        )}
        {showResetLocks && (
          <Button
            icon={<RotateCcw size={14} strokeWidth={2.4} />}
            onClick={onResetLocks}
          >
            Reset locks
          </Button>
        )}
      </div>
    </div>
  );
}
