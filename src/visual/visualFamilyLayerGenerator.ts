import type { AgeGradientStop } from '../constants/visualPresets';
import {
  parseHexColor,
  rgbToHsl,
} from '../utilities/colorUtils';
import { createColorContext, type ColorContext } from '../utilities/paletteUtils';
import {
  choose,
  randomInteger,
  rollChance,
} from '../utilities/randomUtils';
import {
  createDirectionalGradientStops,
  createDivergenceGradientStops,
} from './directionalGradientGenerator';
import { createGradientStopsWithRandomDistribution } from './gradientDistributionGenerator';
import { PULSING_GRADIENT_TOPOLOGIES } from './pulsingGradientGenerator';
import type { VisualGenerationContext } from './visualGenerationContext';
import {
  createDivergenceBranchColors,
  createFamilyFlowGradientStops,
  createFamilyPulsingStops,
  createHeatmapRiseColors,
  createPlasmaLayerColors,
  createPolarityRiseColors,
  createSubtleVisualFamilyColor,
  createVisualFamilyAccentColor,
  PLASMA_VARIANTS,
  type VisualFamilyLayer,
} from './visualFamilyColorGenerator';
import { createNearBackgroundColor } from './visualColorGenerator';

export type RandomVisualFamilyLayerGradient = {
  gradientStops: AgeGradientStop[];
  length: number;
  loop: boolean;
};

export type RandomVisualFamilyLayerGradientOptions = {
  backgroundColor: string;
  layer: VisualFamilyLayer;
  generationContext: VisualGenerationContext;
};

export function createRandomVisualFamilyLayerGradient({
  backgroundColor,
  layer,
  generationContext,
}: RandomVisualFamilyLayerGradientOptions): RandomVisualFamilyLayerGradient {
  const background = createColorContext(backgroundColor);

  switch (generationContext.familyStrategy) {
    case 'burn-in':
      return createBurnInLayerRefresh(background, layer, generationContext);
    case 'cycle':
      return createCycleLayerRefresh(background, layer, generationContext);
    case 'divergence':
      return createDivergenceLayerRefresh(background, layer, generationContext);
    case 'flare-echo':
      return createFlareEchoLayerRefresh(background, layer, generationContext);
    case 'heatmap':
      return createHeatmapLayerRefresh(background, layer);
    case 'loop-fade':
      return createLoopFadeLayerRefresh(background, layer, generationContext);
    case 'plasma':
      return createPlasmaLayerRefresh(background, layer, generationContext);
    case 'polarity':
      return createPolarityLayerRefresh(background, layer, generationContext);
    case 'rise-fall':
      return createRiseFallLayerRefresh(background, layer, generationContext);
  }
}

function createBurnInLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
): RandomVisualFamilyLayerGradient {
  const targetHue = resolveFreshTargetHue(background, layer, generationContext);

  if (layer === 'age') {
    return {
      gradientStops: createGradientStopsWithRandomDistribution(
        [
          createNearBackgroundColor(background),
          createSubtleVisualFamilyColor(background, targetHue),
          createNearBackgroundColor(background),
        ],
        ['even', 'hold-start', 'comet'],
      ),
      length: randomInteger(140, 320),
      loop: rollChance(0.22),
    };
  }

  return {
    gradientStops: createGradientStopsWithRandomDistribution(
      [
        background.hex,
        createVisualFamilyAccentColor(background, targetHue, 'mid'),
        createVisualFamilyAccentColor(background, targetHue + 24, 'bright'),
        createVisualFamilyAccentColor(background, targetHue + 48, 'bright'),
      ],
      ['bloom', 'hold-start', 'even'],
    ),
    length: randomInteger(220, 620),
    loop: false,
  };
}

function createCycleLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
): RandomVisualFamilyLayerGradient {
  return {
    gradientStops: createFamilyPulsingStops(
      background,
      resolveFreshTargetHue(background, layer, generationContext),
      choose(PULSING_GRADIENT_TOPOLOGIES),
    ),
    length: layer === 'age'
      ? randomInteger(52, 132)
      : randomInteger(72, 180),
    loop: layer === 'age' || rollChance(0.38),
  };
}

function createDivergenceLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
): RandomVisualFamilyLayerGradient {
  const counterpartLayer = getCounterpartLayer(layer);
  const counterpartColors = generationContext.layerColors[counterpartLayer];
  const sharesStart = rollChance(0.5);
  const sharedColor = getColorGroupEndpoint(
    counterpartColors,
    sharesStart ? 'start' : 'end',
    background.hex,
  );
  const counterpartBranchColor = getColorGroupEndpoint(
    counterpartColors,
    sharesStart ? 'end' : 'start',
    sharedColor,
  );
  const sharedHue = rgbToHsl(parseHexColor(sharedColor)).hue;
  const counterpartBranchHue = rgbToHsl(
    parseHexColor(counterpartBranchColor),
  ).hue;
  const currentTargetHue = getRepresentativeHue(
    generationContext.layerColors[layer],
    sharedHue + 180,
  );
  const branchHue = pickDivergentBranchHue(
    sharedHue,
    counterpartBranchHue,
    currentTargetHue,
  );
  const colors = createDivergenceBranchColors(
    background,
    sharedColor,
    sharedHue,
    branchHue,
  );

  return {
    gradientStops: createDivergenceGradientStops(colors, sharesStart),
    length: layer === 'age'
      ? randomInteger(130, 280)
      : randomInteger(220, 520),
    loop: false,
  };
}

function createFlareEchoLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
): RandomVisualFamilyLayerGradient {
  const targetHue = resolveFreshTargetHue(background, layer, generationContext);

  if (layer === 'age') {
    return {
      gradientStops: createGradientStopsWithRandomDistribution(
        [
          createVisualFamilyAccentColor(background, targetHue, 'bright'),
          createVisualFamilyAccentColor(
            background,
            targetHue + randomInteger(20, 56),
            'bright',
          ),
          createNearBackgroundColor(background),
          background.hex,
        ],
        ['flash', 'snap', 'hold-end'],
      ),
      length: randomInteger(48, 132),
      loop: false,
    };
  }

  return {
    gradientStops: createFamilyPulsingStops(
      background,
      targetHue,
      choose(PULSING_GRADIENT_TOPOLOGIES),
    ),
    length: randomInteger(100, 230),
    loop: true,
  };
}

function createHeatmapLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
): RandomVisualFamilyLayerGradient {
  return createDirectionalLayerGradient(
    createHeatmapRiseColors(background, layer),
    randomInteger(160, 320),
  );
}

function createLoopFadeLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
): RandomVisualFamilyLayerGradient {
  const targetHue = resolveFreshTargetHue(background, layer, generationContext);

  if (layer === 'age') {
    const gradientStops = createFamilyFlowGradientStops(
      background,
      targetHue,
      randomInteger(5, 6),
    );

    return {
      gradientStops,
      length: randomInteger(88, 220),
      loop: true,
    };
  }

  return {
    gradientStops: createGradientStopsWithRandomDistribution(
      [
        createVisualFamilyAccentColor(background, targetHue, 'bright'),
        createVisualFamilyAccentColor(background, targetHue + 28, 'mid'),
        createNearBackgroundColor(background),
        background.hex,
      ],
      ['flash', 'hold-end', 'even'],
    ),
    length: randomInteger(140, 340),
    loop: false,
  };
}

function createPlasmaLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
): RandomVisualFamilyLayerGradient {
  const targetHue = resolveFreshTargetHue(background, layer, generationContext);
  const loop = choose(PLASMA_VARIANTS) === 'swim-loop';
  const colors = createPlasmaLayerColors(
    background,
    targetHue,
    layer,
    loop,
  );

  return {
    gradientStops: createGradientStopsWithRandomDistribution(
      colors,
      layer === 'age'
        ? ['comet', 'pulse', 'even']
        : ['pulse', 'comet', 'even'],
    ),
    length: layer === 'age'
      ? randomInteger(96, 220)
      : randomInteger(120, 300),
    loop,
  };
}

function createPolarityLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
): RandomVisualFamilyLayerGradient {
  const counterpartLayer = getCounterpartLayer(layer);
  const counterpartHue = getRepresentativeHue(
    generationContext.layerColors[counterpartLayer],
    background.paletteHue,
  );
  const previousTargetHue = getRepresentativeHue(
    generationContext.layerColors[layer],
    counterpartHue + 180,
  );
  const hue = pickPolarHue(counterpartHue, previousTargetHue);

  return createDirectionalLayerGradient(
    createPolarityRiseColors(background, hue, layer),
    randomInteger(160, 320),
  );
}

