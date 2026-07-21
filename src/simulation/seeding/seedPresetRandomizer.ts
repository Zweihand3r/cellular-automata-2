import type { SeedAgeStampMode } from '../../constants/seedOptions';
import { choose, randomFloat, randomInteger, rollChance } from '../../utilities/randomUtils';
import type { GridMetrics } from '../engine/engineTypes';
import { clampSeedParameters, getSeedPattern } from './seedPatterns';
import { resolveSeedPresetParameters, SEED_PRESETS } from './seedPresets';
import { createSeedValue } from './seedRandom';
import type {
  SeedParameterValues,
  SeedPatternId,
  SeedPreset,
  SeedSettings,
} from './seedTypes';

const DEFAULT_MUTATION_CHANCE = 0.5;
const EQUAL_SHAPE_CHANCE = 0.5;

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
  mutationChance = DEFAULT_MUTATION_CHANCE,
  presets = SEED_PRESETS,
  target,
}: RandomizedSeedSettingsOptions): SeedSettings {
  const resolvedPreset = chooseResolvedPreset(presets, gridMetrics, target);
  const { preset } = resolvedPreset;
  let parameters = resolvedPreset.parameters;

  if (preset.id !== 'canvas-border' && rollChance(mutationChance)) {
    parameters = mutateSeedParameters(preset.patternId, parameters, gridMetrics);
  }

  if (preset.patternId === 'shape' && preset.id !== 'canvas-border') {
    parameters = applyRandomShapeProportions(parameters, gridMetrics);
  }

  return {
    ageStampMode,
    inverted,
    patternId: preset.patternId,
    seedValue: preset.seedValue ?? createSeedValue(),
    parameters: clampSeedParameters(preset.patternId, parameters, gridMetrics),
  };
}

function chooseResolvedPreset(
  presets: readonly SeedPreset[],
  gridMetrics: GridMetrics,
  target?: SeedRandomizerTarget,
): ResolvedSeedPreset {
  const sourcePresets = presets.length > 0 ? presets : SEED_PRESETS;
  const candidates = sourcePresets
    .filter((preset) => target?.patternId === undefined || preset.patternId === target.patternId)
    .map((preset) => resolvePreset(preset, gridMetrics))
    .filter(({ preset, parameters }) => matchesVariant(preset, parameters, target?.variant));

  return candidates.length > 0
    ? choose(candidates)
    : choose(sourcePresets.map((preset) => resolvePreset(preset, gridMetrics)));
}

function resolvePreset(preset: SeedPreset, gridMetrics: GridMetrics): ResolvedSeedPreset {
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
      mutateShape(nextParameters, gridMetrics);
      break;
  }

  return nextParameters;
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
    Math.floor(Math.min(maxGridSide(gridMetrics), spacing + thickness) / 2),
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
      () => varyCoupledPair(parameters, 'cellWidth', 'cellHeight', 0.25),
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
    () => varyCoupledPair(parameters, 'xSpacing', 'ySpacing', 0.25),
    () => varyCoupledPair(parameters, 'xThickness', 'yThickness', 0.35),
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

function mutateShape(parameters: SeedParameterValues, gridMetrics: GridMetrics) {
  const gapMax = shapeGapMax(gridMetrics);
  const thickness = numberValue(parameters, 'thickness');
  const gap = numberValue(parameters, 'gap');
  const offsetSpan = Math.max(1, Math.floor(minGridSide(gridMetrics) * 0.12));
  const actions = [
    () => scaleParameters(parameters, ['width', 'height'], 0.2),
    () => {
      const parameterId = rollChance(0.5) ? 'xOffset' : 'yOffset';
      setNumber(
        parameters,
        parameterId,
        jitterInteger(numberValue(parameters, parameterId), offsetSpan),
      );
    },
  ];

  if (gap < gapMax) {
    actions.push(() => setNumber(parameters, 'gap', jitterByRatio(numberValue(parameters, 'gap'), 0.25)));
  } else if (thickness < gapMax) {
    actions.push(() => setNumber(
      parameters,
      'thickness',
      jitterPositiveInteger(numberValue(parameters, 'thickness'), 0.4),
    ));
  }

  runMutationActions(actions);
}

