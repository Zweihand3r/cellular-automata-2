import type {
  SeedParameterValues,
} from '../../seeding/seedTypes';
import type { SeedAgeStampMode } from '../../../constants/seedOptions';
import {
  clampSeedParameterValues,
  getDefaultSeedParameterValues,
} from '../../seeding/seedParameters';
import type { VolumeGridDimensions } from '../../../state/volume/volumeTypes';
import { boxShellVolumeSeedPattern } from './patterns/boxShellVolumeSeedPattern';
import { latticeVolumeSeedPattern } from './patterns/latticeVolumeSeedPattern';
import { noiseVolumeSeedPattern } from './patterns/noiseVolumeSeedPattern';
import { planeBandsVolumeSeedPattern } from './patterns/planeBandsVolumeSeedPattern';
import { sphereVolumeSeedPattern } from './patterns/sphereVolumeSeedPattern';
import type {
  VolumeSeedCellContext,
  VolumeSeedPatternId,
  VolumeSeedPatternModule,
} from './volumeSeedTypes';

const VOLUME_SEED_PATTERN_ORDER = [
  'noise',
  'sphere',
  'plane-bands',
  'lattice',
  'box-shell',
] as const satisfies readonly VolumeSeedPatternId[];
const VOLUME_SEED_PATTERN_MODULES_BY_ID = {
  'box-shell': boxShellVolumeSeedPattern,
  lattice: latticeVolumeSeedPattern,
  noise: noiseVolumeSeedPattern,
  'plane-bands': planeBandsVolumeSeedPattern,
  sphere: sphereVolumeSeedPattern,
} satisfies Record<VolumeSeedPatternId, VolumeSeedPatternModule>;
const VOLUME_SEED_PATTERN_MODULES = VOLUME_SEED_PATTERN_ORDER.map(
  (patternId) => VOLUME_SEED_PATTERN_MODULES_BY_ID[patternId],
);

export const DEFAULT_VOLUME_SEED_PATTERN_ID: VolumeSeedPatternId =
  'noise';
export const VOLUME_SEED_PATTERNS = VOLUME_SEED_PATTERN_MODULES.map(
  (patternModule) => patternModule.definition,
);
export const VOLUME_SEED_PATTERN_OPTIONS = VOLUME_SEED_PATTERNS.map(
  (pattern) => ({
    label: pattern.name,
    value: pattern.id,
  }),
);

export function getVolumeSeedPattern(
  patternId: VolumeSeedPatternId | string,
) {
  return getVolumeSeedPatternModule(patternId).definition;
}

export function isVolumeSeedStochastic(
  patternId: VolumeSeedPatternId,
  ageStampMode: SeedAgeStampMode,
) {
  return (
    getVolumeSeedPattern(patternId).stochastic
    || ageStampMode === 'random'
  );
}

export function getDefaultVolumeSeedParameters(
  patternId: VolumeSeedPatternId,
  dimensions: VolumeGridDimensions,
) {
  return getDefaultSeedParameterValues(
    getVolumeSeedPattern(patternId).getParameters(dimensions),
  );
}

export function clampVolumeSeedParameters(
  patternId: VolumeSeedPatternId,
  parameters: SeedParameterValues,
  dimensions: VolumeGridDimensions,
) {
  return clampSeedParameterValues(
    parameters,
    getVolumeSeedPattern(patternId).getParameters(dimensions),
  );
}

export function evaluateVolumeSeedCell(
  patternId: VolumeSeedPatternId,
  context: VolumeSeedCellContext,
) {
  return getVolumeSeedPatternModule(patternId).evaluateCell(context);
}

export function evaluateVolumeSeedLineageSlot(
  patternId: VolumeSeedPatternId,
  context: VolumeSeedCellContext,
  lineageCount: number,
) {
  if (lineageCount <= 1) {
    return 0;
  }

  return getVolumeSeedPatternModule(patternId)
    .evaluateLineageSlot(context, lineageCount);
}

function getVolumeSeedPatternModule(
  patternId: VolumeSeedPatternId | string,
) {
  return VOLUME_SEED_PATTERN_MODULES_BY_ID[
    patternId as VolumeSeedPatternId
  ] ?? noiseVolumeSeedPattern;
}
