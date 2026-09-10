import type { VisualLayers } from '../../../../constants/visualLayers';
import { ColorStripPreview } from '../../ui/ColorStripPreview';
import { createGradientPreviewBackground } from './gradientPreviewUtils';

type GradientStop = {
  color: string;
  position: number;
};

type VisualCompositionPreviewProps = {
  ageGradientStops: readonly GradientStop[];
  backgroundColor: string;
  monoColor: string;
  monoColorEnabled: boolean;
  refractoryGradientStops: readonly GradientStop[];
  showBackground?: boolean;
  trailGradientStops: readonly GradientStop[];
  visualLayers: VisualLayers;
};

export function VisualCompositionPreview({
  ageGradientStops,
  backgroundColor,
  monoColor,
  monoColorEnabled,
  refractoryGradientStops,
  showBackground = true,
  trailGradientStops,
  visualLayers,
}: VisualCompositionPreviewProps) {
  const strips = [
    visualLayers.age ? ageGradientStops : undefined,
    visualLayers.refractory ? refractoryGradientStops : undefined,
    visualLayers.trails ? trailGradientStops : undefined,
  ].filter((stops): stops is readonly GradientStop[] => stops !== undefined);

  return (
    <ColorStripPreview
      backgroundColor={backgroundColor}
      showBackground={showBackground}
      strips={strips.length > 0
        ? strips.map((stops) => ({
            background: createGradientPreviewBackground(stops),
          }))
        : [{ background: monoColorEnabled ? monoColor : backgroundColor }]}
    />
  );
}
