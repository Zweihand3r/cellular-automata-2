import { type ShadingMode } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';

export function ShadingModeSelect() {
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setShadingMode = useInstrumentStore((state) => state.setShadingMode);

  return (
    <label className="select-row">
      <span className='visual-select-title'>Shading</span>
      <select
        className="visual-select"
        value={shadingMode}
        onChange={(event) => setShadingMode(event.currentTarget.value as ShadingMode)}
      >
        <option value="mono">Mono</option>
        <option value="age">Age Based</option>
        <option value="neighbor-count">Neighbor Count</option>
        <option value="decay">Decay</option>
      </select>
    </label>
  );
}
