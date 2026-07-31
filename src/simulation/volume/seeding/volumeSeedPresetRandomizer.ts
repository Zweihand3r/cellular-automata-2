import type {
  SeedAgeStampMode,
} from '../../../constants/seedOptions';
import type {
  VolumeGridDimensions,
} from '../../../state/volume/volumeTypes';
import {
  choose,
  randomFloat,
  rollChance,
} from '../../../utilities/randomUtils';
import { createSeedValue } from '../../seeding/seedRandom';
import {
  jitterPositiveSeedInteger,
  jitterSeedByRatio,
  jitterSeedInteger,
  runSeedMutationActions,
  scaleSeedParameters,
  seedNumberValue,
  setSeedNumber,
  varyCoupledSeedParameters,
} from '../../seeding/seedRandomizerUtils';
import type {
  SeedParameterValues,
} from '../../seeding/seedTypes';
import {
  minVolumeSide,
  volumeSeedSpacingMax,
} from './volumeSeedPatternMath';
import {
  clampVolumeSeedParameters,
  getVolumeSeedPattern,
} from './volumeSeedPatterns';
import {
  resolveVolumeSeedPresetParameters,
  VOLUME_SEED_PRESETS,
} from './volumeSeedPresets';
import type {
  VolumeSeedPatternId,
  VolumeSeedPreset,
  VolumeSeedSettings,
} from './volumeSeedTypes';

const DEFAULT_MUTATION_CHANCE = 0.5;
const EQUAL_SHAPE_CHANCE = 0.5;
// Trilinear value noise concentrates near 0.5, so lower randomized densities
// can leave a 32-cubed volume empty. Manual controls keep their full range.
const MIN_RANDOMIZED_CLUSTERED_NOISE_DENSITY_PERCENT = 8;

export type VolumeSeedRandomizerTarget = {
  patternId?: VolumeSeedPatternId;
  variant?: string;
};

type RandomizedVolumeSeedSettingsOptions = {
  ageStampMode: SeedAgeStampMode;
  dimensions: VolumeGridDimensions;
  inverted: boolean;
  mutationChance?: number;
  presets?: readonly VolumeSeedPreset[];
  target?: VolumeSeedRandomizerTarget;
};

type ResolvedVolumeSeedPreset = {
  parameters: SeedParameterValues;
  preset: VolumeSeedPreset;
};

export function createRandomizedVolumeSeedSettings({
  ageStampMode,
  dimensions,
  inverted,
  mutationChance = DEFAULT_MUTATION_CHANCE,
  presets = VOLUME_SEED_PRESETS,
  target,
}: RandomizedVolumeSeedSettingsOptions): VolumeSeedSettings {
  const resolvedPreset = chooseResolvedPreset(
    presets,
    dimensions,
    target,
  );
  const { preset } = resolvedPreset;
  let parameters = resolvedPreset.parameters;

  if (
    preset.id !== 'volume-bounds-shell'
    && rollChance(mutationChance)
  ) {
    parameters = mutateVolumeSeedParameters(
      preset.patternId,
      parameters,
      dimensions,
    );
  }

  if (
    preset.patternId === 'shape'
    && preset.id !== 'volume-bounds-shell'
  ) {
    parameters = applyRandomShapeProportions(
      parameters,
      dimensions,
    );
  }

  return {
    ageStampMode,
    inverted,
    parameters: clampVolumeSeedParameters(
      preset.patternId,
      parameters,
      dimensions,
    ),
    patternId: preset.patternId,
    seedValue: preset.seedValue ?? createSeedValue(),
  };
}

function chooseResolvedPreset(
  presets: readonly VolumeSeedPreset[],
  dimensions: VolumeGridDimensions,
  target?: VolumeSeedRandomizerTarget,
): ResolvedVolumeSeedPreset {
  const sourcePresets = presets.length > 0
    ? presets
    : VOLUME_SEED_PRESETS;
  const resolvedPresets = sourcePresets.map(
    (preset) => resolvePreset(preset, dimensions),
  );
  const patternCandidates = resolvedPresets.filter(
    ({ preset }) => (
      target?.patternId === undefined
      || preset.patternId === target.patternId
    ),
  );
  const candidates = patternCandidates
    .filter(
      ({ preset, parameters }) => matchesVariant(
        preset,
        parameters,
        target?.variant,
      ),
    );

  return candidates.length > 0
    ? choose(candidates)
    : patternCandidates.length > 0
      ? choose(patternCandidates)
      : choose(resolvedPresets);
}

