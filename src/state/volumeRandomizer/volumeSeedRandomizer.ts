import {
  RANDOMIZER_CONFIG,
  type VolumeBurstsSeedVariant,
} from '../../constants/randomizerConfig';
import { randomInteger } from '../../utilities/randomUtils';
import {
  DEFAULT_SEED_AGE_STAMP_RAMP,
  type SeedAgeStampMode,
} from '../../constants/seedOptions';
import { rollSeedAgeStampRamp } from '../../simulation/seeding/seedAgeStampRandomizer';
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

// Crystal grows from a small filled box at the volume's centre, and a
// Fractals point is one.
const FILLED_BOX_VOLUME_SEED_PRESETS = selectVolumeSeedPresets([
  'volume-filled-box',
]);

// Bursts fire from fine noise on the full volume or a box.
const BURSTS_NOISE_VOLUME_SEED_PRESETS = selectVolumeSeedPresets([
  'volume-sparse-random',
  'volume-balanced-random',
  'volume-dense-random',
]);

// Symmetric shapes on the full volume keep every burst mirror-symmetric, as
// Kaleidoscope's boards are. A symmetric board's embers die together, so a
// rule that thins them dies out: only octahedra and ellipsoids keep firing,
// and in Von Neumann 6 octahedra die at odd sizes, so it uses ellipsoids.
// Boxes, box shells, octahedron shells, and filled ellipsoids die under most
// bursts rules.
const BURSTS_SYMMETRIC_MOORE26_VOLUME_SEED_PRESETS = selectVolumeSeedPresets([
  'volume-filled-octahedron',
  'volume-nested-octahedra',
  'volume-ellipsoid-shell',
  'volume-concentric-ellipsoids',
]);
const BURSTS_SYMMETRIC_VON_NEUMANN6_VOLUME_SEED_PRESETS = selectVolumeSeedPresets([
  'volume-ellipsoid-shell',
  'volume-concentric-ellipsoids',
]);

// Fractals grow from a small centred seed. Any seed returns at the loop
// sizes, since the rules are linear; larger ones make denser fractals.
const FRACTALS_SHAPE_VOLUME_SEED_PRESETS = selectVolumeSeedPresets([
  'volume-filled-box',
  'volume-box-shell',
  'volume-filled-octahedron',
  'volume-octahedron-shell',
  'volume-filled-ellipsoid',
  'volume-ellipsoid-shell',
]);
const FRACTALS_BLOB_VOLUME_SEED_PRESETS = selectVolumeSeedPresets([
  'volume-balanced-random',
]);
// Seed box sides, centred: the parity matches the volume's so shapes sit
// exactly on the centre.
const FRACTALS_SEED_SIDE_RANGE = [3, 9] as const;

// Soft, clustered noise: blobs, islands, and cloud gaps instead of grain or
// geometry.
const ORGANIC_VOLUME_SEED_PRESETS = selectVolumeSeedPresets([
  'volume-soft-clusters',
  'volume-large-islands',
  'volume-cloud-gaps',
]);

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
        { ageStampWeights: RANDOMIZER_CONFIG['3d'].seed.organic.ageStamp.weights },
      );
    case 'crystal':
      return createPresetPoolVolumeSeedPatch(
        state,
        locks,
        FILLED_BOX_VOLUME_SEED_PRESETS,
        {
          ageStampWeights: RANDOMIZER_CONFIG['3d'].seed.crystal.ageStampWeights,
          // An inverted point seed would fill the volume.
          inverted: false,
          mutationChance: 0,
          region: createCrystalSeedRegion(state.gridDimensions.width),
        },
      );
    case 'bursts':
      return createBurstsVolumeSeedPatch(state, locks);
    case 'fractals':
      return createFractalsVolumeSeedPatch(state, locks);
  }
}

function createFractalsVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
): Partial<VolumeInstrumentState> {
  const variant = pickWeightedKey(
    RANDOMIZER_CONFIG['3d'].seed.fractals.variantWeights,
  );
  const gridSize = state.gridDimensions.width;
  const side = variant === 'point'
    ? 2 - (gridSize % 2)
    : createCentredSeedSide(gridSize, ...FRACTALS_SEED_SIDE_RANGE);

  return createPresetPoolVolumeSeedPatch(
    state,
    locks,
    variant === 'point'
      ? FILLED_BOX_VOLUME_SEED_PRESETS
      : variant === 'shape'
        ? FRACTALS_SHAPE_VOLUME_SEED_PRESETS
        : FRACTALS_BLOB_VOLUME_SEED_PRESETS,
    {
      ageStampWeights: RANDOMIZER_CONFIG['3d'].seed.fractals.ageStampWeights,
      // An inverted seed fills the volume.
      inverted: false,
      // A mutated point is no longer a point, and a thinned noise blob in a
      // box this small can come out empty.
      mutationChance: variant === 'shape' ? undefined : 0,
      region: createCentredCubeRegion(side),
    },
  );
}

