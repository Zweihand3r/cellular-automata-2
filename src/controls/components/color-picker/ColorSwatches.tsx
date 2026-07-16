import type { CSSProperties } from 'react';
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
            <button
              key={color}
              aria-label={`Use color ${color.toUpperCase()}`}
              className="color-picker-swatch"
              style={{ '--color-picker-swatch': color } as CSSProperties}
              title={color.toUpperCase()}
              type="button"
              onClick={() => onSelect(color)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
