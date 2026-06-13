import { useInstrumentStore } from '../../../state/useInstrumentStore';

export function MonoVisualControls() {
  const monoColor = useInstrumentStore((state) => state.monoColor);
  const setMonoColor = useInstrumentStore((state) => state.setMonoColor);

  return (
    <label className="color-row">
      <span>Cell color</span>
      <input
        type="color"
        value={monoColor}
        onChange={(event) => setMonoColor(event.currentTarget.value)}
      />
    </label>
  );
}
