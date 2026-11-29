import { RANDOMIZER_CONFIG } from '../../constants/randomizerConfig';
import type { SeedAgeStampMode } from '../../constants/seedOptions';
import { pickWeighted, rollChance } from '../../utilities/randomUtils';
import type { GridMetrics } from '../engine/engineTypes';
import {
  getVisibleCenteredBandIndexRange,
} from './patterns/seedPatternMath';
import { clampSeedParameters, getSeedPattern } from './seedPatterns';
import {
  resolveSeedPresetParameters,
  SEED_PRESETS,
} from './seedPresets';
import { createSeedValue } from './seedRandom';
import {
  clampSeedRegion,
  createRandomSeedRegion,
  createSeedRegionGridMetrics,
} from './seedRegion';
import type {
  SeedParameterValues,
  SeedPatternId,
  SeedPreset,
  SeedRegion,
  SeedSettings,
} from './seedTypes';
import {
  jitterPositiveSeedInteger as jitterPositiveInteger,
  jitterSeedByRatio as jitterByRatio,
  jitterSeedInteger as jitterInteger,
  runSeedMutationActions as runMutationActions,
  scaleSeedParameters as scaleParameters,
  seedNumberValue as numberValue,
  setSeedNumber as setNumber,
  varyCoupledSeedParameters,
} from './seedRandomizerUtils';

export type SeedRandomizerTarget = {
  patternId?: SeedPatternId;
  variant?: string;
};

type RandomizedSeedSettingsOptions = {
  ageStampMode: SeedAgeStampMode;
  gridMetrics: GridMetrics;
  inverted: boolean;
  mutationChance?: number;
  presets?: readonly SeedPreset[];
  region?: SeedRegion;
  target?: SeedRandomizerTarget;
};

type ResolvedSeedPreset = {
  parameters: SeedParameterValues;
  preset: SeedPreset;
};

export function createRandomizedSeedSettings({
  ageStampMode,
  gridMetrics,
  inverted,
  mutationChance = RANDOMIZER_CONFIG['2d'].seed.mutationChance,
  presets = SEED_PRESETS,
  region: preservedRegion,
  target,
}: RandomizedSeedSettingsOptions): SeedSettings {
  const resolvedPreset = chooseResolvedPreset(presets, gridMetrics, target);
  const { preset } = resolvedPreset;
  const region = preservedRegion
    ? clampSeedRegion(preservedRegion, gridMetrics)
    : createRandomSeedRegion(gridMetrics);
  const regionGrid = createSeedRegionGridMetrics(
    region,
    gridMetrics,
  );
  let parameters = clampSeedParameters(
    preset.patternId,
    resolveSeedPresetParameters(preset, regionGrid),
    regionGrid,
  );

  if (rollChance(mutationChance)) {
    parameters = mutateSeedParameters(
      preset.patternId,
      parameters,
      regionGrid,
    );
  }
  stabilizeSeedParameters(
    preset.patternId,
    parameters,
    regionGrid,
  );

  return {
    ageStampMode,
    inverted,
    patternId: preset.patternId,
    region,
    seedValue: preset.seedValue ?? createSeedValue(),
    parameters: clampSeedParameters(
      preset.patternId,
      parameters,
      regionGrid,
    ),
  };
}

function chooseResolvedPreset(
  presets: readonly SeedPreset[],
  gridMetrics: GridMetrics,
  target?: SeedRandomizerTarget,
): ResolvedSeedPreset {
  const offeredPresets = presets.length > 0 ? presets : SEED_PRESETS;
  // Menu-only presets (the warped shapes) never roll until a focus adopts
  // them; a pool of nothing else still rolls them rather than fail.
  const rollablePresets = offeredPresets.filter((preset) => !preset.menuOnly);
  const sourcePresets = rollablePresets.length > 0 ? rollablePresets : offeredPresets;
  const resolvedPresets = sourcePresets.map(
    (preset) => resolvePreset(preset, gridMetrics),
  );
  const patternCandidates = resolvedPresets
    .filter(({ preset }) => (
      target?.patternId === undefined
      || preset.patternId === target.patternId
    ));
  const candidates = patternCandidates.filter(
    ({ preset, parameters }) => (
      matchesVariant(preset, parameters, target?.variant)
    ),
  );

  const eligiblePresets = candidates.length > 0
    ? candidates
    : patternCandidates.length > 0
      ? patternCandidates
      : resolvedPresets;

  // Weight each preset after target/variant fallback, preserving catalog-size
  // bias. A pool narrowed to the targeted family alone weighs its presets
  // evenly (a family weight could not change the pick there), so a family
  // kept out of free rolls with weight 0 (Contours) still rolls under a Mode
  // lock.
  const targetedFamily = target?.patternId !== undefined
    && eligiblePresets.every(({ preset }) => preset.patternId === target.patternId);

  return pickWeighted(eligiblePresets.map((value) => ({
    value,
    weight: targetedFamily
      ? 1
      : RANDOMIZER_CONFIG['2d'].seed.presetWeightByPattern[value.preset.patternId],
  })));
}

