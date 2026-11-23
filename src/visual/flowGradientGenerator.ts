import type { AgeGradientStop } from '../constants/visualPresets';
import {
  createJitteredPositions,
  stopsFromColors,
} from '../utilities/gradientUtils';
import {
  choose,
  pickWeighted,
  randomInteger,
  type WeightedOption,
} from '../utilities/randomUtils';

export type FlowHueSpan = 'medium' | 'wide' | 'spectrum';

export type CreateFlowColorPathOptions = {
  colorCount: number;
  createColor: (hue: number, index: number, count: number) => string;
  // Omitted: a weighted pick that favours medium spans.
  hueSpan?: FlowHueSpan;
  startHue: number;
};

const WEIGHTED_FLOW_HUE_SPANS: readonly WeightedOption<FlowHueSpan>[] = [
  { value: 'medium', weight: 0.62 },
  { value: 'wide', weight: 0.28 },
  { value: 'spectrum', weight: 0.1 },
];

export function createFlowColorPath({
  colorCount,
  createColor,
  hueSpan: requestedHueSpan,
  startHue,
}: CreateFlowColorPathOptions) {
  const safeColorCount = Math.max(1, colorCount);
  const direction = choose([-1, 1]);
  const hueSpan = createHueSpan(requestedHueSpan);
  const colors = Array.from({ length: safeColorCount }, (_, index) => {
    const progress = safeColorCount === 1
      ? 0
      : index / (safeColorCount - 1);

    return createColor(
      startHue + direction * hueSpan * progress,
      index,
      safeColorCount,
    );
  });

  return [...colors, colors[0]];
}

export function createFlowGradientStops(
  options: CreateFlowColorPathOptions,
): AgeGradientStop[] {
  return createFlowGradientStopsFromColors(createFlowColorPath(options));
}

export function createFlowGradientStopsFromColors(
  colors: string[],
): AgeGradientStop[] {
  return stopsFromColors(
    colors,
    createJitteredPositions(colors.length, 5),
  );
}

function createHueSpan(
  hueSpan: FlowHueSpan = pickWeighted(WEIGHTED_FLOW_HUE_SPANS),
) {
  switch (hueSpan) {
    case 'medium':
      return randomInteger(60, 140);
    case 'wide':
      return randomInteger(141, 220);
    case 'spectrum':
      return randomInteger(260, 340);
  }
}
