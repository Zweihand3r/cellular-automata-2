import {
  SEED_AGE_STAMP_OPTIONS,
  type SeedAgeStampMode,
} from '../../constants/seedOptions';
import {
  clampVolumeSeedParameters,
  getVolumeSeedPattern,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import type {
  VolumeSeedPatternId,
} from '../../simulation/volume/seeding/volumeSeedTypes';
import { createSeedValue } from '../../simulation/seeding/seedRandom';
import type {
  SeedNumberParameter,
  SeedParameterValues,
} from '../../simulation/seeding/seedTypes';
import {
  choose,
  pickWeighted,
  randomInteger,
  rollChance,
} from '../../utilities/randomUtils';
import type {
  VolumeInstrumentState,
} from '../volume/volumeTypes';
import type {
  VolumeInstrumentArchetypeSelection,
  VolumeRandomizerLocks,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';

const STRUCTURED_VOLUME_SEED_IDS = [
  'sphere',
  'plane-bands',
  'lattice',
  'box-shell',
] as const satisfies readonly VolumeSeedPatternId[];

export function createRandomVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  instrumentArchetype: VolumeInstrumentArchetypeSelection = 'any',
): Partial<VolumeInstrumentState> {
  const seedPatternId = locks.seedMode
    ? state.seedPatternId
    : pickSeedPattern(instrumentArchetype);
  const seedAgeStampMode = locks.seedAgeStamp
    ? state.seedAgeStampMode
    : pickSeedAgeStampMode(instrumentArchetype);
  const seedInverted = locks.seedInverted
    ? state.seedInverted
    : rollChance(instrumentArchetype === 'structured' ? 0.08 : 0.2);
  const seedParameters = createRandomSeedParameters(
    seedPatternId,
    state,
  );

  return {
    seedAgeStampMode,
    seedApplyToken: state.seedApplyToken + 1,
    seedInverted,
    seedParameters,
    seedPatternId,
    seedValue: createSeedValue(),
  };
}

export function createLockedVolumeSeedPatch(
  state: VolumeInstrumentState,
  behavior: VolumeSeedLockBehavior,
): Partial<VolumeInstrumentState> {
  return behavior === 'reapply'
    ? { seedApplyToken: state.seedApplyToken + 1 }
    : {};
}

function pickSeedPattern(
  instrumentArchetype: VolumeInstrumentArchetypeSelection,
): VolumeSeedPatternId {
  if (instrumentArchetype === 'structured') {
    return choose(STRUCTURED_VOLUME_SEED_IDS);
  }

  return pickWeighted<VolumeSeedPatternId>([
    { value: 'noise', weight: 0.32 },
    { value: 'lattice', weight: 0.2 },
    { value: 'plane-bands', weight: 0.18 },
    { value: 'sphere', weight: 0.16 },
    { value: 'box-shell', weight: 0.14 },
  ]);
}

function pickSeedAgeStampMode(
  instrumentArchetype: VolumeInstrumentArchetypeSelection,
) {
  const noneWeight = instrumentArchetype === 'structured' ? 0.56 : 0.42;
  const remainingWeight =
    (1 - noneWeight) / (SEED_AGE_STAMP_OPTIONS.length - 1);

  return pickWeighted<SeedAgeStampMode>(
    SEED_AGE_STAMP_OPTIONS.map(({ value }) => ({
      value,
      weight: value === 'none' ? noneWeight : remainingWeight,
    })),
  );
}

function createRandomSeedParameters(
  seedPatternId: VolumeSeedPatternId,
  state: VolumeInstrumentState,
) {
  const pattern = getVolumeSeedPattern(seedPatternId);
  const controls = pattern.getParameters(state.gridDimensions);
  const parameters: SeedParameterValues = {};

  controls.forEach((control) => {
    if (control.type === 'select') {
      parameters[control.id] = choose(control.options).value;
      return;
    }

    parameters[control.id] = randomizeNumberParameter(
      seedPatternId,
      control,
    );
  });

  return clampVolumeSeedParameters(
    seedPatternId,
    parameters,
    state.gridDimensions,
  );
}

function randomizeNumberParameter(
  seedPatternId: VolumeSeedPatternId,
  parameter: SeedNumberParameter,
) {
  const range = getPreferredRange(seedPatternId, parameter);
  const min = Math.max(parameter.min, range?.[0] ?? parameter.min);
  const max = Math.min(parameter.max, range?.[1] ?? parameter.max);
  const step = parameter.step ?? 1;
  const stepCount = Math.max(0, Math.floor((max - min) / step));

  return min + randomInteger(0, stepCount) * step;
}

function getPreferredRange(
  seedPatternId: VolumeSeedPatternId,
  parameter: SeedNumberParameter,
): readonly [number, number] | undefined {
  const ranges: Partial<
    Record<VolumeSeedPatternId, Record<string, readonly [number, number]>>
  > = {
    'box-shell': {
      size: [42, 82],
      thickness: [1, 3],
    },
    lattice: {
      spacing: [3, 12],
      thickness: [1, 2],
    },
    noise: {
      density: [6, 28],
    },
    'plane-bands': {
      spacing: [3, 12],
      thickness: [1, 3],
    },
    sphere: {
      radius: [28, 72],
    },
  };

  return ranges[seedPatternId]?.[parameter.id];
}
