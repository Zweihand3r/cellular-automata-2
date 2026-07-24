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
  if (state.seedModeId === 'image' && locks.seedMode) {
    return { seedApplyToken: state.seedApplyToken + 1 };
  }

  const seedSettings = createRandomizedSeedSettings({
    ageStampMode: resolveRandomSeedAgeStampMode(state, locks),
    gridMetrics: state.gridMetrics,
    inverted: state.seedInverted,
    target: resolveSeedRandomizerTarget(state, locks),
  });

  return {
    seedApplyToken: state.seedApplyToken + 1,
    ...createSeedStatePatch(seedSettings),
  };
}

export function createLockedSeedPatch(
  state: InstrumentState,
  seedLockBehavior: SeedLockBehavior,
): Partial<InstrumentState> {
  return seedLockBehavior === 'reapply'
    ? { seedApplyToken: state.seedApplyToken + 1 }
    : {};
}

export function createStructuredSeedPatch(
  state: InstrumentState,
  locks: RandomizerLocks,
): Partial<InstrumentState> {
  if (state.seedModeId === 'image' && locks.seedMode) {
    return { seedApplyToken: state.seedApplyToken + 1 };
  }

  const structuredPresetIds = new Set([
    'canvas-border',
    'horizontal-bars',
    'nested-boxes',
    'single-horizontal',
    'single-vertical',
    'square-frame',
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
    presets: target ? SEED_PRESETS : structuredPresets,
    target,
  });

  return {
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
    seedParameters: settings.parameters,
    seedValue: settings.seedValue,
  };
}

function pickRandomSeedAgeStampMode() {
  return pickWeighted<SeedAgeStampMode>(
    SEED_AGE_STAMP_OPTIONS.map(({ value }) => ({
      value,
      weight: value === 'none' ? 0.5 : 0.1,
    })),
  );
}
