import { ControlFieldRow } from '../../layout/ControlFieldRow';
import { ColorPicker } from '../../ui/color-picker/ColorPicker';

export function MonoVisualControlsView({
  color,
  onChange,
}: {
  color: string;
  onChange: (color: string) => void;
}) {
  return (
    <ControlFieldRow label="Alive color">
      <ColorPicker
        aria-label="Alive color"
        value={color}
        onChange={onChange}
      />
    </ControlFieldRow>
  );
}
