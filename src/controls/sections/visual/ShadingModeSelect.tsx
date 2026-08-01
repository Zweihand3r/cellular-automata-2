import { useInstrumentStore } from '../../../state/useInstrumentStore';
import { ControlLockLabel } from '../../components/domain/randomizer/ControlLockLabel';
import { VisualModeSelectView } from '../../components/domain/visual/VisualModeSelectView';

export function ShadingModeSelect() {
  const shadingMode = useInstrumentStore((state) => state.shadingMode);
  const setShadingMode = useInstrumentStore((state) => state.setShadingMode);

  return (
    <VisualModeSelectView
      label={<ControlLockLabel label="Shading" target="shadingMode" />}
      value={shadingMode}
      options={[
        { value: 'mono', label: 'Mono' },
        { value: 'age', label: 'Age' },
        { value: 'lifecycle', label: 'Lifecycle' },
        { value: 'decay', label: 'Decay' },
      ]}
      onChange={setShadingMode}
    />
  );
}
