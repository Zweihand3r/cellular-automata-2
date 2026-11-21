import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import type { SeedAgeStampMode } from '../../constants/seedOptions';
import { createFullVolumeSeedRegion } from '../../simulation/seeding/seedRegion';
import type { VolumeSeedRegion } from '../../simulation/seeding/seedTypes';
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
import { pickWeightedKey, type Weights } from '../../utilities/randomUtils';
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

// Focus seed pools may set their own region, age-stamp mix, inversion, and
// mutation chance; omitted ones use the configured or current value.
type VolumeSeedPoolOptions = {
  ageStampWeights?: Weights<SeedAgeStampMode>;
  inverted?: boolean;
  mutationChance?: number;
  region?: VolumeSeedRegion;
};

// Shapes on the full volume stay mirror-symmetric about its centre, and
// unchanged when axes swap, at every cube size even with parameter mutation;
// planes and lattices do so only at some sizes. A filled box fills the whole
// volume and dies out under most rules.
const KALEIDOSCOPE_VOLUME_SEED_PRESETS = VOLUME_SEED_PRESETS.filter(
  (preset) => preset.patternId === 'shape' && preset.id !== 'volume-filled-box',
);

// Crystal grows from a small filled box at the volume's centre.
const CRYSTAL_VOLUME_SEED_PRESETS = VOLUME_SEED_PRESETS.filter(
  (preset) => preset.id === 'volume-filled-box',
);

// Soft, clustered noise: blobs, islands, and cloud gaps instead of grain or
// geometry.
const ORGANIC_VOLUME_SEED_PRESET_IDS = new Set([
  'volume-soft-clusters',
  'volume-large-islands',
  'volume-cloud-gaps',
]);
const ORGANIC_VOLUME_SEED_PRESETS = VOLUME_SEED_PRESETS.filter(
  (preset) => ORGANIC_VOLUME_SEED_PRESET_IDS.has(preset.id),
);

// Global and section seed rolls pick their preset pool from the Focus.
export function createFocusVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  focus: VolumeRandomizerFocus,
): Partial<VolumeInstrumentState> {
  switch (focus) {
    case 'random':
      return createPresetPoolVolumeSeedPatch(state, locks, VOLUME_SEED_PRESETS);
    case 'structured':
      return createPresetPoolVolumeSeedPatch(
        state,
        locks,
        STRUCTURED_VOLUME_SEED_PRESETS,
      );
    case 'kaleidoscope':
      return createPresetPoolVolumeSeedPatch(
        state,
        locks,
        KALEIDOSCOPE_VOLUME_SEED_PRESETS,
        {
          ageStampWeights: RANDOMIZER_CONFIG['3d'].seed.kaleidoscope.ageStampWeights,
          region: createFullVolumeSeedRegion(state.gridDimensions),
        },
      );
    case 'organic':
      return createPresetPoolVolumeSeedPatch(
        state,
        locks,
        ORGANIC_VOLUME_SEED_PRESETS,
      );
    case 'crystal':
      return createPresetPoolVolumeSeedPatch(
        state,
        locks,
        CRYSTAL_VOLUME_SEED_PRESETS,
        {
          ageStampWeights: RANDOMIZER_CONFIG['3d'].seed.crystal.ageStampWeights,
          // An inverted point seed would fill the volume.
          inverted: false,
          mutationChance: 0,
          region: createCrystalSeedRegion(state.gridDimensions.width),
        },
      );
  }
}

// One or three cells across on odd volume sizes, two or four on even ones,
// so the box sits exactly on the centre and the crystal stays symmetric.
function createCrystalSeedRegion(gridSize: number): VolumeSeedRegion {
  const side = (gridSize % 2) + (Math.random() < 0.5 ? 0 : 2) || 2;

  return {
    depth: side,
    height: side,
    width: side,
    xOffset: 0,
    yOffset: 0,
    zOffset: 0,
  };
}

// A locked seed mode keeps its whole pattern family, not the focus subset;
// a locked region keeps the current one over the focus's region.
function createPresetPoolVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  presets: readonly VolumeSeedPreset[],
  options: VolumeSeedPoolOptions = {},
): Partial<VolumeInstrumentState> {
  const target = resolveVolumeSeedRandomizerTarget(state, locks);

  return createVolumeSeedPatch(
    state,
    locks,
    target ? VOLUME_SEED_PRESETS : presets,
    target,
    options,
  );
}

function createVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  presets: readonly VolumeSeedPreset[],
  target: VolumeSeedRandomizerTarget | undefined,
  options: VolumeSeedPoolOptions = {},
) {
  const settings = createRandomizedVolumeSeedSettings({
    ageStampMode: resolveRandomSeedAgeStampMode(
      state,
      locks,
      options.ageStampWeights,
    ),
    dimensions: state.gridDimensions,
    inverted: options.inverted ?? state.seedInverted,
    mutationChance: options.mutationChance,
    presets,
    region: locks.seedRegion ? state.seedRegion : options.region,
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
  ageStampWeights: Weights<SeedAgeStampMode> = RANDOMIZER_CONFIG['3d'].seed.ageStampWeights,
) {
  return locks.seedAgeStamp
    ? state.seedAgeStampMode
    : pickWeightedKey(ageStampWeights);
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