function resolvePreset(
  preset: SeedPreset,
  gridMetrics: GridMetrics,
): ResolvedSeedPreset {
  return {
    preset,
    parameters: clampSeedParameters(
      preset.patternId,
      resolveSeedPresetParameters(preset, gridMetrics),
      gridMetrics,
    ),
  };
}

function matchesVariant(
  preset: SeedPreset,
  parameters: SeedParameterValues,
  variant?: string,
) {
  if (variant === undefined) {
    return true;
  }

  const variantParameterId = getSeedPattern(preset.patternId).variantParameterId;

  return variantParameterId !== undefined && String(parameters[variantParameterId]) === variant;
}

function mutateSeedParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  gridMetrics: GridMetrics,
) {
  const nextParameters = { ...parameters };

  switch (patternId) {
    case 'noise':
      mutateNoise(nextParameters);
      break;
    case 'lines':
      mutateLines(nextParameters, gridMetrics);
      break;
    case 'lattice':
      mutateLattice(nextParameters, gridMetrics);
      break;
    case 'shape':
      mutateShape(nextParameters);
      break;
    case 'spokes':
      mutateSpokes(nextParameters);
      break;
    case 'contours':
      mutateContours(nextParameters);
      break;
  }

  return nextParameters;
}

function mutateSpokes(parameters: SeedParameterValues) {
  runMutationActions([
    () => setNumber(parameters, 'count', jitterInteger(numberValue(parameters, 'count'), 2)),
    () => {
      if (parameters.widthMode === 'proportional') {
        setNumber(parameters, 'coverage', jitterInteger(numberValue(parameters, 'coverage'), 10));
      } else {
        setNumber(parameters, 'thickness', jitterPositiveInteger(numberValue(parameters, 'thickness'), 0.4));
      }
    },
    () => setNumber(parameters, 'rotation', jitterInteger(numberValue(parameters, 'rotation'), 30)),
    () => {
      const twist = numberValue(parameters, 'twist');

      parameters.twist = twist === 0 ? 0 : twist + (Math.random() < 0.5 ? -0.5 : 0.5);
    },
  ]);
}

function mutateContours(parameters: SeedParameterValues) {
  runMutationActions([
    () => setNumber(parameters, 'scale', jitterByRatio(numberValue(parameters, 'scale'), 0.25)),
    () => setNumber(parameters, 'levels', jitterInteger(numberValue(parameters, 'levels'), 2)),
    () => setNumber(parameters, 'width', jitterInteger(numberValue(parameters, 'width'), 6)),
  ]);
}

function mutateNoise(parameters: SeedParameterValues) {
  const actions = [
    () => setNumber(parameters, 'density', jitterInteger(numberValue(parameters, 'density'), 8)),
    () => {
      const scale = numberValue(parameters, 'scale');
      setNumber(parameters, 'scale', scale <= 1 ? 2 : jitterByRatio(scale, 0.3));
    },
  ];

  runMutationActions(actions);
}

function mutateLines(parameters: SeedParameterValues, gridMetrics: GridMetrics) {
  const direction = String(parameters.direction ?? 'vertical');

  if (direction === 'wrapped') {
    runMutationActions([
      () => setNumber(
        parameters,
        'lineLength',
        jitterByRatio(numberValue(parameters, 'lineLength'), 0.25),
      ),
      () => setNumber(parameters, 'gap', jitterByRatio(numberValue(parameters, 'gap'), 0.25)),
      () => setNumber(
        parameters,
        'thickness',
        jitterPositiveInteger(numberValue(parameters, 'thickness'), 0.4),
      ),
    ]);
    return;
  }

  const spacing = numberValue(parameters, 'spacing');
  const thickness = numberValue(parameters, 'thickness');
  const offsetSpan = Math.max(
    1,
    Math.floor(Math.min(minGridSide(gridMetrics), spacing + thickness) / 2),
  );
  const actions = [
    () => setNumber(
      parameters,
      'thickness',
      jitterPositiveInteger(numberValue(parameters, 'thickness'), 0.35),
    ),
    () => setNumber(
      parameters,
      'offset',
      jitterInteger(numberValue(parameters, 'offset'), offsetSpan),
    ),
  ];

  if (spacing < lineSpacingMax(gridMetrics)) {
    actions.push(() => setNumber(
      parameters,
      'spacing',
      jitterByRatio(numberValue(parameters, 'spacing'), 0.25),
    ));
  }

  runMutationActions(actions);
}

