import {
  SEED_AGE_STAMP_OPTIONS,
  type SeedAgeStampMode,
} from '../../constants/seedOptions';
import {
  createRandomizedSeedSettings,
  type SeedRandomizerTarget,
} from '../../simulation/seeding/seedPresetRandomizer';
import { getSeedPattern } from '../../simulation/seeding/seedPatterns';
import { SEED_PRESETS } from '../../simulation/seeding/seedPresets';
import { resolveConfiguredSeedLineageEncoding } from '../../simulation/seeding/seedLineages';
import type { SeedSettings } from '../../simulation/seeding/seedTypes';
import { pickWeighted } from '../../utilities/randomUtils';
import type { InstrumentState } from '../instrument/instrumentTypes';
import type {
  RandomizerLocks,
  SeedLockBehavior,
} from './randomizerTypes';

export function createRandomSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const retainedModePatch = resolveRetainedSeedModePatch(state, locks);

  if (retainedModePatch) {
    return retainedModePatch;
  }

  const seedSettings = createRandomizedSeedSettings({
    ageStampMode: resolveRandomSeedAgeStampMode(state, locks),
    gridMetrics: state.gridMetrics,
    inverted: state.seedInverted,
    region: locks.seedRegion ? state.seedRegion : undefined,
    target: resolveSeedRandomizerTarget(state, locks),
  });

  return {
    lineageEncoding: 'indexed',
    seedApplyToken: state.seedApplyToken + 1,
    ...createSeedStatePatch(seedSettings),
  };
}

export function createLockedSeedPatch(
  state: InstrumentState,
  seedLockBehavior: SeedLockBehavior,
): Partial<InstrumentState> {
  return seedLockBehavior === 'reapply'
    ? createCurrentSeedReapplyPatch(state)
    : {};
}

export function createStructuredSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  const retainedModePatch = resolveRetainedSeedModePatch(state, locks);

  if (retainedModePatch) {
    return retainedModePatch;
  }

  const structuredPresetIds = new Set([
    'horizontal-bars',
    'nested-rectangles',
    'rectangle-frame',
    'single-horizontal',
    'single-vertical',
    'vertical-bars',
  ]);
  const structuredPresets = SEED_PRESETS.filter((preset) =>
    structuredPresetIds.has(preset.id) ||
    (preset.patternId === 'lattice' && preset.id !== 'offset-cross'),
  );
  const target = resolveSeedRandomizerTarget(state, locks);
  const seedSettings = createRandomizedSeedSettings({
    ageStampMode: resolveRandomSeedAgeStampMode(state, locks),
    gridMetrics: state.gridMetrics,
    inverted: state.seedInverted,
    region: locks.seedRegion ? state.seedRegion : undefined,
    presets: target ? SEED_PRESETS : structuredPresets,
    target,
  });

  return {
    lineageEncoding: 'indexed',
    seedApplyToken: state.seedApplyToken + 1,
    ...createSeedStatePatch(seedSettings),
  };
}

function resolveRandomSeedAgeStampMode(
  state: InstrumentState,
  locks: RandomizerLocks,
) {
  return locks.seedAgeStamp
    ? state.seedAgeStampMode
    : pickRandomSeedAgeStampMode();
}

function resolveSeedRandomizerTarget(
  state: InstrumentState,
  locks: RandomizerLocks,
): SeedRandomizerTarget | undefined {
  if (!locks.seedMode) {
    return undefined;
  }

  const target: SeedRandomizerTarget = {
    patternId: state.seedPatternId,
  };
  const variantParameterId = getSeedPattern(
    state.seedPatternId,
  ).variantParameterId;

  if (locks.seedVariant && variantParameterId) {
    target.variant = String(state.seedParameters[variantParameterId]);
  }

  return target;
}

function createSeedStatePatch(settings: SeedSettings) {
  return {
    seedModeId: settings.patternId,
    seedAgeStampMode: settings.ageStampMode,
    seedInverted: settings.inverted,
    seedPatternId: settings.patternId,
    seedRegion: settings.region,
    seedParameters: settings.parameters,
    seedValue: settings.seedValue,
  };
}

function createCurrentSeedReapplyPatch(
  state: InstrumentState,
): Partial<InstrumentState> {
  const lineageEncoding = resolveConfiguredSeedLineageEncoding({
    imageAvailable: Boolean(state.imageSeedAsset),
    imageInterpretation: state.imageSeedInterpretation,
    modeId: state.seedModeId,
  });

  return {
    ...(lineageEncoding ? { lineageEncoding } : {}),
    seedApplyToken: state.seedApplyToken + 1,
  };
}

function createFixedSeedRandomizerPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  return {
    ...createCurrentSeedReapplyPatch(state),
    seedAgeStampMode: resolveRandomSeedAgeStampMode(state, locks),
  };
}

function resolveRetainedSeedModePatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> | null {
  if (!locks.seedMode) {
    return null;
  }

  if (state.seedModeId === 'image') {
    return createCurrentSeedReapplyPatch(state);
  }

  if (state.seedModeId === 'fixed') {
    return createFixedSeedRandomizerPatch(state, locks);
  }

  return null;
}

function pickRandomSeedAgeStampMode() {
  return pickWeighted<SeedAgeStampMode>(
    SEED_AGE_STAMP_OPTIONS.map(({ value }) => ({
      value,
      weight: value === 'none' ? 0.5 : 0.1,
    })),
  );
}
