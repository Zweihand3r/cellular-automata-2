import { Eye, EyeOff } from 'lucide-react';
import { ToolbarToggle } from '../../ui/ToolbarToggle';

export type VisualLayerToolbarToggleProps = {
  enabled: boolean;
  layerName: 'Age' | 'Refractory' | 'Trails';
  size?: number | string;
  onToggle: () => void;
};

export function VisualLayerToolbarToggle({
  enabled,
  layerName,
  size,
  onToggle,
}: VisualLayerToolbarToggleProps) {
  return (
    <ToolbarToggle
      label={`Enable ${layerName} layer`}
      pressed={enabled}
      pressedChildren={<Eye aria-hidden="true" strokeWidth={2.4} />}
      pressedLabel={`Disable ${layerName} layer`}
      pressedText="On"
      size={size}
      text="Off"
      onToggle={onToggle}
    >
      <EyeOff aria-hidden="true" strokeWidth={2.4} />
    </ToolbarToggle>
  );
}
