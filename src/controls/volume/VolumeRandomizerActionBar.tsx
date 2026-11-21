import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import {
  RandomizerActionBarView,
} from '../components/domain/randomizer/RandomizerActionBar';
import { VOLUME_RANDOMIZER_FOCUS_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';
import { useVolumeLastUsedFocusSummary } from './useVolumeLastUsedFocusSummary';
import { useVolumeSectionRollLabel } from './useVolumeSectionRollLabel';
import { VolumeUnsupportedFocusNote } from './VolumeUnsupportedFocusNote';

export function VolumeRandomizerActionBar({
  onConfigure,
  showResetLocks = true,
  showSectionRolls = false,
}: {
  onConfigure?: () => void;
  showResetLocks?: boolean;
  // The home panel's Rule, Seed, and Visual row: shortcuts for the
  // Randomizer screen's section buttons, following the Focus.
  showSectionRolls?: boolean;
}) {
  const randomizeAllInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeAllInstrument,
  );
  const randomizeInstrument = useVolumeRandomizerStore(
    (state) => state.randomizeInstrument,
  );
  const randomizeRuleSectionInFocus = useVolumeRandomizerStore(
    (state) => state.randomizeRuleSectionInFocus,
  );
  const randomizeSeedSectionInFocus = useVolumeRandomizerStore(
    (state) => state.randomizeSeedSectionInFocus,
  );
  const randomizeVisualSectionInFocus = useVolumeRandomizerStore(
    (state) => state.randomizeVisualSectionInFocus,
  );
  const ruleKeepsNeighborhood = useVolumeRandomizerStore(
    (state) => state.locks.ruleNeighborhood,
  );
  const preferCuratedRules = useVolumeRandomizerStore(
    (state) => state.preferCuratedRules,
  );
  const resetRandomizerLocks = useVolumeRandomizerStore(
    (state) => state.resetRandomizerLocks,
  );
  const selectedInstrumentFocus = useVolumeRandomizerStore(
    (state) => state.strategies.instrument,
  );
  const setPreferCuratedRules = useVolumeRandomizerStore(
    (state) => state.setPreferCuratedRules,
  );
  const setRandomizerStrategy = useVolumeRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const focusSummary = useVolumeLastUsedFocusSummary();
  const ruleRollLabel = useVolumeSectionRollLabel(
    'Randomize rule',
    ruleKeepsNeighborhood,
  );
  const seedRollLabel = useVolumeSectionRollLabel('Randomize seed', true);
  const visualRollLabel = useVolumeSectionRollLabel('Randomize visual', true);

  return (
    <RandomizerActionBarView
      focusNote={<VolumeUnsupportedFocusNote />}
      focusSummary={focusSummary}
      focusOptions={VOLUME_RANDOMIZER_FOCUS_OPTIONS}
      onConfigure={onConfigure}
      onForceRandomize={randomizeAllInstrument}
      onInstrumentFocusChange={(focus) =>
        setRandomizerStrategy('instrument', focus)}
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
