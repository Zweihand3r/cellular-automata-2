import type {
  VolumeInstrumentState,
} from '../volume/volumeTypes';
import { createFocusVolumeRulePatch } from './volumeRuleRandomizer';
import {
  createFocusVolumeSeedPatch,
  createLockedVolumeSeedPatch,
  createVolumeSeedAgeStampRampPatch,
} from './volumeSeedRandomizer';
import type {
  VolumeRandomizerFocus,
  VolumeRandomizerLocks,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';
import {
  createRandomVolumeVisualPatch,
} from './volumeVisualRandomizer';
import type { VisualFamilyGenerationPlan } from '../randomizer/visualFamilyRandomizer';

// Global rolls read only the Focus, the curated-rule preference, and locks;
// section selectors steer their own shuffles.
export function createRandomVolumeInstrumentPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  focus: VolumeRandomizerFocus,
  preferCuratedRules: boolean,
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
    applyPatch(createFocusVolumeRulePatch(workingState, locks, {
      focus,
      preferCuratedRules,
    }));
  }

  applyPatch(locks.seed
    ? createLockedVolumeSeedPatch(workingState, seedLockBehavior)
    : createFocusVolumeSeedPatch(workingState, locks, focus));

  if (!locks.visual) {
    applyPatch(createRandomVolumeVisualPatch(
      workingState,
      locks,
      focus,
      visualFamilyPlan,
    ));
  }

  // The ramp waits for the visual, which settles whether Age loops.
  if (!locks.seed) {
    applyPatch(createVolumeSeedAgeStampRampPatch(workingState, locks, focus));
  }

  return patch;
}
