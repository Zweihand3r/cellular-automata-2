import { Eye, EyeOff } from 'lucide-react';
import { Toggle } from '../../ui/Toggle';

export type VisualLayerButtonToggleProps = {
  enabled: boolean;
  layerName: 'Age' | 'Refractory' | 'Trails';
  onToggle: () => void;
};

export function VisualLayerButtonToggle({
  enabled,
  layerName,
  onToggle,
}: VisualLayerButtonToggleProps) {
  return (
    <Toggle
      aria-label={`${enabled ? 'Disable' : 'Enable'} ${layerName} layer`}
      icon={<EyeOff aria-hidden="true" strokeWidth={2.25} />}
      pressed={enabled}
      pressedIcon={<Eye aria-hidden="true" strokeWidth={2.25} />}
      onToggle={onToggle}
    >
      {enabled ? 'On' : 'Off'}
    </Toggle>
  );
}
