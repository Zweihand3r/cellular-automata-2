import {
  STRUCTURED_VISUAL_AGE_LENGTH_RANGE,
} from '../../constants/visualPresets';
import { choose, randomInteger } from '../../utilities/randomUtils';
import {
  createRandomAgeGradient,
  createRandomAgeGradientStopColors,
} from '../../visual/ageGradientRandomizer';
import { createRandomBackgroundColor } from '../../visual/backgroundColorRandomizer';
import { createRandomMonoColor } from '../../visual/monoColorRandomizer';
import {
  createRandomRefractoryLifecycleGradient,
  createRandomRefractoryGradient,
  createRandomRefractoryGradientStopColors,
} from '../../visual/refractoryGradientRandomizer';
import type {
  VolumeColorMode,
  VolumeInstrumentState,
} from '../volume/volumeTypes';
import type {
  AgeGradientStyleSelection,
  InstrumentRandomizerFocus,
  LifecycleGradientStyleSelection,
  VolumeRandomizerStrategies,
  VolumeRandomizerLocks,
  RefractoryGradientStyleSelection,
} from './volumeRandomizerTypes';

type GradientVolumeColorMode = Exclude<VolumeColorMode, 'mono'>;

export function createRandomVolumeVisualPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  strategies: VolumeRandomizerStrategies,
  instrumentFocus: InstrumentRandomizerFocus = 'any',
): Partial<VolumeInstrumentState> {
  const backgroundColor = locks.backgroundColor
    ? state.backgroundColor
    : createRandomBackgroundColor();
  const colorMode = locks.colorMode
    ? state.colorMode
    : choose(getEligibleColorModes(
        state.stateCount,
        instrumentFocus,
      ));
  const visualPatch = colorMode === 'lifecycle'
    ? createLifecyclePatch(
        locks,
        strategies.lifecycleGradient,
        backgroundColor,
        instrumentFocus,
      )
    : createIndependentGradientPatch(
        locks,
        strategies.ageGradient,
        strategies.refractoryGradient,
        backgroundColor,
        state.stateCount,
        instrumentFocus,
      );

  return {
    ...visualPatch,
    ...(!locks.backgroundColor ? { backgroundColor } : {}),
    ...(!locks.colorMode ? { colorMode } : {}),
  };
}

export function createRandomVolumeAgeGradientPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  style: AgeGradientStyleSelection,
): Partial<VolumeInstrumentState> {
  return createAgePatch(
    locks,
    style,
    state.backgroundColor,
  );
}

export function createRandomVolumeRefractoryGradientPatch(
  state: VolumeInstrumentState,
  style: RefractoryGradientStyleSelection,
): Partial<VolumeInstrumentState> {
  return createRefractoryPatch(
    style,
    state.backgroundColor,
    state.stateCount,
  );
}

export function createRandomVolumeLifecycleGradientPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  style: LifecycleGradientStyleSelection,
): Partial<VolumeInstrumentState> {
  return createLifecyclePatch(
    locks,
    style,
    state.backgroundColor,
  );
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

export function createRandomVolumeRefractoryGradientStopColorsPatch(
  state: VolumeInstrumentState,
): Partial<VolumeInstrumentState> {
  return {
    refractoryGradientStops:
      createRandomRefractoryGradientStopColors({
        aliveColor: state.refractoryAliveColor,
        backgroundColor: state.backgroundColor,
        stateCount: state.stateCount,
        stops: state.refractoryGradientStops,
      }),
  };
}

function createIndependentGradientPatch(
  locks: VolumeRandomizerLocks,
  ageGradientStyle: AgeGradientStyleSelection,
  refractoryGradientStyle: RefractoryGradientStyleSelection,
  backgroundColor: string,
  stateCount: number,
  instrumentFocus: InstrumentRandomizerFocus,
) {
  return {
    ...createAgePatch(
      locks,
      ageGradientStyle,
      backgroundColor,
      instrumentFocus,
    ),
    ...createRefractoryPatch(
      refractoryGradientStyle,
      backgroundColor,
      stateCount,
    ),
  };
}

function createAgePatch(
  locks: VolumeRandomizerLocks,
  style: AgeGradientStyleSelection,
  backgroundColor: string,
  instrumentFocus: InstrumentRandomizerFocus = 'any',
) {
  const visual = createRandomAgeGradient({
    style: style === 'any' ? undefined : style,
    backgroundColor,
  });

  return {
    ageGradientStops: visual.ageGradientStops,
    ...(!locks.ageLength
      ? {
          ageLength: instrumentFocus === 'structured'
            ? randomInteger(...STRUCTURED_VISUAL_AGE_LENGTH_RANGE)
            : visual.ageLength,
        }
      : {}),
    ...(!locks.ageLoop
      ? {
          ageLoop: instrumentFocus === 'structured'
            ? false
            : visual.ageLoop,
        }
      : {}),
    liveColor: createRandomMonoColor(
      backgroundColor,
      visual.ageGradientStops,
    ),
  };
}

function createRefractoryPatch(
  style: RefractoryGradientStyleSelection,
  backgroundColor: string,
  stateCount: number,
) {
  return createRandomRefractoryGradient({
    style: style === 'any' ? undefined : style,
    backgroundColor,
    stateCount,
  });
}

function createLifecyclePatch(
  locks: VolumeRandomizerLocks,
  style: LifecycleGradientStyleSelection,
  backgroundColor: string,
  instrumentFocus: InstrumentRandomizerFocus = 'any',
) {
  const visual = createRandomRefractoryLifecycleGradient({
    style: style === 'any' ? undefined : style,
    backgroundColor,
  });

  return {
    ageGradientStops: visual.ageGradientStops,
    ...(!locks.ageLength
      ? {
          ageLength: instrumentFocus === 'structured'
            ? randomInteger(...STRUCTURED_VISUAL_AGE_LENGTH_RANGE)
            : visual.ageLength,
        }
      : {}),
    ...(!locks.ageLoop
      ? {
          ageLoop: instrumentFocus === 'structured'
            ? false
            : visual.ageLoop,
        }
      : {}),
    liveColor: createRandomMonoColor(
      backgroundColor,
      visual.ageGradientStops,
    ),
    refractoryAliveColor: visual.refractoryAliveColor,
    refractoryGradientStops: visual.refractoryGradientStops,
  };
}

function getEligibleColorModes(
  stateCount: number,
  instrumentFocus: InstrumentRandomizerFocus,
): readonly GradientVolumeColorMode[] {
  if (stateCount <= 2) {
    return ['age'];
  }

  return instrumentFocus === 'structured'
    ? ['age', 'lifecycle']
    : ['age', 'lifecycle', 'refractory'];
}
