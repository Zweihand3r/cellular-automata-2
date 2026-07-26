import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
  createRandomBackgroundColor,
} from '../../visual/ageGradientRandomizer';
import { createRandomMonoColor } from '../../visual/monoColorRandomizer';
import {
  pickWeighted,
} from '../../utilities/randomUtils';
import type {
  VolumeColorMode,
  VolumeInstrumentState,
} from '../volume/volumeTypes';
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
      ? { colorMode: pickColorMode(instrumentArchetype) }
      : {}),
    ageGradientStops,
    ...(!locks.ageLength ? { ageLength: visual.ageLength } : {}),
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

function pickColorMode(
  instrumentArchetype: VolumeInstrumentArchetypeSelection,
) {
  if (instrumentArchetype === 'structured') {
    return 'age' as const;
  }

  return pickWeighted<VolumeColorMode>([
    { value: 'age', weight: 0.82 },
    { value: 'mono', weight: 0.18 },
  ]);
}
