import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import type { VisualFamilyLayer } from '../../visual/visualFamilyColorGenerator';
import { PaletteSwatches } from '../components/domain/visual/PaletteSwatches';
import { formatLayerPaletteSwatches } from '../components/domain/visual/visualRandomizerPresentation';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';

const LAYER_NAMES: Record<VisualFamilyLayer, string> = {
  age: 'Age',
  trails: 'Trails',
};

// A layer's palette: its four swatches and the lock that keeps them through
// rolls.
export function VolumeVisualPaletteControls({
  layer,
}: {
  layer: VisualFamilyLayer;
}) {
  const stops = useVolumeInstrumentStore((state) => (
    layer === 'age' ? state.ageGradientStops : state.trailGradientStops
  ));
  const palette = useVolumeRandomizerStore(
    (state) => state.visualGenerationContext.palette[layer],
  );
  const setPaletteColor = useVolumeRandomizerStore(
    (state) => state.setPaletteColor,
  );

  return (
    <ControlFieldRow
      label={(
        <VolumeControlLockLabel
          label="Palette"
          target={layer === 'age' ? 'agePalette' : 'trailPalette'}
        />
      )}
    >
      <PaletteSwatches
        layerName={LAYER_NAMES[layer]}
        swatches={formatLayerPaletteSwatches(palette, stops)}
        onChange={(index, color) => setPaletteColor(layer, index, color)}
      />
    </ControlFieldRow>
  );
}
