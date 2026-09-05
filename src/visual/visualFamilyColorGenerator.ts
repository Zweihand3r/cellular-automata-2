import {
  getContrastRatio,
  hslToHex,
  parseHexColor,
} from '../utilities/colorUtils';
import { clamp } from '../utilities/numberUtils';
import type { ColorContext } from '../utilities/paletteUtils';
import { choose, randomInteger } from '../utilities/randomUtils';
import { createFlowGradientStops } from './flowGradientGenerator';
import {
  createPulsingGradientStops,
  type PulsingGradientTopology,
} from './pulsingGradientGenerator';

export const PLASMA_VARIANTS = ['swim-loop', 'free-drift'] as const;

export type VisualFamilyLayer = 'age' | 'trails';

type PlasmaEnergy = 'anchor' | 'peak';
type VisualAccentIntensity = 'bright' | 'mid';

const PLASMA_BASE_HUE_OFFSETS = [
  54,
  78,
  108,
  138,
  168,
  192,
  222,
  252,
  282,
  306,
] as const;

export function createVisualFamilyAccentColor(
  background: ColorContext,
  hue: number,
  intensity: VisualAccentIntensity,
) {
  const saturation = intensity === 'bright'
    ? randomInteger(76, 100)
    : randomInteger(42, 84);
  const lightness = intensity === 'bright'
    ? background.isLight
      ? randomInteger(18, 44)
      : randomInteger(62, 94)
    : background.isLight
      ? randomInteger(28, 58)
      : randomInteger(30, 68);

  return hslToHex(hue, saturation, lightness);
}

export function createSubtleVisualFamilyColor(
  background: ColorContext,
  hue: number,
) {
  return hslToHex(
    hue,
    randomInteger(18, 42),
    background.isLight ? randomInteger(42, 58) : randomInteger(38, 58),
  );
}

export function createDivergenceSharedColor(
  background: ColorContext,
  hue: number,
) {
  return hslToHex(
    hue,
    randomInteger(38, 62),
    background.isLight
      ? randomInteger(24, 38)
      : randomInteger(62, 78),
  );
}

export function createDivergenceBranchColors(
  background: ColorContext,
  sharedColor: string,
  sharedHue: number,
  branchHue: number,
) {
  const hueDistance = branchHue - sharedHue;

  return [
    sharedColor,
    createVisualFamilyAccentColor(
      background,
      sharedHue + hueDistance * 0.38,
      'mid',
    ),
    createVisualFamilyAccentColor(
      background,
      sharedHue + hueDistance * 0.72,
      'bright',
    ),
    createVisualFamilyAccentColor(background, branchHue, 'bright'),
  ];
}

export function createPolarityRiseColors(
  background: ColorContext,
  hue: number,
  layer: VisualFamilyLayer,
) {
  const saturations = layer === 'age'
    ? [58, 72, 88, 96]
    : [54, 68, 84, 94];
  const lightness = layer === 'age'
    ? background.isLight ? [26, 34, 42, 50] : [16, 34, 52, 68]
    : background.isLight ? [22, 30, 42, 52] : [14, 30, 50, 68];

  return [0, 8, 18, 28].map((offset, index) => (
    hslToHex(hue + offset, saturations[index], lightness[index])
  ));
}

export function createHeatmapRiseColors(
  background: ColorContext,
  layer: VisualFamilyLayer,
) {
  if (layer === 'age') {
    return [
      hslToHex(
        choose([randomInteger(350, 359), randomInteger(0, 10)]),
        88,
        background.isLight ? 28 : 18,
      ),
      hslToHex(
        randomInteger(0, 16),
        96,
        background.isLight ? 34 : 36,
      ),
      hslToHex(
        randomInteger(12, 26),
        100,
        background.isLight ? 42 : 52,
      ),
      hslToHex(
        randomInteger(18, 34),
        100,
        background.isLight ? 48 : 66,
      ),
    ];
  }

  return [
    hslToHex(
      randomInteger(218, 244),
      66,
      background.isLight ? 20 : 12,
    ),
    hslToHex(
      randomInteger(218, 236),
      78,
      background.isLight ? 30 : 30,
    ),
    hslToHex(
      randomInteger(204, 222),
      92,
      background.isLight ? 42 : 52,
    ),
    hslToHex(
      randomInteger(186, 204),
      96,
      background.isLight ? 52 : 68,
    ),
  ];
}

