import { type ShadingMode } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { LockToggle } from '../../components/LockToggle';
import { Select } from '../../components/Select';

export function ShadingModeSelect() {
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setShadingMode = useInstrumentStore((state) => state.setShadingMode);

  return (
    <div className="select-row">
      <span className="visual-lock-label">
        <span className="visual-select-title">Shading</span>
        <LockToggle target="shadingMode" />
      </span>
      <Select
        ariaLabel="Shading mode"
        value={shadingMode}
        options={[
          { value: 'mono', label: 'Mono' },
          { value: 'age', label: 'Age' },
          { value: 'lifecycle', label: 'Lifecycle' },
          { value: 'decay', label: 'Decay' },
        ]}
        onChange={(nextMode) => setShadingMode(nextMode as ShadingMode)}
      />
    </div>
  );
}
