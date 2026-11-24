import { ColorPicker } from '../../ui/color-picker/ColorPicker';
import {
  formatSwatchLabel,
  SPARE_SWATCH_TITLE,
} from './visualRandomizerPresentation';
import './PaletteSwatches.css';

// One of a layer's swatches, and whether the layer's gradient uses it.
export type PaletteSwatchView = {
  color: string;
  used: boolean;
};

export type PaletteSwatchesProps = {
  layerName: string;
  swatches: readonly PaletteSwatchView[];
  onChange: (index: number, color: string) => void;
};

// A layer's four swatches in a row, each editable. Spares the gradient does
// not use are hollow.
export function PaletteSwatches({
  layerName,
  swatches,
  onChange,
}: PaletteSwatchesProps) {
  return (
    <div
      aria-label={`${layerName} palette`}
      className="palette-swatches"
      role="group"
    >
      {swatches.map((swatch, index) => (
        <ColorPicker
          key={`swatch-${index + 1}`}
          aria-label={formatSwatchLabel(layerName, index, swatch.used)}
          className={swatch.used ? 'palette-swatch' : 'palette-swatch is-spare'}
          title={swatch.used ? undefined : SPARE_SWATCH_TITLE}
          value={swatch.color}
          onChange={(color) => onChange(index, color)}
        />
      ))}
    </div>
  );
}

// A small read-only strip of a layer's swatches.
export function PaletteSwatchStrip({
  layerName,
  swatches,
}: {
  layerName: string;
  swatches: readonly PaletteSwatchView[];
}) {
  const description = swatches
    .map((swatch) => `${swatch.color.toUpperCase()}${swatch.used ? '' : ' (spare)'}`)
    .join(', ');

  return (
    <span
      aria-label={`${layerName} palette ${description}`}
      className="palette-swatch-strip"
      role="img"
    >
      {swatches.map((swatch, index) => (
        <span
          key={`swatch-${index + 1}`}
          className={swatch.used
            ? 'palette-swatch-strip-color'
            : 'palette-swatch-strip-color is-spare'}
          style={{ backgroundColor: swatch.color }}
        />
      ))}
    </span>
  );
}