function mutateLattice(parameters: SeedParameterValues, gridMetrics: GridMetrics) {
  if (parameters.pattern === 'checkered') {
    runMutationActions([
      () => varyCoupledSeedParameters(
        parameters,
        ['cellWidth', 'cellHeight'],
        0.25,
      ),
    ]);
    return;
  }

  const isBlockMesh =
    numberValue(parameters, 'xSpacing') === numberValue(parameters, 'xThickness') &&
    numberValue(parameters, 'ySpacing') === numberValue(parameters, 'yThickness');
  const offsetSpan = Math.max(1, Math.floor(minGridSide(gridMetrics) * 0.12));

  if (isBlockMesh) {
    runMutationActions([
      () => scaleParameters(
        parameters,
        ['xSpacing', 'ySpacing', 'xThickness', 'yThickness'],
        0.25,
      ),
      () => {
        const parameterId = rollChance(0.5) ? 'xOffset' : 'yOffset';
        setNumber(
          parameters,
          parameterId,
          jitterInteger(numberValue(parameters, parameterId), offsetSpan),
        );
      },
    ]);
    return;
  }

  runMutationActions([
    () => varyCoupledSeedParameters(
      parameters,
      ['xSpacing', 'ySpacing'],
      0.25,
    ),
    () => varyCoupledSeedParameters(
      parameters,
      ['xThickness', 'yThickness'],
      0.35,
    ),
    () => {
      const parameterId = rollChance(0.5) ? 'xOffset' : 'yOffset';
      setNumber(
        parameters,
        parameterId,
        jitterInteger(numberValue(parameters, parameterId), offsetSpan),
      );
    },
  ]);
}

function mutateShape(parameters: SeedParameterValues) {
  const actions = [
    () => setNumber(
      parameters,
      'thickness',
      jitterPositiveInteger(
        numberValue(parameters, 'thickness'),
        0.4,
      ),
    ),
    () => setNumber(
      parameters,
      'gap',
      jitterByRatio(numberValue(parameters, 'gap'), 0.25),
    ),
  ];

  runMutationActions(actions);
}

function minGridSide(grid: GridMetrics) {
  return Math.max(1, Math.min(grid.columns, grid.rows));
}

function lineSpacingMax(grid: GridMetrics) {
  return Math.max(1, grid.columns + grid.rows);
}

function stabilizeSeedParameters(
  patternId: SeedPatternId,
  parameters: SeedParameterValues,
  grid: GridMetrics,
) {
  if (patternId === 'noise') {
    const scale = numberValue(parameters, 'scale');
    // Larger smooth-noise scales expose fewer independent samples inside a
    // bounded area, so keep randomized rolls from collapsing to an empty mask.
    const minimumDensity = Math.min(
      30,
      Math.ceil(8 + 20 * scale / minGridSide(grid)),
    );

    setNumber(
      parameters,
      'density',
      Math.max(
        minimumDensity,
        numberValue(parameters, 'density'),
      ),
    );
    return;
  }

  if (
    patternId !== 'lines'
    || parameters.direction === 'wrapped'
  ) {
    return;
  }

  const direction = String(parameters.direction ?? 'vertical');
  const halfWidth = (grid.columns - 1) * 0.5;
  const halfHeight = (grid.rows - 1) * 0.5;
  const extent = direction === 'horizontal'
    ? halfHeight
    : direction === 'diagonal'
      ? halfWidth + halfHeight
      : halfWidth;
  const offset = numberValue(parameters, 'offset');
  const thickness = Math.max(
    1,
    numberValue(parameters, 'thickness'),
  );
  const period = Math.max(
    1,
    numberValue(parameters, 'spacing') + thickness,
  );

  if (!getVisibleCenteredBandIndexRange(
    -extent + offset,
    extent + offset,
    period,
    thickness,
  )) {
    setNumber(parameters, 'offset', 0);
  }
}
