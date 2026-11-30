import {
  DEFAULT_SEED_AGE_STAMP_MODE,
  DEFAULT_SEED_AGE_STAMP_RAMP,
  type SeedAgeStampMode,
} from '../../constants/seedOptions';
import type { GridMetrics } from '../engine/engineTypes';
import { contoursPattern } from './patterns/contoursPattern';
import { latticePattern } from './patterns/latticePattern';
import { linesPattern } from './patterns/linesPattern';
import { noisePattern } from './patterns/noisePattern';
import type { SeedPatternModule } from './patterns/seedPatternModule';
import { shapePattern } from './patterns/shapePattern';
import { spokesPattern } from './patterns/spokesPattern';
import {
  clampSeedParameterValues,
  getDefaultSeedParameterValues,
} from './seedParameters';
import { seedAgeStampUsesSeedValue } from './seedAgeStamp';
import { INITIAL_SEED_REGION } from './seedRegion';
import type {
  SeedCellContext,
  SeedParameter,
  SeedParameterValues,
  SeedPatternId,
} from './seedTypes';

const SEED_PATTERN_MODULES: SeedPatternModule[] = [
  noisePattern,
  linesPattern,
  latticePattern,
  shapePattern,
  spokesPattern,
  contoursPattern,
];
const SEED_PATTERN_MODULES_BY_ID = Object.fromEntries(
  SEED_PATTERN_MODULES.map((patternModule) => [
    patternModule.definition.id,
    patternModule,
  ]),
) as Record<SeedPatternId, SeedPatternModule>;

export const DEFAULT_SEED_SETTINGS = {
  ageStampMode: DEFAULT_SEED_AGE_STAMP_MODE,
  ageStampRamp: DEFAULT_SEED_AGE_STAMP_RAMP,
  inverted: false,
  patternId: 'noise' as SeedPatternId,
  region: INITIAL_SEED_REGION,
  seedValue: 'origin',
  parameters: {
    density: 34,
    scale: 1,
  },
};

export const SEED_PATTERNS = SEED_PATTERN_MODULES.map(
  (patternModule) => patternModule.definition,
);

export function getSeedPattern(patternId: SeedPatternId | string) {
  return getSeedPatternModule(patternId).definition;
}

// Whether the seed value changes the pattern: always for stochastic patterns,
// and for Shape and Spokes once warped. Rerolls and seed-value controls
// follow it.
export function isSeedPatternStochastic(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
) {
  const patternModule = getSeedPatternModule(patternId);

  return patternModule.definition.stochastic
    || (patternModule.isStochastic?.(parameters) ?? false);
}

// Whether a new seed value changes the applied cells: a stochastic pattern
// or a Noise or Smooth noise age stamp, whose ages come from the seed value
// too. Sprout and the reroll button follow it.
export function isSeedStochastic(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  ageStampMode: SeedAgeStampMode,
) {
  return seedAgeStampUsesSeedValue(ageStampMode)
    || isSeedPatternStochastic(patternId, parameters);
}

export function getDefaultSeedParameters(patternId: SeedPatternId, gridMetrics: GridMetrics) {
  return getDefaultSeedParameterValues(
    getSeedPattern(patternId).getParameters(gridMetrics),
  );
}

export function clampSeedParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  gridMetrics: GridMetrics,
) {
  return clampSeedParameterValues(
    parameters,
    getSeedPattern(patternId).getParameters(gridMetrics),
  );
}

export function getVisibleSeedParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  controls: SeedParameter[],
) {
  return getSeedPatternModule(patternId).getVisibleParameters?.(parameters, controls) ?? controls;
}

export function evaluateSeedCell(patternId: SeedPatternId, context: SeedCellContext) {
  return getSeedPatternModule(patternId).evaluateCell(context);
}

export function evaluateSeedLineageSlot(
  patternId: SeedPatternId,
  context: SeedCellContext,
  lineageCount: number,
) {
  if (lineageCount <= 1) {
    return 0;
  }

  return getSeedPatternModule(patternId).evaluateLineageSlot(context, lineageCount);
}

function getSeedPatternModule(patternId: SeedPatternId | string) {
  return SEED_PATTERN_MODULES_BY_ID[patternId as SeedPatternId] ?? noisePattern;
}
