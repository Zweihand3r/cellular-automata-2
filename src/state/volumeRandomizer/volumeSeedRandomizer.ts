import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import {
  createRandomizedVolumeSeedSettings,
  type VolumeSeedRandomizerTarget,
} from '../../simulation/volume/seeding/volumeSeedPresetRandomizer';
import {
  getVolumeSeedPattern,
} from '../../simulation/volume/seeding/volumeSeedPatterns';
import {
  VOLUME_SEED_PRESETS,
} from '../../simulation/volume/seeding/volumeSeedPresets';
import type {
  VolumeSeedPreset,
} from '../../simulation/volume/seeding/volumeSeedTypes';
import { pickWeightedKey } from '../../utilities/randomUtils';
import type {
  VolumeInstrumentState,
} from '../volume/volumeTypes';
import type {
  VolumeRandomizerFocus,
  VolumeRandomizerLocks,
  VolumeSeedLockBehavior,
} from './volumeRandomizerTypes';

const STRUCTURED_VOLUME_SEED_PRESET_IDS = new Set([
  'volume-box-shell',
  'volume-depth-planes',
  'volume-horizontal-planes',
  'volume-nested-boxes',
  'volume-single-depth',
  'volume-single-horizontal',
  'volume-single-vertical',
  'volume-vertical-planes',
]);
const STRUCTURED_VOLUME_SEED_PRESETS = VOLUME_SEED_PRESETS.filter(
  (preset) => (
    STRUCTURED_VOLUME_SEED_PRESET_IDS.has(preset.id)
    || preset.patternId === 'lattice'
  ),
);

// Global and section seed rolls pick their preset pool from the Focus.
export function createFocusVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  focus: VolumeRandomizerFocus,
): Partial<VolumeInstrumentState> {
  switch (focus) {
    case 'random':
      return createRandomVolumeSeedPatch(state, locks);
    case 'structured':
      return createStructuredVolumeSeedPatch(state, locks);
  }
}

function createRandomVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
): Partial<VolumeInstrumentState> {
  return createVolumeSeedPatch(
    state,
    locks,
    VOLUME_SEED_PRESETS,
    resolveVolumeSeedRandomizerTarget(state, locks),
  );
}

function createStructuredVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
): Partial<VolumeInstrumentState> {
  const target = resolveVolumeSeedRandomizerTarget(state, locks);

  return createVolumeSeedPatch(
    state,
    locks,
    target
      ? VOLUME_SEED_PRESETS
      : STRUCTURED_VOLUME_SEED_PRESETS,
    target,
  );
}

function createVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  presets: readonly VolumeSeedPreset[],
  target: VolumeSeedRandomizerTarget | undefined,
) {
  const settings = createRandomizedVolumeSeedSettings({
    ageStampMode: resolveRandomSeedAgeStampMode(state, locks),
    dimensions: state.gridDimensions,
    inverted: state.seedInverted,
    presets,
    region: locks.seedRegion ? state.seedRegion : undefined,
    target,
  });

  return {
    seedAgeStampMode: settings.ageStampMode,
    seedApplyToken: state.seedApplyToken + 1,
    seedInverted: settings.inverted,
    seedParameters: settings.parameters,
    seedPatternId: settings.patternId,
    seedRegion: settings.region,
    seedValue: settings.seedValue,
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

function resolveRandomSeedAgeStampMode(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
) {
  return locks.seedAgeStamp
    ? state.seedAgeStampMode
    : pickRandomSeedAgeStampMode();
}

function resolveVolumeSeedRandomizerTarget(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
): VolumeSeedRandomizerTarget | undefined {
  if (!locks.seedMode) {
    return undefined;
  }

  const target: VolumeSeedRandomizerTarget = {
    patternId: state.seedPatternId,
  };
  const variantParameterId = getVolumeSeedPattern(
    state.seedPatternId,
  ).variantParameterId;

  if (locks.seedVariant && variantParameterId) {
    target.variant = String(
      state.seedParameters[variantParameterId],
    );
  }

  return target;
}

function pickRandomSeedAgeStampMode() {
  return pickWeightedKey(RANDOMIZER_CONFIG['3d'].seed.ageStampWeights);
}
