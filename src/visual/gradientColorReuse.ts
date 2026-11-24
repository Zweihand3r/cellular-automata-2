import {
  getContrastRatio,
  parseHexColor,
} from '../utilities/colorUtils';
import { randomInteger, rollChance } from '../utilities/randomUtils';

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
