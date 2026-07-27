import { type ShadingMode } from '../../../constants/visualPresets';
import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlFieldRow } from '../../components/layout/ControlFieldRow';
import { ControlLockLabel } from '../../components/domain/randomizer/ControlLockLabel';
import { Select } from '../../components/ui/Select';

export function ShadingModeSelect() {
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setShadingMode = useInstrumentStore((state) => state.setShadingMode);

  return (
    <ControlFieldRow
      label={<ControlLockLabel label="Shading" target="shadingMode" />}
    >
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
    </ControlFieldRow>
  );
}
