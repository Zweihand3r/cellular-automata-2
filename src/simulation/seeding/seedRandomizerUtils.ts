import {
  choose,
  randomFloat,
  randomInteger,
  rollChance,
} from '../../utilities/randomUtils';
import type { SeedParameterValues } from './seedTypes';

export function runSeedMutationActions(
  actions: Array<() => void>,
) {
  const firstAction = choose(actions);
  firstAction();

  if (actions.length > 1 && rollChance(0.3)) {
    const remainingActions = actions.filter(
      (action) => action !== firstAction,
    );
    choose(remainingActions)();
  }
}

export function varyCoupledSeedParameters(
  parameters: SeedParameterValues,
  parameterIds: readonly string[],
  ratio: number,
) {
  const values = parameterIds.map(
    (parameterId) => seedNumberValue(parameters, parameterId),
  );

  if (values.every((value) => value === values[0])) {
    const nextValue = jitterPositiveSeedInteger(values[0] ?? 0, ratio);

    parameterIds.forEach((parameterId) => (
      setSeedNumber(parameters, parameterId, nextValue)
    ));
    return;
  }

  scaleSeedParameters(parameters, parameterIds, ratio);
}

export function scaleSeedParameters(
  parameters: SeedParameterValues,
  parameterIds: readonly string[],
  ratio: number,
) {
  const factor = randomFloat(1 - ratio, 1 + ratio);
  const currentValues = parameterIds.map(
    (parameterId) => seedNumberValue(parameters, parameterId),
  );
  const nextValues = currentValues.map(
    (value) => Math.round(value * factor),
  );

  if (nextValues.every(
    (value, index) => value === currentValues[index],
  )) {
    const direction = factor < 1 ? -1 : 1;

    currentValues.forEach((value, index) => {
      nextValues[index] =
        value <= 1 && direction < 0
          ? value + 1
          : value + direction;
    });
  }

  parameterIds.forEach((parameterId, index) => (
    setSeedNumber(parameters, parameterId, nextValues[index] ?? 0)
  ));
}

export function jitterSeedByRatio(value: number, ratio: number) {
  return jitterPositiveSeedInteger(value, ratio);
}

export function jitterPositiveSeedInteger(
  value: number,
  ratio: number,
) {
  const amount = Math.max(1, Math.round(Math.abs(value) * ratio));

  return value <= 1
    ? value + randomInteger(1, amount)
    : jitterSeedInteger(value, amount);
}

export function jitterSeedInteger(value: number, amount: number) {
  const magnitude = randomInteger(
    1,
    Math.max(1, Math.round(amount)),
  );

  return value + (rollChance(0.5) ? magnitude : -magnitude);
}

export function setSeedNumber(
  parameters: SeedParameterValues,
  id: string,
  value: number,
) {
  parameters[id] = Math.round(value);
}

export function seedNumberValue(
  parameters: SeedParameterValues,
  id: string,
) {
  return Number(parameters[id] ?? 0);
}
