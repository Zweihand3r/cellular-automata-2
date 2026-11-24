import { ColorPicker } from '../../ui/color-picker/ColorPicker';
import type { PaletteSwatchView } from './PaletteSwatches';
import {
  formatSwatchLabel,
  SPARE_SWATCH_TITLE,
} from './visualRandomizerPresentation';
import './PaletteSwatchGrid.css';

export type PaletteSwatchGridProps = {
  layerName: string;
  // The layer's Palette lock is on; the ring shows it, since the panel has
  // no lock of its own here.
  locked: boolean;
  swatches: readonly PaletteSwatchView[];
  onChange: (index: number, color: string) => void;
};

// A layer's four swatches as a small 2x2 grid, read left to right then down
// in gradient order, each editable. Spares are hollow.
export function PaletteSwatchGrid({
  layerName,
  locked,
  swatches,
  onChange,
}: PaletteSwatchGridProps) {
  const spareCount = swatches.filter((swatch) => !swatch.used).length;
  const title = [
    `${layerName} palette`,
    ...(locked ? ['locked'] : []),
    ...(spareCount > 0
      ? [`${spareCount} ${spareCount === 1 ? 'spare' : 'spares'}`]
      : []),
  ].join(' · ');

  return (
    <div
      aria-label={title}
      className={locked ? 'palette-swatch-grid is-locked' : 'palette-swatch-grid'}
      role="group"
      title={title}
    >
      {swatches.map((swatch, index) => (
        <ColorPicker
          key={`swatch-${index + 1}`}
          aria-label={formatSwatchLabel(layerName, index, swatch.used)}
          className={swatch.used
            ? 'palette-swatch-grid-cell'
            : 'palette-swatch-grid-cell is-spare'}
          title={swatch.used ? undefined : SPARE_SWATCH_TITLE}
          value={swatch.color}
          onChange={(color) => onChange(index, color)}
        />
      ))}
    </div>
  );
}
