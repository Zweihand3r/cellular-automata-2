import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ColorPicker } from '../../components/ColorPicker';

export function MonoVisualControls() {
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const setMonoColor = useInstrumentStore((state) => state.setMonoColor);

  return (
    <div className="color-row">
      <span>Cell color</span>
      <ColorPicker
        aria-label="Cell color"
        value={monoColor}
        onChange={setMonoColor}
      />
    </div>
  );
}
