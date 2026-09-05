import type { AgeGradientStop } from '../constants/visualPresets';
import {
  getContrastRatio,
  parseHexColor,
} from '../utilities/colorUtils';
import { randomInteger, rollChance } from '../utilities/randomUtils';

export type ApplyReusableGradientColorsOptions = {
  preserveEndpoints?: boolean;
  preservedColors?: readonly string[];
};

export function collectReusableGradientColors(
  stops: readonly AgeGradientStop[],
  excludedColors: readonly string[] = [],
) {
  const excluded = new Set(
    excludedColors.map((color) => color.toLowerCase()),
  );
  const distinctColors = getDistinctColors(stops.map((stop) => stop.color));
  const accentColors = distinctColors.filter(
    (color) => !excluded.has(color.toLowerCase()),
  );

  return accentColors.length > 0 ? accentColors : distinctColors;
}

export function createRandomColorOrder(colors: readonly string[]) {
  if (colors.length <= 1) {
    return [...colors];
  }

  const offset = randomInteger(0, colors.length - 1);
  const rotated = [
    ...colors.slice(offset),
    ...colors.slice(0, offset),
  ];

  return rollChance(0.5) ? rotated : rotated.reverse();
}

export function sortColorsByBackgroundContrast(
  colors: readonly string[],
  backgroundColor: string,
  direction: 'ascending' | 'descending',
) {
  const background = parseHexColor(backgroundColor);
  const directionMultiplier = direction === 'ascending' ? 1 : -1;

  return [...colors].sort((left, right) => (
    getContrastRatio(parseHexColor(left), background)
    - getContrastRatio(parseHexColor(right), background)
  ) * directionMultiplier);
}

export function fitColorSequence(
  colors: readonly string[],
  count: number,
) {
  if (colors.length === 0 || count <= 0) {
    return [];
  }

  if (colors.length === 1) {
    return Array.from({ length: count }, () => colors[0]);
  }

  if (colors.length === count) {
    return [...colors];
  }

  return Array.from({ length: count }, (_, index) => {
    const progress = count === 1 ? 0 : index / (count - 1);
    const sourceIndex = Math.round(progress * (colors.length - 1));

    return colors[sourceIndex];
  });
}

export function applyReusableGradientColors(
  stops: readonly AgeGradientStop[],
  sourceColors: readonly string[],
  {
    preserveEndpoints = false,
    preservedColors = [],
  }: ApplyReusableGradientColorsOptions = {},
) {
  if (stops.length === 0 || sourceColors.length === 0) {
    return stops.map((stop) => ({ ...stop }));
  }

  const preserved = new Set(
    preservedColors.map((color) => color.toLowerCase()),
  );
  const replaceableStops = stops.filter((stop, index) => (
    !(preserveEndpoints && (index === 0 || index === stops.length - 1))
    && !preserved.has(stop.color.toLowerCase())
  ));
  const templateColors = getDistinctColors(
    replaceableStops.map((stop) => stop.color),
  );
  const replacementColors = fitColorSequence(
    createMildColorOrder(sourceColors),
    templateColors.length,
  );
  const replacements = new Map(
    templateColors.map((color, index) => [
      color.toLowerCase(),
      replacementColors[index],
    ]),
  );

  return stops.map((stop, index) => {
    if (
      (preserveEndpoints && (index === 0 || index === stops.length - 1))
      || preserved.has(stop.color.toLowerCase())
    ) {
      return { ...stop };
    }

    return {
      ...stop,
      color: replacements.get(stop.color.toLowerCase()) ?? stop.color,
    };
  });
}

function createMildColorOrder(colors: readonly string[]) {
  const ordered = [...colors];

  if (ordered.length < 4 || !rollChance(0.4)) {
    return ordered;
  }

  const leftIndex = randomInteger(1, ordered.length - 3);
  const rightIndex = leftIndex + 1;
  [ordered[leftIndex], ordered[rightIndex]] = [
    ordered[rightIndex],
    ordered[leftIndex],
  ];

  return ordered;
}

function getDistinctColors(colors: readonly string[]) {
  const seen = new Set<string>();

  return colors.filter((color) => {
    const normalized = color.toLowerCase();

    if (seen.has(normalized)) {
      return false;
    }

    seen.add(normalized);
    return true;
  });
}
