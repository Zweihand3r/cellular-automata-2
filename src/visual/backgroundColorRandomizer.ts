import { hslToHex } from '../utilities/colorUtils';
import { choose, randomInteger } from '../utilities/randomUtils';

export function createRandomBackgroundColor() {
  const hue = choose([
    randomInteger(0, 34),
    randomInteger(35, 58),
    randomInteger(170, 220),
    randomInteger(221, 268),
    randomInteger(285, 334),
  ]);
  const saturation = randomInteger(42, 88);
  const lightness = choose([randomInteger(2, 12), randomInteger(88, 96)]);

  return hslToHex(hue, saturation, lightness);
}
