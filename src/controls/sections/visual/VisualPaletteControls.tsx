import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { useRandomizerStore } from '../../../state/useRandomizerStore';
import type { VisualFamilyLayer } from '../../../visual/visualFamilyColorGenerator';
import { ControlLockLabel } from '../../components/domain/randomizer/ControlLockLabel';
import { PaletteSwatchGrid } from '../../components/domain/visual/PaletteSwatchGrid';
import { PaletteSwatches } from '../../components/domain/visual/PaletteSwatches';
import { formatLayerPaletteSwatches } from '../../components/domain/visual/visualRandomizerPresentation';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';

const LAYER_NAMES: Record<VisualFamilyLayer, string> = {
  age: 'Age',
  trails: 'Trails',
};

type VisualPaletteProps = {
  layer: VisualFamilyLayer;
};

// A layer's palette row in the Visual editor: its four swatches and the lock
// that keeps them through rolls.
export function VisualPaletteControls({ layer }: VisualPaletteProps) {
  return (
    <ControlFieldRow
      label={(
        <ControlLockLabel
          label="Palette"
          target={layer === 'age' ? 'agePalette' : 'trailPalette'}
        />
      )}
    >
      <VisualPaletteSwatches layer={layer} />
    </ControlFieldRow>
  );
}

// A layer's editable swatches: a row for the editor, or a 2x2 grid beside
// the shuffle button in the Visual panel, which shows the lock as a ring.
export function VisualPaletteSwatches({
  layer,
  layout = 'row',
}: VisualPaletteProps & { layout?: 'row' | 'grid' }) {
  const stops = useInstrumentStore((state) => (
    layer === 'age' ? state.ageGradientStops : state.trailGradientStops
  ));
  const palette = useRandomizerStore(
    (state) => state.visualGenerationContext.palette[layer],
  );
  const locked = useRandomizerStore((state) => (
    layer === 'age' ? state.locks.agePalette : state.locks.trailPalette
  ));
  const setPaletteColor = useRandomizerStore((state) => state.setPaletteColor);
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
