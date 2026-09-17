import type {
  VisualLayerId,
  VisualLayers,
} from '../../../../constants/visualLayers';
import type { MouseEvent } from 'react';
import type { VisualTimingLayer } from '../../../toolbarContext';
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
  onTimingContextMenu?: (
    layer: VisualTimingLayer,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
  disabled?: boolean;
  size?: number | string;
};

export function VisualLayerToggleGroup({
  disabled = false,
  size,
  visualLayers,
  onToggle,
  onTimingContextMenu,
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
          inputHints={id !== 'refractory' && onTimingContextMenu
            ? [
                {
                  input: 'lmb',
                  label: visualLayers[id]
                    ? `Disable ${label} layer`
                    : `Enable ${label} layer`,
                },
                { input: 'rmb', label: `${label} timing` },
              ]
            : undefined}
          onContextMenu={id !== 'refractory' && onTimingContextMenu
            ? (event) => onTimingContextMenu(id, event)
            : undefined}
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
