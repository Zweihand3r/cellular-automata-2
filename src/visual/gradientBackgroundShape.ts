import { getColorDistance, parseHexColor } from '../utilities/colorUtils';
import {
  sampleGradientColor,
  type PositionedColorStop,
} from '../utilities/gradientUtils';

// How a gradient moves against the background over its phase: emerging when
// it moves away from the background as it goes, fading when it moves toward
// it, swelling when it rises from near the background and falls back, and
// steady otherwise (including a dip toward the background between two vivid
// ends). Sizing and heights follow this shape (see sizingFollow.ts).
export type GradientBackgroundShape = 'emerging' | 'fading' | 'swelling' | 'steady';

// Gradient stop positions run 0 to 100.
const SAMPLE_POSITIONS = [0, 12.5, 25, 37.5, 50, 62.5, 75, 87.5, 100];
// Rise or fall in weighted RGB distance (0 to 1) that counts. Surveyed on the
// visual styles and layer shuffles: most classify alike from 0.1 to 0.2,
// and 0.15 keeps subtle shapes (Divergence, Plasma) mostly steady.
const SHAPE_THRESHOLD = 0.15;

export function getGradientBackgroundShape(
  stops: readonly PositionedColorStop[],
  backgroundColor: string,
): GradientBackgroundShape {
  const background = parseHexColor(backgroundColor);
  const distances = SAMPLE_POSITIONS.map((position) => getColorDistance(
    parseHexColor(sampleGradientColor(stops, position)),
    background,
  ));
  const peak = Math.max(...distances);
  const rises = peak - distances[0] > SHAPE_THRESHOLD;
  const falls = peak - distances[distances.length - 1] > SHAPE_THRESHOLD;

  if (rises && falls) {
    return 'swelling';
  }

  return rises ? 'emerging' : falls ? 'fading' : 'steady';
}
