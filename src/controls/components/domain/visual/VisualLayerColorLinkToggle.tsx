import { Link2, Unlink2 } from 'lucide-react';
import { InlineIconToggle } from '../../ui/InlineIconToggle';

export type VisualLayerColorLinkToggleProps = {
  layerName: 'Age' | 'Refractory' | 'Trails';
  linked: boolean;
  disabled?: boolean;
  onChange: (linked: boolean) => void;
};

export function VisualLayerColorLinkToggle({
  disabled = false,
  layerName,
  linked,
  onChange,
}: VisualLayerColorLinkToggleProps) {
  return (
    <InlineIconToggle
      disabled={disabled}
      icon={Unlink2}
      label={`Use ${layerName} colors from the active visual style`}
      pressed={linked}
      pressedIcon={Link2}
      pressedLabel={`Generate independent ${layerName} colors`}
      onToggle={() => onChange(!linked)}
    />
  );
}
