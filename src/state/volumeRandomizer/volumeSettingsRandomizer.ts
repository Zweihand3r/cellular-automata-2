import {
  VOLUME_RESOLUTION_OPTIONS,
} from '../../constants/volumeDefaults';
import {
  clampVolumeSeedParameters,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import {
  choose,
  rollChance,
} from '../../utilities/randomUtils';
import type {
  VolumeInstrumentState,
} from '../volume/volumeTypes';
import type {
  VolumeInstrumentArchetypeSelection,
  VolumeRandomizerLocks,
} from './volumeRandomizerTypes';

export function createRandomVolumeSettingsPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  instrumentArchetype: VolumeInstrumentArchetypeSelection = 'any',
): Partial<VolumeInstrumentState> {
  const resolution = locks.volumeResolution
    ? state.gridDimensions.width
    : pickResolution(instrumentArchetype);
  const gridDimensions = {
    depth: resolution,
    height: resolution,
    width: resolution,
  };

  return {
    ...(!locks.volumeResolution
      ? {
          gridDimensions,
          seedParameters: clampVolumeSeedParameters(
            state.seedPatternId,
            state.seedParameters,
            gridDimensions,
          ),
        }
      : {}),
    ...(!locks.worldWrap
      ? {
          wrapVolume: instrumentArchetype === 'structured'
            ? false
            : rollChance(0.34),
        }
      : {}),
  };
}

function pickResolution(
  instrumentArchetype: VolumeInstrumentArchetypeSelection,
) {
  if (instrumentArchetype === 'structured') {
    return choose([48, 64] as const);
  }

  return choose(VOLUME_RESOLUTION_OPTIONS);
}