function applyRandomShapeProportions(
  parameters: SeedParameterValues,
  gridMetrics: GridMetrics,
) {
  const nextParameters = { ...parameters };
  const width = Math.max(2, Math.round(numberValue(parameters, 'width')));
  const height = Math.max(2, Math.round(numberValue(parameters, 'height')));

  if (rollChance(EQUAL_SHAPE_CHANCE)) {
    const size = Math.min(
      minGridSide(gridMetrics),
      Math.max(2, Math.round(Math.sqrt(width * height))),
    );

    nextParameters.width = size;
    nextParameters.height = size;
    return nextParameters;
  }

  if (width !== height) {
    return nextParameters;
  }

  const reducedSize = Math.max(2, Math.round(width * randomFloat(0.6, 0.85)));

  if (reducedSize !== width) {
    if (rollChance(0.5)) {
      nextParameters.width = reducedSize;
    } else {
      nextParameters.height = reducedSize;
    }
  } else if (gridMetrics.columns > width) {
    nextParameters.width = width + 1;
  } else if (gridMetrics.rows > height) {
    nextParameters.height = height + 1;
  }

  return nextParameters;
}

function runMutationActions(actions: Array<() => void>) {
  const firstAction = choose(actions);
  firstAction();

  if (actions.length > 1 && rollChance(0.3)) {
    const remainingActions = actions.filter((action) => action !== firstAction);
    choose(remainingActions)();
  }
}

function varyCoupledPair(
  parameters: SeedParameterValues,
  firstId: string,
  secondId: string,
  ratio: number,
) {
  const firstValue = numberValue(parameters, firstId);
  const secondValue = numberValue(parameters, secondId);

  if (firstValue === secondValue) {
    const nextValue = jitterPositiveInteger(firstValue, ratio);
    setNumber(parameters, firstId, nextValue);
    setNumber(parameters, secondId, nextValue);
    return;
  }

  scaleParameters(parameters, [firstId, secondId], ratio);
}

function scaleParameters(
  parameters: SeedParameterValues,
  parameterIds: string[],
  ratio: number,
) {
  const factor = randomFloat(1 - ratio, 1 + ratio);
  const currentValues = parameterIds.map((id) => numberValue(parameters, id));
  const nextValues = currentValues.map((value) => Math.round(value * factor));

  if (nextValues.every((value, index) => value === currentValues[index])) {
    const direction = factor < 1 ? -1 : 1;
    currentValues.forEach((value, index) => {
      nextValues[index] = value <= 1 && direction < 0 ? value + 1 : value + direction;
    });
  }

  parameterIds.forEach((id, index) => setNumber(parameters, id, nextValues[index]));
}

function jitterByRatio(value: number, ratio: number) {
  return jitterPositiveInteger(value, ratio);
}

function jitterPositiveInteger(value: number, ratio: number) {
  const amount = Math.max(1, Math.round(Math.abs(value) * ratio));

  return value <= 1
    ? value + randomInteger(1, amount)
    : jitterInteger(value, amount);
}

function jitterInteger(value: number, amount: number) {
  const magnitude = randomInteger(1, Math.max(1, Math.round(amount)));

  return value + (rollChance(0.5) ? magnitude : -magnitude);
}

function setNumber(parameters: SeedParameterValues, id: string, value: number) {
  parameters[id] = Math.round(value);
}

function numberValue(parameters: SeedParameterValues, id: string) {
  return Number(parameters[id] ?? 0);
}

function minGridSide(grid: GridMetrics) {
  return Math.max(1, Math.min(grid.columns, grid.rows));
}

function maxGridSide(grid: GridMetrics) {
  return Math.max(1, Math.max(grid.columns, grid.rows));
}

function lineSpacingMax(grid: GridMetrics) {
  return Math.max(1, grid.columns + grid.rows);
}

function shapeGapMax(grid: GridMetrics) {
  return Math.max(1, Math.floor(minGridSide(grid) / 2));
}
