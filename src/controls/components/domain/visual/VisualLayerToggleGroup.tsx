import type {
  VisualLayerId,
  VisualLayers,
} from '../../../../constants/visualLayers';
import { ToolbarToggle } from '../../ui/ToolbarToggle';
import './VisualLayerToggleGroup.css';

const layerControls = [
  { glyph: 'A', id: 'age', label: 'Age' },
  { glyph: 'R', id: 'refractory', label: 'Refractory' },
  { glyph: 'T', id: 'trails', label: 'Trails' },
] as const satisfies readonly {
  glyph: string;
  id: VisualLayerId;
  label: string;
}[];

export type VisualLayerToggleGroupProps = {
  visualLayers: VisualLayers;
  onToggle: (layer: VisualLayerId) => void;
  disabled?: boolean;
  size?: number | string;
};

export function VisualLayerToggleGroup({
  disabled = false,
  size,
  visualLayers,
  onToggle,
}: VisualLayerToggleGroupProps) {
  return (
    <div
      aria-label="Visual layers"
      className="visual-layer-toggle-group"
      role="group"
    >
      {layerControls.map(({ glyph, id, label }) => (
        <ToolbarToggle
          key={id}
          className="visual-layer-toggle-group-button"
          disabled={disabled}
          label={`Enable ${label} layer`}
          pressed={visualLayers[id]}
          pressedLabel={`Disable ${label} layer`}
          size={size}
          onToggle={() => onToggle(id)}
        >
          <span aria-hidden="true" className="visual-layer-toggle-group-glyph">
            {glyph}
          </span>
        </ToolbarToggle>
      ))}
    </div>
  );
}
