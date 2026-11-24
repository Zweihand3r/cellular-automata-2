import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import type { VisualFamilyLayer } from '../../../visual/visualFamilyColorGenerator';
import { ControlLockLabel } from '../../components/domain/randomizer/ControlLockLabel';
import { PaletteSwatches } from '../../components/domain/visual/PaletteSwatches';
import { formatLayerPaletteSwatches } from '../../components/domain/visual/visualRandomizerPresentation';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';

const LAYER_NAMES: Record<VisualFamilyLayer, string> = {
  age: 'Age',
  trails: 'Trails',
};

// A layer's palette: its four swatches and the lock that keeps them through
// rolls.
export function VisualPaletteControls({ layer }: { layer: VisualFamilyLayer }) {
  const stops = useInstrumentStore((state) => (
    layer === 'age' ? state.ageGradientStops : state.trailGradientStops
  ));
  const palette = useRandomizerStore(
    (state) => state.visualGenerationContext.palette[layer],
  );
  const setPaletteColor = useRandomizerStore((state) => state.setPaletteColor);

  return (
    <ControlFieldRow
      label={(
        <ControlLockLabel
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
