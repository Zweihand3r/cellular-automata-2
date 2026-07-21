import { DEFAULT_SEED_AGE_STAMP_MODE } from '../../constants/seedOptions';
import type { GridMetrics } from '../engine/engineTypes';
import { latticePattern } from './patterns/latticePattern';
import { linesPattern } from './patterns/linesPattern';
import { noisePattern } from './patterns/noisePattern';
import type { SeedPatternModule } from './patterns/seedPatternModule';
import { shapePattern } from './patterns/shapePattern';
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
];
const SEED_PATTERN_MODULES_BY_ID = Object.fromEntries(
  SEED_PATTERN_MODULES.map((patternModule) => [
    patternModule.definition.id,
    patternModule,
  ]),
) as Record<SeedPatternId, SeedPatternModule>;

export const DEFAULT_SEED_SETTINGS = {
  ageStampMode: DEFAULT_SEED_AGE_STAMP_MODE,
  inverted: false,
  patternId: 'noise' as SeedPatternId,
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

export function getDefaultSeedParameters(patternId: SeedPatternId, gridMetrics: GridMetrics) {
  return clampSeedParameters(
    patternId,
    Object.fromEntries(
      getSeedPattern(patternId).getParameters(gridMetrics).map((parameter) => [
        parameter.id,
        parameter.defaultValue,
      ]),
    ),
    gridMetrics,
  );
}

export function clampSeedParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  gridMetrics: GridMetrics,
) {
  const nextParameters: SeedParameterValues = {};

  for (const parameter of getSeedPattern(patternId).getParameters(gridMetrics)) {
    const value = parameters[parameter.id] ?? parameter.defaultValue;

    if (parameter.type === 'select') {
      nextParameters[parameter.id] = parameter.options.some((option) => option.value === value)
        ? value
        : parameter.defaultValue;
      continue;
    }

    nextParameters[parameter.id] = clampNumberValue(Number(value), parameter);
  }

  return nextParameters;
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

function clampNumberValue(value: number, parameter: Extract<SeedParameter, { type: 'number' }>) {
  const safeValue = Number.isFinite(value) ? value : parameter.defaultValue;
  const clamped = Math.min(parameter.max, Math.max(parameter.min, safeValue));

  return Math.round(clamped / (parameter.step ?? 1)) * (parameter.step ?? 1);
}
