import type { SpecimenSelection } from '../../constants/specimens';
import { getSpecimensUnavailableReason } from '../../state/randomizer/specimenRandomizer';
import { useInstrumentStore } from '../../state/useInstrumentStore';
import { useRandomizerStore } from '../../state/useRandomizerStore';
import { SPECIMEN_OPTIONS } from '../components/domain/randomizer/randomizerControlOptions';
import {
  describeSpecimensUnavailable,
  usePatternLoadVersion,
} from '../components/domain/randomizer/specimenAvailability';
import { ControlOverrideNote } from '../components/layout/ControlOverrideNote';
import { VisualRandomizerControls } from './visual/VisualRandomizerControls';

// Randomizes the board as one Specimens specimen (Any, or the one selected);
// the summary names the last specimen staged, and a note says why the board
// cannot stage the selection, when it cannot.
export function SpecimenRandomizerControls() {
  const specimen = useRandomizerStore((state) => state.strategies.specimen);
  const locks = useRandomizerStore((state) => state.locks);
  const lastUsedSpecimen = useRandomizerStore(
    (state) => state.lastUsedSpecimen,
  );
  const setRandomizerStrategy = useRandomizerStore(
    (state) => state.setRandomizerStrategy,
  );
  const randomizeSpecimen = useRandomizerStore(
    (state) => state.randomizeSpecimen,
  );
  // Re-read availability when the specimens' payloads load.
  usePatternLoadVersion();
  const unavailableReason = useInstrumentStore(
    (state) => getSpecimensUnavailableReason(state, locks, 'full', specimen),
  );

  return (
    <>
      <VisualRandomizerControls<SpecimenSelection>
        ariaLabel="Specimen"
        buttonLabel="Randomize specimen"
        label="Randomize specimen"
        options={SPECIMEN_OPTIONS}
        summary={lastUsedSpecimen === null
          ? undefined
          : `Last used: ${
            SPECIMEN_OPTIONS.find((option) => option.id === lastUsedSpecimen)
              ?.label ?? lastUsedSpecimen
          }`}
        value={specimen}
        onChange={(value) => setRandomizerStrategy('specimen', value)}
        onRandomize={randomizeSpecimen}
      />
      {unavailableReason && (
        <ControlOverrideNote>
          {describeSpecimensUnavailable(unavailableReason, specimen)}
        </ControlOverrideNote>
      )}
    </>
  );
}