function createRiseFallLayerRefresh(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
): RandomVisualFamilyLayerGradient {
  const counterpartLayer = getCounterpartLayer(layer);
  const counterpartColors = generationContext.layerColors[counterpartLayer];
  const sharedPeak = getColorGroupEndpoint(
    counterpartColors,
    layer === 'age' ? 'start' : 'end',
    createVisualFamilyAccentColor(
      background,
      background.paletteHue,
      'bright',
    ),
  );
  const counterpartHue = getRepresentativeHue(
    counterpartColors,
    background.paletteHue,
  );
  const hue = pickFreshRelatedHue(
    counterpartHue,
    generationContext.layerColors[layer],
  );

  if (layer === 'age') {
    return {
      gradientStops: createGradientStopsWithRandomDistribution(
        [
          createNearBackgroundColor(background),
          createVisualFamilyAccentColor(background, hue, 'mid'),
          sharedPeak,
        ],
        ['bloom', 'hold-start', 'even'],
      ),
      length: randomInteger(150, 320),
      loop: false,
    };
  }

  return {
    gradientStops: createGradientStopsWithRandomDistribution(
      [
        sharedPeak,
        createVisualFamilyAccentColor(
          background,
          hue + choose([48, 84, 126]),
          'mid',
        ),
        createNearBackgroundColor(background),
        background.hex,
      ],
      ['hold-end', 'comet', 'even'],
    ),
    length: randomInteger(180, 380),
    loop: false,
  };
}

function createDirectionalLayerGradient(
  riseColors: string[],
  length: number,
): RandomVisualFamilyLayerGradient {
  return {
    gradientStops: createDirectionalGradientStops(
      riseColors,
      rollChance(0.5),
    ),
    length,
    loop: false,
  };
}

function resolveFreshTargetHue(
  background: ColorContext,
  layer: VisualFamilyLayer,
  generationContext: VisualGenerationContext,
) {
  const counterpartHue = getRepresentativeHue(
    generationContext.layerColors[getCounterpartLayer(layer)],
    background.paletteHue,
  );

  return pickFreshRelatedHue(
    counterpartHue,
    generationContext.layerColors[layer],
  );
}

function getCounterpartLayer(layer: VisualFamilyLayer): VisualFamilyLayer {
  return layer === 'age' ? 'trails' : 'age';
}

function getRepresentativeHue(
  colors: readonly string[],
  fallbackHue: number,
) {
  let representative = { hue: fallbackHue, saturation: -1 };

  for (const color of colors) {
    const hsl = rgbToHsl(parseHexColor(color));

    if (hsl.saturation > representative.saturation) {
      representative = hsl;
    }
  }

  return representative.hue;
}

function getColorGroupEndpoint(
  colors: readonly string[],
  endpoint: 'start' | 'end',
  fallback: string,
) {
  return (endpoint === 'start' ? colors[0] : colors.at(-1)) ?? fallback;
}

function pickFreshRelatedHue(
  referenceHue: number,
  previousColors: readonly string[],
) {
  const previousHue = getRepresentativeHue(previousColors, referenceHue);
  const candidates = [48, 72, 104, 136, 168, 192, 224, 256, 288, 316]
    .map((offset) => referenceHue + offset + randomInteger(-12, 12))
    .filter((hue) => circularHueDistance(hue, previousHue) >= 38);

  return choose(candidates.length > 0 ? candidates : [referenceHue + 180]);
}

function pickPolarHue(referenceHue: number, previousHue: number) {
  const candidates = Array.from(
    { length: 8 },
    () => referenceHue + randomInteger(145, 215),
  ).filter((hue) => circularHueDistance(hue, previousHue) >= 24);

  return choose(candidates.length > 0 ? candidates : [referenceHue + 180]);
}

function pickDivergentBranchHue(
  sharedHue: number,
  counterpartBranchHue: number,
  previousTargetHue: number,
) {
  const candidates = [72, 96, 120, 144, 180, 216, 240, 264, 288]
    .map((offset) => sharedHue + offset + randomInteger(-10, 10))
    .filter((hue) => (
      circularHueDistance(hue, counterpartBranchHue) >= 48
      && circularHueDistance(hue, previousTargetHue) >= 36
    ));

  return choose(candidates.length > 0 ? candidates : [sharedHue + 180]);
}

function circularHueDistance(left: number, right: number) {
  return Math.abs((((left - right) % 360) + 540) % 360 - 180);
}