function resolvePreset(
  preset: VolumeSeedPreset,
  dimensions: VolumeGridDimensions,
): ResolvedVolumeSeedPreset {
  return {
    parameters: clampVolumeSeedParameters(
      preset.patternId,
      resolveVolumeSeedPresetParameters(preset, dimensions),
      dimensions,
    ),
    preset,
  };
}

function matchesVariant(
  preset: VolumeSeedPreset,
  parameters: SeedParameterValues,
  variant?: string,
) {
  if (variant === undefined) {
    return true;
  }

  const variantParameterId = getVolumeSeedPattern(
    preset.patternId,
  ).variantParameterId;

  return (
    variantParameterId !== undefined
    && String(parameters[variantParameterId]) === variant
  );
}

function mutateVolumeSeedParameters(
  patternId: VolumeSeedPatternId,
  parameters: SeedParameterValues,
  dimensions: VolumeGridDimensions,
) {
  const nextParameters = { ...parameters };

  switch (patternId) {
    case 'noise':
      mutateNoise(nextParameters);
      break;
    case 'plane-bands':
      mutatePlanes(nextParameters, dimensions);
      break;
    case 'lattice':
      mutateLattice(nextParameters, dimensions);
      break;
    case 'shape':
      mutateShape(nextParameters, dimensions);
      break;
  }

  return nextParameters;
}

function mutateNoise(parameters: SeedParameterValues) {
  runSeedMutationActions([
    () => {
      const density = jitterSeedInteger(
        seedNumberValue(parameters, 'density'),
        8,
      );
      const minimumDensity =
        seedNumberValue(parameters, 'scale') > 1
          ? MIN_RANDOMIZED_CLUSTERED_NOISE_DENSITY_PERCENT
          : 1;

      setSeedNumber(
        parameters,
        'density',
        Math.max(minimumDensity, density),
      );
    },
    () => {
      const scale = seedNumberValue(parameters, 'scale');

      setSeedNumber(
        parameters,
        'scale',
        scale <= 1 ? 2 : jitterSeedByRatio(scale, 0.3),
      );

      if (scale <= 1) {
        setSeedNumber(
          parameters,
          'density',
          Math.max(
            MIN_RANDOMIZED_CLUSTERED_NOISE_DENSITY_PERCENT,
            seedNumberValue(parameters, 'density'),
          ),
        );
      }
    },
  ]);
}

function mutatePlanes(
  parameters: SeedParameterValues,
  dimensions: VolumeGridDimensions,
) {
  const spacing = seedNumberValue(parameters, 'spacing');
  const thickness = seedNumberValue(parameters, 'thickness');
  const offsetSpan = Math.max(
    1,
    Math.floor(
      Math.min(
        maxVolumeSide(dimensions),
        spacing + thickness,
      ) / 2,
    ),
  );
  const actions = [
    () => setSeedNumber(
      parameters,
      'thickness',
      jitterPositiveSeedInteger(
        seedNumberValue(parameters, 'thickness'),
        0.35,
      ),
    ),
    () => setSeedNumber(
      parameters,
      'offset',
      jitterSeedInteger(
        seedNumberValue(parameters, 'offset'),
        offsetSpan,
      ),
    ),
  ];

  if (spacing < volumeSeedSpacingMax(dimensions)) {
    actions.push(() => setSeedNumber(
      parameters,
      'spacing',
      jitterSeedByRatio(
        seedNumberValue(parameters, 'spacing'),
        0.25,
      ),
    ));
  }

  runSeedMutationActions(actions);
}