// A side within the range with the grid size's parity, so a centred box
// sits exactly on the centre.
function createCentredSeedSide(gridSize: number, min: number, max: number) {
  const side = randomInteger(min, max);

  return side % 2 === gridSize % 2 ? side : side + 1;
}

// Clustered noise freezes some Von Neumann 6 bursts into lumps, so it is
// offered in Moore 26 only; symmetric shapes only for rules that keep firing
// from them. Global rolls roll the rule first and pass it here; Seed rolls
// read the current rule.
function createBurstsVolumeSeedPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
): Partial<VolumeInstrumentState> {
  const isMoore26 = state.neighborhoodId === 'moore-26';
  const eligibleVariants: VolumeBurstsSeedVariant[] = isMoore26
    ? ['noise', 'clusters']
    : ['noise'];

  if (burstsRuleKeepsSymmetricSeeds(state)) {
    eligibleVariants.push('symmetric');
  }

  const variant = pickWeightedKey(
    RANDOMIZER_CONFIG['3d'].seed.bursts.variantWeights,
    eligibleVariants,
  );

  if (variant === 'symmetric') {
    return createPresetPoolVolumeSeedPatch(
      state,
      locks,
      isMoore26
        ? BURSTS_SYMMETRIC_MOORE26_VOLUME_SEED_PRESETS
        : BURSTS_SYMMETRIC_VON_NEUMANN6_VOLUME_SEED_PRESETS,
      {
        ageStampWeights: RANDOMIZER_CONFIG['3d'].seed.kaleidoscope.ageStampWeights,
        // An inverted shape fills most of the volume.
        inverted: false,
        region: createFullVolumeSeedRegion(state.gridDimensions),
      },
    );
  }

  return createPresetPoolVolumeSeedPatch(
    state,
    locks,
    variant === 'clusters'
      ? ORGANIC_VOLUME_SEED_PRESETS
      : BURSTS_NOISE_VOLUME_SEED_PRESETS,
  );
}

// Surveyed at 40³ and 41³ on those shapes: Moore 26 bursts with two or more
// births and survival at 3 kept firing; single births (B3, B4), survival
// without 3, and S2 alone died out. In Von Neumann 6, births up to 2 kept
// firing on ellipsoids and any birth at 3 died out.
function burstsRuleKeepsSymmetricSeeds(state: VolumeInstrumentState) {
  return state.neighborhoodId === 'moore-26'
    ? state.birth.length >= 2 && state.survival.includes(3)
    : !state.birth.includes(3);
}

// One or three cells across on odd volume sizes, two or four on even ones,
// so the box sits exactly on the centre and the crystal stays symmetric.
function createCrystalSeedRegion(gridSize: number): VolumeSeedRegion {
  return createCentredCubeRegion(
    (gridSize % 2) + (Math.random() < 0.5 ? 0 : 2) || 2,
  );
}

// Region offsets are relative to the volume's centre.
function createCentredCubeRegion(side: number): VolumeSeedRegion {
  return {
    depth: side,
    height: side,
    width: side,
    xOffset: 0,
    yOffset: 0,
    zOffset: 0,
  };
}

function selectVolumeSeedPresets(ids: readonly string[]) {
  const wanted = new Set(ids);

  return VOLUME_SEED_PRESETS.filter((preset) => wanted.has(preset.id));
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
    ageStampRamp: locks.seedAgeStamp
      ? state.seedAgeStampRamp
      : DEFAULT_SEED_AGE_STAMP_RAMP,
    dimensions: state.gridDimensions,
    inverted: options.inverted ?? state.seedInverted,
    mutationChance: options.mutationChance,
    presets,
    region: locks.seedRegion ? state.seedRegion : options.region,
    target,
  });

  return {
    seedAgeStampMode: settings.ageStampMode,
    seedAgeStampRamp: settings.ageStampRamp,
    seedApplyToken: state.seedApplyToken + 1,
    seedInverted: settings.inverted,
    seedParameters: settings.parameters,
    seedPatternId: settings.patternId,
    seedRegion: settings.region,
    seedValue: settings.seedValue,
  };
}

// Rolled after the visual, since the ramp depends on whether Age loops; a
// locked age stamp keeps its ramp.
export function createVolumeSeedAgeStampRampPatch(
  state: VolumeInstrumentState,
  locks: VolumeRandomizerLocks,
  focus: VolumeRandomizerFocus,
): Partial<VolumeInstrumentState> {
  const { seed } = RANDOMIZER_CONFIG['3d'];

  return locks.seedAgeStamp
    ? {}
    : {
        seedAgeStampRamp: rollSeedAgeStampRamp(
          state.seedAgeStampMode,
          state.ageLoop,
          seed.ageStampRamp,
          // Organic's straight ramps sweep once, as in 2D.
          focus === 'organic' ? seed.organic.ageStamp.unrepeatedModes : undefined,
        ),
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

