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
  VolumeRandomizerStrategies,
  VolumeRandomizerLocks,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';
import {
  createRandomVolumeVisualPatch,
} from './volumeVisualRandomizer';
import type { VisualFamilyGenerationPlan } from '../randomizer/visualFamilyRandomizer';

export function createRandomVolumeInstrumentPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  strategies: VolumeRandomizerStrategies,
  seedLockBehavior: VolumeSeedLockBehavior,
  visualFamilyPlan?: VisualFamilyGenerationPlan,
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
      strategies.rule,
      { structured: strategies.instrument === 'structured' },
    ));
  }

  if (locks.seed) {
    applyPatch(createLockedVolumeSeedPatch(
      workingState,
      seedLockBehavior,
    ));
  } else {
    applyPatch(
      strategies.instrument === 'structured'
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
      strategies,
      strategies.instrument,
      visualFamilyPlan,
    ));
  }

  return patch;
}
