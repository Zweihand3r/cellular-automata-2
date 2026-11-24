import {
  LAYER_GRADIENT_STYLES,
  LAYER_GRADIENT_VARIANTS,
  VISUAL_FAMILY_STRATEGIES,
  type AgeGradientStop,
  type LayerGradientVariantOption,
  type VisualFamilyStrategyId,
} from '../../../../constants/visualPresets';
import {
  areGradientStopsEqual,
  type PositionedColorStop,
} from '../../../../utilities/gradientUtils';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import type { LayerGradientRoll } from '../../../../visual/layerGradientRandomizer';
import {
  getSwatchUsage,
  type LayerPalette,
} from '../../../../visual/visualRecipePalette';
import type { PaletteSwatchView } from './PaletteSwatches';

// Names the active recipe, and the preset the look came from while the
// gradients are still that preset's.
export function formatVisualGenerationContext(
  strategy: VisualFamilyStrategyId,
  preset?: VisualPreset,
  gradients?: {
    age: readonly PositionedColorStop[];
    trails: readonly PositionedColorStop[];
  },
) {
  const showsPreset = preset !== undefined
    && gradients !== undefined
    && areGradientStopsEqual(preset.ageGradientStops, gradients.age)
    && areGradientStopsEqual(preset.trailGradientStops, gradients.trails);

  return `Active: ${formatVisualStrategy(strategy)}${showsPreset ? ` · ${preset.name}` : ''}`;
}

export function formatVisualStrategy(strategy: VisualFamilyStrategyId) {
  const label = VISUAL_FAMILY_STRATEGIES.find(
    (option) => option.id === strategy,
  )?.label ?? strategy;

  return label;
}

// Names what a layer's last style shuffle rolled, while its gradient is still
// the one that shuffle produced.
export function formatLayerGradientRoll(
  roll: LayerGradientRoll | null,
  currentStops: readonly PositionedColorStop[],
) {
  if (!roll || !areGradientStopsEqual(roll.gradientStops, currentStops)) {
    return undefined;
  }

  const variants: readonly LayerGradientVariantOption[] =
    LAYER_GRADIENT_VARIANTS[roll.style];
  const parts = [
    LAYER_GRADIENT_STYLES.find((option) => option.id === roll.style)?.label
      ?? roll.style,
    variants.find((option) => option.id === roll.variant)?.label
      ?? roll.variant,
    ...(roll.edge === 'crisp' ? ['Crisp'] : []),
  ];

  return `Rolled: ${parts.join(' · ')}`;
}

export const SPARE_SWATCH_TITLE =
  'Spare: not in this gradient; shuffles can use it';

export function formatSwatchLabel(
  layerName: string,
  index: number,
  used: boolean,
) {
  return `${layerName} palette color ${index + 1}${used ? '' : ' (spare)'}`;
}

// A layer's swatches for display, marking the spares its gradient does not
// use.
export function formatLayerPaletteSwatches(
  palette: LayerPalette,
  stops: readonly AgeGradientStop[],
): PaletteSwatchView[] {
  const usage = getSwatchUsage(palette, stops);

  return palette.map((swatch, index) => ({
    color: swatch.color,
    used: usage[index] ?? false,
  }));
}
