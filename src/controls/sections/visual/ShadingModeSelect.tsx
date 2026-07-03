import { type ShadingMode } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { LockToggle } from '../../components/LockToggle';

export function ShadingModeSelect() {
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setShadingMode = useInstrumentStore((state) => state.setShadingMode);

  return (
    <div className="select-row">
      <span className="visual-lock-label">
        <span className="visual-select-title">Shading</span>
        <LockToggle target="shadingMode" />
      </span>
      <select
        aria-label="Shading mode"
        className="visual-select"
        value={shadingMode}
        onChange={(event) => setShadingMode(event.currentTarget.value as ShadingMode)}
      >
        <option value="mono">Mono</option>
        <option value="age">Age</option>
        <option value="lifecycle">Lifecycle</option>
        <option value="decay">Decay</option>
      </select>
    </div>
  );
}