export function createPlasmaLayerColors(
  background: ColorContext,
  hue: number,
  layer: VisualFamilyLayer,
  closeLoop: boolean,
) {
  const offsets = layer === 'age'
    ? closeLoop
      ? [0, 62, 142, 232, 314]
      : choose([
          [0, 76, 168, 252, 326],
          [0, 132, 224, 62, 298],
          [0, 206, 114, 286, 54],
        ])
    : closeLoop
      ? [190, 260, 334, 76, 142]
      : choose([
          [190, 286, 28, 118, 242],
          [214, 42, 310, 126, 262],
          [176, 320, 88, 270, 34],
        ]);
  const peakParity = randomInteger(0, 1);
  const colors = offsets.map((offset, index) => createPlasmaColor(
    background,
    hue + offset + randomInteger(-8, 8),
    index % 2 === peakParity ? 'peak' : 'anchor',
  ));

  return closeLoop ? [...colors, colors[0]] : colors;
}

export function createPlasmaBaseHue(background: ColorContext) {
  const referenceHue = background.hsl.saturation < 12
    ? background.paletteHue
    : background.hsl.hue;

  return referenceHue + choose(PLASMA_BASE_HUE_OFFSETS);
}

export function createFamilyPulsingStops(
  background: ColorContext,
  hue: number,
  topology: PulsingGradientTopology,
) {
  return createPulsingGradientStops({
    backgroundColor: background.hex,
    createAccentColor: (index) => {
      const isMutedAccent = index > 0 && index % 3 === 2;
      const hueOffset = index === 0
        ? 0
        : isMutedAccent
          ? choose([72, 144, 180, 226])
          : choose([34, 68, 126]);

      return createVisualFamilyAccentColor(
        background,
        hue + hueOffset,
        isMutedAccent ? 'mid' : 'bright',
      );
    },
    topology,
  });
}

export function createFamilyFlowGradientStops(
  background: ColorContext,
  hue: number,
  colorCount: number,
) {
  return createFlowGradientStops({
    colorCount,
    createColor: (flowHue, index) => createVisualFamilyAccentColor(
      background,
      flowHue,
      index % 2 === 0 ? 'bright' : 'mid',
    ),
    startHue: hue,
  });
}

function createPlasmaColor(
  background: ColorContext,
  hue: number,
  energy: PlasmaEnergy,
) {
  const saturation = randomInteger(96, 100);
  const lightnessRange = background.isLight
    ? energy === 'peak' ? [52, 64] : [38, 48]
    : energy === 'peak' ? [76, 88] : [60, 72];
  const targetContrast = background.isLight
    ? energy === 'peak' ? 1.8 : 2.4
    : energy === 'peak' ? 5 : 3.6;
  const adjustmentDirection = background.isLight ? -1 : 1;
  const backgroundRgb = parseHexColor(background.hex);
  let lightness = randomInteger(lightnessRange[0], lightnessRange[1]);
  let color = hslToHex(hue, saturation, lightness);

  for (let adjustment = 0; adjustment < 8; adjustment += 1) {
    if (getContrastRatio(parseHexColor(color), backgroundRgb) >= targetContrast) {
      break;
    }

    const nextLightness = clamp(
      lightness + adjustmentDirection * 4,
      28,
      92,
    );

    if (nextLightness === lightness) {
      break;
    }

    lightness = nextLightness;
    color = hslToHex(hue, saturation, lightness);
  }

  return color;
}
