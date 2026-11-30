import { RANDOMIZER_CONFIG } from '../../../constants/randomizerConfig';
import type {
  SeedAgeStampMode,
  SeedAgeStampRamp,
} from '../../../constants/seedOptions';
import type {
  VolumeGridDimensions,
} from '../../../state/volume/volumeTypes';
import {
  getVisibleCenteredBandIndexRange,
} from '../../seeding/patterns/seedPatternMath';
import {
  choose,
  pickWeighted,
  rollChance,
} from '../../../utilities/randomUtils';
import { createSeedValue } from '../../seeding/seedRandom';
import {
  clampVolumeSeedRegion,
  createRandomVolumeSeedRegion,
  volumeSeedRegionDimensions,
} from '../../seeding/seedRegion';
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
  VolumeSeedRegion,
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

export type VolumeSeedRandomizerTarget = {
  patternId?: VolumeSeedPatternId;
  variant?: string;
};

type RandomizedVolumeSeedSettingsOptions = {
  ageStampMode: SeedAgeStampMode;
  ageStampRamp: SeedAgeStampRamp;
  dimensions: VolumeGridDimensions;
  inverted: boolean;
  mutationChance?: number;
  presets?: readonly VolumeSeedPreset[];
  region?: VolumeSeedRegion;
  target?: VolumeSeedRandomizerTarget;
};

type ResolvedVolumeSeedPreset = {
  parameters: SeedParameterValues;
  preset: VolumeSeedPreset;
};

export function createRandomizedVolumeSeedSettings({
  ageStampMode,
  ageStampRamp,
  dimensions,
  inverted,
  mutationChance = RANDOMIZER_CONFIG['3d'].seed.mutationChance,
  presets = VOLUME_SEED_PRESETS,
  region: preservedRegion,
  target,
}: RandomizedVolumeSeedSettingsOptions): VolumeSeedSettings {
  const resolvedPreset = chooseResolvedPreset(
    presets,
    dimensions,
    target,
  );
  const { preset } = resolvedPreset;
  const region = preservedRegion
    ? clampVolumeSeedRegion(preservedRegion, dimensions)
    : createRandomVolumeSeedRegion(dimensions);
  const regionDimensions = volumeSeedRegionDimensions(
    region,
    dimensions,
  );
  let parameters = clampVolumeSeedParameters(
    preset.patternId,
    resolveVolumeSeedPresetParameters(
      preset,
      regionDimensions,
    ),
    regionDimensions,
  );

  if (rollChance(mutationChance)) {
    parameters = mutateVolumeSeedParameters(
      preset.patternId,
      parameters,
      regionDimensions,
    );
  }
  stabilizeVolumeSeedParameters(
    preset.patternId,
    parameters,
    regionDimensions,
  );

  return {
    ageStampMode,
    ageStampRamp,
    inverted,
    parameters: clampVolumeSeedParameters(
      preset.patternId,
      parameters,
      regionDimensions,
    ),
    patternId: preset.patternId,
    region,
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

  const eligiblePresets = candidates.length > 0
    ? candidates
    : patternCandidates.length > 0
      ? patternCandidates
      : resolvedPresets;

  // Weight each preset after target/variant fallback, preserving catalog-size bias.
  return pickWeighted(eligiblePresets.map((value) => ({
    value,
    weight: RANDOMIZER_CONFIG['3d'].seed.presetWeightByPattern[value.preset.patternId],
  })));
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
      mutateShape(nextParameters);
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
      setSeedNumber(
        parameters,
        'density',
        Math.max(1, density),
      );
    },
    () => {
      const scale = seedNumberValue(parameters, 'scale');

      setSeedNumber(
        parameters,
        'scale',
        scale <= 1 ? 2 : jitterSeedByRatio(scale, 0.3),
      );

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
        minVolumeSide(dimensions),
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

function mutateShape(parameters: SeedParameterValues) {
  const actions = [
    () => setSeedNumber(
      parameters,
      'thickness',
      jitterPositiveSeedInteger(
        seedNumberValue(parameters, 'thickness'),
        0.4,
      ),
    ),
    () => setSeedNumber(
      parameters,
      'gap',
      jitterSeedByRatio(
        seedNumberValue(parameters, 'gap'),
        0.25,
      ),
    ),
  ];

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

function stabilizeVolumeSeedParameters(
  patternId: VolumeSeedPatternId,
  parameters: SeedParameterValues,
  dimensions: VolumeGridDimensions,
) {
  if (patternId === 'noise') {
    const scale = seedNumberValue(parameters, 'scale');

    if (scale > 1) {
      // Larger smooth-noise scales expose fewer independent samples inside a
      // bounded volume, so keep randomized rolls from becoming empty.
      const minimumDensity = Math.min(
        30,
        Math.ceil(
          10
          + 30 * scale / minVolumeSide(dimensions),
        ),
      );

      setSeedNumber(
        parameters,
        'density',
        Math.max(
          minimumDensity,
          seedNumberValue(parameters, 'density'),
        ),
      );
    }
    return;
  }

  if (patternId !== 'plane-bands') {
    return;
  }

  const direction = String(parameters.direction ?? 'diagonal');
  const halfWidth = (dimensions.width - 1) * 0.5;
  const halfHeight = (dimensions.height - 1) * 0.5;
  const halfDepth = (dimensions.depth - 1) * 0.5;
  const extent = direction === 'horizontal'
    ? halfHeight
    : direction === 'vertical'
      ? halfWidth
      : direction === 'depth'
        ? halfDepth
        : halfWidth + halfHeight + halfDepth;
  const offset = seedNumberValue(parameters, 'offset');
  const thickness = Math.max(
    1,
    seedNumberValue(parameters, 'thickness'),
  );
  const period = Math.max(
    1,
    seedNumberValue(parameters, 'spacing') + thickness,
  );

  if (!getVisibleCenteredBandIndexRange(
    -extent + offset,
    extent + offset,
    period,
    thickness,
  )) {
    setSeedNumber(parameters, 'offset', 0);
  }
}
