import { Eye, EyeOff } from 'lucide-react';
import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { InlineIconToggle } from '../../ui/InlineIconToggle';
import { ColorPicker } from '../../ui/color-picker/ColorPicker';
import './MonoVisualControlsView.css';

type MonoVisibilityControl = {
  enabled: boolean;
  onToggle: () => void;
};

export function MonoVisualControlsView({
  color,
  onChange,
  visibilityControl,
}: {
  color: string;
  onChange: (color: string) => void;
  visibilityControl?: MonoVisibilityControl;
}) {
  const label = visibilityControl ? (
    <span className="mono-visual-controls-label">
      <span>Alive color</span>
      <InlineIconToggle
        icon={EyeOff}
        label="Show Alive color (used when Age is off)"
        pressed={visibilityControl.enabled}
        pressedIcon={Eye}
        pressedLabel="Hide Alive color (used when Age is off)"
        onToggle={visibilityControl.onToggle}
      />
    </span>
  ) : 'Alive color';

  return (
    <ControlFieldRow label={label}>
      <ColorPicker
        aria-label="Alive color"
        value={color}
        onChange={onChange}
      />
    </ControlFieldRow>
  );
}
