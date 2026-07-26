import type {
  SeedParameter,
  SeedParameterValues,
} from './seedTypes';

export function getDefaultSeedParameterValues(
  controls: readonly SeedParameter[],
) {
  return clampSeedParameterValues(
    Object.fromEntries(
      controls.map((control) => [
        control.id,
        control.defaultValue,
      ]),
    ),
    controls,
  );
}

export function clampSeedParameterValues(
  values: SeedParameterValues,
  controls: readonly SeedParameter[],
) {
  const clampedValues: SeedParameterValues = {};

  for (const control of controls) {
    const value = values[control.id] ?? control.defaultValue;

    if (control.type === 'select') {
      clampedValues[control.id] = control.options.some(
        (option) => option.value === value,
      )
        ? value
        : control.defaultValue;
      continue;
    }

    const numericValue = Number(value);
    const safeValue = Number.isFinite(numericValue)
      ? numericValue
      : control.defaultValue;
    const clampedValue = Math.min(
      control.max,
      Math.max(control.min, safeValue),
    );
    const step = control.step ?? 1;

    clampedValues[control.id] =
      Math.round(clampedValue / step) * step;
  }

  return clampedValues;
}
