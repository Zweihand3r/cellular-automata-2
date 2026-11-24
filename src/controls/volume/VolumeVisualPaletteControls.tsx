import { useVolumeInstrumentStore } from '../../state/useVolumeInstrumentStore';
import { useVolumeRandomizerStore } from '../../state/useVolumeRandomizerStore';
import type { VisualFamilyLayer } from '../../visual/visualFamilyColorGenerator';
import { PaletteSwatchGrid } from '../components/domain/visual/PaletteSwatchGrid';
import { PaletteSwatches } from '../components/domain/visual/PaletteSwatches';
import { formatLayerPaletteSwatches } from '../components/domain/visual/visualRandomizerPresentation';
import { ControlFieldRow } from '../components/layout/ControlFieldRow';
import { VolumeControlLockLabel } from './VolumeControlLockLabel';

const LAYER_NAMES: Record<VisualFamilyLayer, string> = {
  age: 'Age',
  trails: 'Trails',
};

type VolumeVisualPaletteProps = {
  layer: VisualFamilyLayer;
};

// A layer's palette row in the Visual editor: its four swatches and the lock
// that keeps them through rolls.
export function VolumeVisualPaletteControls({
  layer,
}: VolumeVisualPaletteProps) {
  return (
    <ControlFieldRow
      label={(
        <VolumeControlLockLabel
          label="Palette"
          target={layer === 'age' ? 'agePalette' : 'trailPalette'}
        />
      )}
    >
      <VolumeVisualPaletteSwatches layer={layer} />
    </ControlFieldRow>
  );
}

// A layer's editable swatches: a row for the editor, or a 2x2 grid beside
// the shuffle button in the Visual panel, which shows the lock as a ring.
export function VolumeVisualPaletteSwatches({
  layer,
  layout = 'row',
}: VolumeVisualPaletteProps & { layout?: 'row' | 'grid' }) {
  const stops = useVolumeInstrumentStore((state) => (
    layer === 'age' ? state.ageGradientStops : state.trailGradientStops
  ));
  const palette = useVolumeRandomizerStore(
    (state) => state.visualGenerationContext.palette[layer],
  );
  const locked = useVolumeRandomizerStore((state) => (
    layer === 'age' ? state.locks.agePalette : state.locks.trailPalette
  ));
  const setPaletteColor = useVolumeRandomizerStore(
    (state) => state.setPaletteColor,
  );
  const props = {
    layerName: LAYER_NAMES[layer],
    swatches: formatLayerPaletteSwatches(palette, stops),
    onChange: (index: number, color: string) => (
      setPaletteColor(layer, index, color)
    ),
  };

  return layout === 'grid'
    ? <PaletteSwatchGrid locked={locked} {...props} />
    : <PaletteSwatches {...props} />;
}
