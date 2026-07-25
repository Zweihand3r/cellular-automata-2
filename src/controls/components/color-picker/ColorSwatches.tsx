import type {
  ButtonHTMLAttributes,
  CSSProperties,
} from 'react';
import { Plus } from 'lucide-react';
import './ColorSwatches.css';

export type ColorSwatchesProps = {
  colors: string[];
  label: string;
  onAdd?: () => void;
  onSelect: (color: string) => void;
};

export function ColorSwatches({ colors, label, onAdd, onSelect }: ColorSwatchesProps) {
  return (
    <section className="color-picker-swatches" aria-label={`${label} colors`}>
      <div className="color-picker-swatches-header">
        <span>{label}</span>
        {onAdd && (
          <button
            aria-label="Save current color"
            className="color-picker-swatches-add"
            title="Save current color"
            type="button"
            onClick={onAdd}
          >
            <Plus aria-hidden="true" size={11} strokeWidth={2.4} />
            Add
          </button>
        )}
      </div>
      {colors.length > 0 && (
        <div className="color-picker-swatches-grid">
          {[...colors].reverse().map((color) => (
            <ColorSwatchButton
              key={color}
              aria-label={`Use color ${color.toUpperCase()}`}
              color={color}
              title={color.toUpperCase()}
              onClick={() => onSelect(color)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export type ColorSwatchButtonProps = {
  color: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;

export function ColorSwatchButton({
  className,
  color,
  style,
  ...buttonProps
}: ColorSwatchButtonProps) {
  const classes = ['color-picker-swatch', className].filter(Boolean).join(' ');
  const swatchStyle = {
    ...style,
    '--color-picker-swatch': color,
  } as CSSProperties;

  return (
    <button
      {...buttonProps}
      className={classes}
      style={swatchStyle}
      type="button"
    />
  );
}
