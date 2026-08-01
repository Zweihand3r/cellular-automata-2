import { STRUCTURED_VISUAL_AGE_LENGTH_RANGE } from '../../constants/visualPresets';
import { randomInteger } from '../../utilities/randomUtils';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
  createRandomBackgroundColor,
} from '../../visual/ageGradientRandomizer';
import { createRandomMonoColor } from '../../visual/monoColorRandomizer';
import type { VolumeInstrumentState } from '../volume/volumeTypes';
import type {
  VolumeAgeGradientArchetypeSelection,
  VolumeInstrumentArchetypeSelection,
  VolumeRandomizerLocks,
} from './volumeRandomizerTypes';

export function createRandomVolumeVisualPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  ageArchetype: VolumeAgeGradientArchetypeSelection,
  instrumentArchetype: VolumeInstrumentArchetypeSelection = 'any',
): Partial<VolumeInstrumentState> {
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : createRandomBackgroundColor();
  const visual = createRandomAgeGradient({
    archetype: ageArchetype === 'any' ? undefined : ageArchetype,
    backgroundColor,
  });
  const ageGradientStops = visual.ageGradientStops;

  return {
    ...(!locks.backgroundColor ? { backgroundColor } : {}),
    ...(!locks.colorMode
      ? { colorMode: 'age' as const }
      : {}),
    ageGradientStops,
    ...(!locks.ageLength
      ? {
          ageLength: instrumentArchetype === 'structured'
            ? randomInteger(...STRUCTURED_VISUAL_AGE_LENGTH_RANGE)
            : visual.ageLength,
        }
      : {}),
    ...(!locks.ageLoop
      ? {
          ageLoop: instrumentArchetype === 'structured'
            ? false
            : visual.ageLoop,
        }
      : {}),
    liveColor: createRandomMonoColor(
      backgroundColor,
      ageGradientStops,
    ),
  };
}

export function createRandomVolumeAgeGradientStopColorsPatch(
  state: VolumeInstrumentState,
): Partial<VolumeInstrumentState> {
  return {
    ageGradientStops: createRandomAgeGradientStopColors({
      backgroundColor: state.backgroundColor,
      stops: state.ageGradientStops,
    }),
  };
}
