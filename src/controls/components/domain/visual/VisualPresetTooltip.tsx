import { getVisualCompositionRecipe } from '../../../../constants/visualCompositions';
import type { VisualPreset } from '../../../../constants/visualFamilyPresets';
import { DetailTooltip } from '../../ui/DetailTooltip';
import { formatVisualStrategy } from './visualRandomizerPresentation';

export function VisualPresetTooltip({
  preset,
  showStrategy = false,
}: {
  preset: VisualPreset;
  showStrategy?: boolean;
}) {
  const composition = getVisualCompositionRecipe(preset.compositionId);

  return (
    <DetailTooltip
      heading={preset.name}
      details={[
        ...(showStrategy
          ? [{ label: 'Strategy', value: formatVisualStrategy(preset.strategy) }]
          : []),
        { label: 'Composition', value: composition.label },
        {
          label: 'Onset',
          value: preset.trailOnset === 'after-refractory'
            ? 'After refractory'
            : 'At death',
        },
        {
          label: 'Age',
          value: formatTimedLayer(
            preset.ageLength,
            preset.ageLoop,
            preset.ageGradientStops.length,
          ),
        },
        {
          label: 'Refractory',
          value: formatStopCount(preset.refractoryGradientStops.length),
        },
        {
          label: 'Trails',
          value: formatTimedLayer(
            preset.trailLength,
            preset.trailLoop,
            preset.trailGradientStops.length,
          ),
        },
      ]}
    />
  );
}

function formatTimedLayer(length: number, loop: boolean, stopCount: number) {
  return `${length} steps · ${loop ? 'Loop' : 'Hold'} · ${formatStopCount(stopCount)}`;
}

function formatStopCount(stopCount: number) {
  return `${stopCount} ${stopCount === 1 ? 'stop' : 'stops'}`;
}