function mutateLattice(
  parameters: SeedParameterValues,
  dimensions: VolumeGridDimensions,
) {
  if (parameters.pattern === 'checkered') {
    runSeedMutationActions([
      () => varyCoupledSeedParameters(
        parameters,
        ['cellWidth', 'cellHeight', 'cellDepth'],
        0.25,
      ),
    ]);
    return;
  }

  const spacingIds = [
    'xSpacing',
    'ySpacing',
    'zSpacing',
  ] as const;
  const thicknessIds = [
    'xThickness',
    'yThickness',
    'zThickness',
  ] as const;
  const isBlockMesh =
    seedNumberValue(parameters, 'xSpacing')
      === seedNumberValue(parameters, 'xThickness')
    && seedNumberValue(parameters, 'ySpacing')
      === seedNumberValue(parameters, 'yThickness')
    && seedNumberValue(parameters, 'zSpacing')
      === seedNumberValue(parameters, 'zThickness');
  const offsetSpan = Math.max(
    1,
    Math.floor(minVolumeSide(dimensions) * 0.12),
  );

  if (isBlockMesh) {
    runSeedMutationActions([
      () => scaleSeedParameters(
        parameters,
        [...spacingIds, ...thicknessIds],
        0.25,
      ),
      () => mutateOneAxisOffset(parameters, offsetSpan),
    ]);
    return;
  }

  runSeedMutationActions([
    () => varyCoupledSeedParameters(
      parameters,
      spacingIds,
      0.25,
    ),
    () => varyCoupledSeedParameters(
      parameters,
      thicknessIds,
      0.35,
    ),
    () => mutateOneAxisOffset(parameters, offsetSpan),
  ]);
}

function mutateShape(
  parameters: SeedParameterValues,
  dimensions: VolumeGridDimensions,
) {
  const gapMax = shapeGapMax(dimensions);
  const thickness = seedNumberValue(parameters, 'thickness');
  const gap = seedNumberValue(parameters, 'gap');
  const offsetSpan = Math.max(
    1,
    Math.floor(minVolumeSide(dimensions) * 0.12),
  );
  const actions = [
    () => scaleSeedParameters(
      parameters,
      ['width', 'height', 'depth'],
      0.2,
    ),
    () => mutateOneAxisOffset(parameters, offsetSpan),
  ];

  if (gap < gapMax) {
    actions.push(() => setSeedNumber(
      parameters,
      'gap',
      jitterSeedByRatio(
        seedNumberValue(parameters, 'gap'),
        0.25,
      ),
    ));
  } else if (thickness < gapMax) {
    actions.push(() => setSeedNumber(
      parameters,
      'thickness',
      jitterPositiveSeedInteger(
        seedNumberValue(parameters, 'thickness'),
        0.4,
      ),
    ));
  }

  runSeedMutationActions(actions);
}

function mutateOneAxisOffset(
  parameters: SeedParameterValues,
  offsetSpan: number,
) {
  const parameterId = choose([
    'xOffset',
    'yOffset',
    'zOffset',
  ]);

  setSeedNumber(
    parameters,
    parameterId,
    jitterSeedInteger(
      seedNumberValue(parameters, parameterId),
      offsetSpan,
    ),
  );
}

function applyRandomShapeProportions(
  parameters: SeedParameterValues,
  dimensions: VolumeGridDimensions,
) {
  const nextParameters = { ...parameters };
  const dimensionIds = ['width', 'height', 'depth'] as const;
  const dimensionValues = dimensionIds.map(
    (dimensionId) => Math.max(
      2,
      Math.round(seedNumberValue(parameters, dimensionId)),
    ),
  );

  if (rollChance(EQUAL_SHAPE_CHANCE)) {
    const size = Math.min(
      minVolumeSide(dimensions),
      Math.max(
        2,
        Math.round(
          Math.cbrt(
            dimensionValues.reduce(
              (product, value) => product * value,
              1,
            ),
          ),
        ),
      ),
    );

    dimensionIds.forEach((dimensionId) => {
      nextParameters[dimensionId] = size;
    });
    return nextParameters;
  }

  if (
    !dimensionValues.every(
      (value) => value === dimensionValues[0],
    )
  ) {
    return nextParameters;
  }

  const size = dimensionValues[0] ?? 2;
  const reducedSize = Math.max(
    2,
    Math.round(size * randomFloat(0.6, 0.85)),
  );
  const reducedDimensionId = choose(dimensionIds);

  if (reducedSize !== size) {
    nextParameters[reducedDimensionId] = reducedSize;
    return nextParameters;
  }

  const expandableDimensionIds = dimensionIds.filter(
    (dimensionId) => (
      size < dimensions[dimensionId]
    ),
  );

  if (expandableDimensionIds.length > 0) {
    nextParameters[choose(expandableDimensionIds)] = size + 1;
  }

  return nextParameters;
}

function maxVolumeSide(dimensions: VolumeGridDimensions) {
  return Math.max(
    1,
    dimensions.width,
    dimensions.height,
    dimensions.depth,
  );
}

function shapeGapMax(dimensions: VolumeGridDimensions) {
  return Math.max(
    1,
    Math.floor(minVolumeSide(dimensions) / 2),
  );
}
