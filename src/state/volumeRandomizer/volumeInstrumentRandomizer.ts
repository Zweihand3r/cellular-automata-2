import type {
  VolumeInstrumentState,
} from '../volume/volumeTypes';
import { createRandomVolumeRulePatch } from './volumeRuleRandomizer';
import {
  createLockedVolumeSeedPatch,
  createRandomVolumeSeedPatch,
  createStructuredVolumeSeedPatch,
} from './volumeSeedRandomizer';
import type {
  VolumeRandomizerArchetypes,
  VolumeRandomizerLocks,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';
import {
  createRandomVolumeVisualPatch,
} from './volumeVisualRandomizer';

export function createRandomVolumeInstrumentPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  archetypes: VolumeRandomizerArchetypes,
  seedLockBehavior: VolumeSeedLockBehavior,
): Partial<VolumeInstrumentState> {
  const patch: Partial<VolumeInstrumentState> = {};
  let workingState = state;
  const applyPatch = (
    sectionPatch: Partial<VolumeInstrumentState>,
  ) => {
    Object.assign(patch, sectionPatch);
    workingState = { ...workingState, ...sectionPatch };
  };

  if (!locks.rule) {
    applyPatch(createRandomVolumeRulePatch(
      workingState,
      locks,
      archetypes.rule,
      archetypes.instrument,
    ));
  }

  if (locks.seed) {
    applyPatch(createLockedVolumeSeedPatch(
      workingState,
      seedLockBehavior,
    ));
  } else {
    applyPatch(
      archetypes.instrument === 'structured'
        ? createStructuredVolumeSeedPatch(
            workingState,
            locks,
          )
        : createRandomVolumeSeedPatch(
            workingState,
            locks,
          ),
    );
  }

  if (!locks.visual) {
    applyPatch(createRandomVolumeVisualPatch(
      workingState,
      locks,
      archetypes.ageGradient,
      archetypes.instrument,
    ));
  }

  return patch;
}
