import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ColorPicker } from '../../components/ui/color-picker/ColorPicker';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';

export function MonoVisualControls() {
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const setMonoColor = useInstrumentStore((state) => state.setMonoColor);

  return (
    <ControlFieldRow label="Cell color">
      <ColorPicker
        aria-label="Cell color"
        value={monoColor}
        onChange={setMonoColor}
      />
    </ControlFieldRow>
  );
}
